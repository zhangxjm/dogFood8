const API_BASE = "/api";
let charts = {};
let mapZoom = 1;
let heatmapOn = false;
let currentIncidents = [];
let currentResources = [];

const INCIDENT_COLORS = {
    fire: "#e74c3c", traffic_accident: "#e67e22", medical_emergency: "#2ecc71",
    natural_disaster: "#9b59b6", public_safety: "#3498db", chemical_leak: "#c0392b"
};
const INCIDENT_LABELS = {
    fire: "火灾", traffic_accident: "交通事故", medical_emergency: "医疗急救",
    natural_disaster: "自然灾害", public_safety: "公共安全", chemical_leak: "化学品泄漏"
};
const LEVEL_LABELS = { general: "一般", important: "较大", major: "重大", catastrophic: "特别重大" };
const STATUS_LABELS = {
    pending: "待处置", dispatching: "调度中", in_progress: "处置中",
    resolved: "已解决", closed: "已结案"
};
const RESOURCE_LABELS = {
    fire_truck: "消防车", ambulance: "救护车", police_car: "警车",
    traffic_patrol: "交警车", rescue_team: "救援队", helicopter: "直升机",
    medical_equipment: "医疗设备", supplies: "物资车"
};
const RESOURCE_ICONS = {
    fire_truck: "🚒", ambulance: "🚑", police_car: "🚓",
    traffic_patrol: "🚔", rescue_team: "⛑️", helicopter: "🚁",
    medical_equipment: "🏥", supplies: "📦"
};

async function apiCall(url, options = {}) {
    const defaultOpts = { headers: { "Content-Type": "application/json" } };
    const merged = { ...defaultOpts, ...options };
    if (merged.body && typeof merged.body !== "string") merged.body = JSON.stringify(merged.body);
    const res = await fetch(url, merged);
    if (!res.ok) {
        let msg = `HTTP ${res.status}`;
        try { const j = await res.json(); msg = j.detail || msg; } catch(e) {}
        throw new Error(msg);
    }
    return res.json();
}

function toast(msg, type = "info", title = "") {
    const container = document.getElementById("toastContainer");
    const t = document.createElement("div");
    t.className = `toast ${type}`;
    const ttl = title || {info:"提示",success:"操作成功",error:"操作失败",warning:"注意"}[type] || "提示";
    t.innerHTML = `<div class="toast-title">${ttl}</div><div class="toast-msg">${msg}</div>`;
    container.appendChild(t);
    setTimeout(() => {
        t.style.transition = "all 0.3s"; t.style.opacity = "0"; t.style.transform = "translateX(40px)";
        setTimeout(() => t.remove(), 300);
    }, 3500);
}

function formatTime(dt) {
    if (!dt) return "-";
    const d = new Date(dt);
    if (isNaN(d.getTime())) return String(dt);
    const p = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function fmt(n, d = 0) { return Number(n || 0).toLocaleString("zh-CN", { maximumFractionDigits: d }); }

function updateClock() {
    const now = new Date();
    const p = n => String(n).padStart(2, "0");
    document.getElementById("systemTime").textContent =
        `${now.getFullYear()}-${p(now.getMonth()+1)}-${p(now.getDate())} ${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
}

function switchTab(tabName) {
    document.querySelectorAll(".nav-tab").forEach(t => t.classList.toggle("active", t.dataset.tab === tabName));
    document.querySelectorAll(".tab-content").forEach(c => c.classList.toggle("active", c.id === `tab-${tabName}`));
    if (tabName === "incidents") loadIncidents();
    if (tabName === "resources") loadResources();
    if (tabName === "analytics") loadAnalytics();
    if (tabName === "datalake") loadDataLake();
}
function setupTabs() {
    document.querySelectorAll(".nav-tab").forEach(tab =>
        tab.addEventListener("click", () => switchTab(tab.dataset.tab)));
}

function drawMapBase() {
    const gridG = document.getElementById("mapGridLines");
    const roadsG = document.getElementById("mapRoads");
    const districtG = document.getElementById("mapDistrictLines");
    if (!gridG || gridG.childElementCount > 0) return;
    let gridHtml = "";
    for (let i = 0; i <= 800; i += 40) gridHtml += `<line x1="${i}" y1="0" x2="${i}" y2="700"/>`;
    for (let i = 0; i <= 700; i += 40) gridHtml += `<line x1="0" y1="${i}" x2="800" y2="${i}"/>`;
    gridG.innerHTML = gridHtml;
    const roads = [
        "M 50,350 Q 250,340 400,350 Q 600,360 760,340",
        "M 400,50 Q 410,200 400,350 Q 390,550 400,660",
        "M 100,100 Q 400,180 700,100",
        "M 100,600 Q 400,520 700,600",
        "M 100,120 L 200,250 L 150,450 L 120,580",
        "M 700,130 L 620,280 L 660,450 L 690,570",
    ];
    roadsG.innerHTML = roads.map(d => `<path d="${d}"/>`).join("");
    const districts = [
        "M 340,180 Q 400,150 460,180 Q 480,260 450,310 Q 400,330 350,310 Q 320,260 340,180",
        "M 80,400 Q 140,340 220,360 Q 250,460 210,520 Q 120,530 80,470 Z",
        "M 580,360 Q 650,320 720,370 Q 730,460 680,510 Q 600,510 570,440 Z",
    ];
    districtG.innerHTML = districts.map(d => `<path d="${d}"/>`).join("");
}

function coordToMap(lon, lat) {
    const xMin = 116.1, xMax = 116.7, yMin = 39.75, yMax = 40.12;
    const x = ((lon - xMin) / (xMax - xMin)) * 800;
    const y = 700 - ((lat - yMin) / (yMax - yMin)) * 700;
    return { x: Math.max(10, Math.min(790, x)), y: Math.max(10, Math.min(690, y)) };
}

function renderIncidentsOnMap(incidents) {
    const layer = document.getElementById("incidentLayer"); if (!layer) return;
    let html = "";
    incidents.forEach(inc => {
        if (inc.status === "closed") return;
        const {x, y} = coordToMap(inc.longitude, inc.latitude);
        const color = INCIDENT_COLORS[inc.type] || "#e74c3c";
        const size = inc.level === "catastrophic" ? 14 : inc.level === "major" ? 12 : inc.level === "important" ? 10 : 8;
        const isActive = inc.status === "in_progress" || inc.status === "dispatching";
        html += `<g class="incident-point" onclick="showIncidentDetail(${inc.id})" transform="translate(${x},${y})">
            <circle r="${size*2.2}" fill="${color}" opacity="0.15" class="${isActive ? 'incident-pulse' : ''}"/>
            <circle r="${size*1.5}" fill="${color}" opacity="0.25"/>
            <circle r="${size}" fill="${color}" stroke="#fff" stroke-width="1.5" filter="url(#glow)"/>
            <text y="${size+14}" text-anchor="middle" font-size="10" fill="#e8f0ff" font-weight="600" stroke="#000" stroke-width="0.5">#${inc.id}</text>
        </g>`;
    });
    layer.innerHTML = html;
}

function renderResourcesOnMap(resources) {
    const layer = document.getElementById("resourceLayer"); if (!layer) return;
    let html = "";
    resources.forEach(r => {
        if (!r.longitude || !r.latitude) return;
        const {x, y} = coordToMap(r.longitude, r.latitude);
        const color = r.status === "available" ? "#4a9eff" : r.status === "dispatched" ? "#f39c12" : r.status === "in_use" ? "#2ecc71" : "#5b7190";
        html += `<g class="resource-marker" onclick="showResourceDetail(${r.id})" transform="translate(${x},${y})">
            <rect x="-9" y="-9" width="18" height="18" rx="4" fill="${color}" opacity="0.2"/>
            <circle r="7" fill="${color}" stroke="#fff" stroke-width="1.3" opacity="0.95"/>
            <text y="3" text-anchor="middle" font-size="9">${RESOURCE_ICONS[r.type] || "📡"}</text>
        </g>`;
    });
    layer.innerHTML = html;
}

function renderHeatmap(incidents) {
    const layer = document.getElementById("heatmapLayer"); if (!layer) return;
    if (!heatmapOn) { layer.innerHTML = ""; return; }
    let html = `<defs>`;
    incidents.forEach((inc, i) => {
        const color = INCIDENT_COLORS[inc.type] || "#e74c3c";
        html += `<radialGradient id="hmg${i}" cx="50%" cy="50%"><stop offset="0%" stop-color="${color}" stop-opacity="0.5"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
    });
    html += `</defs>`;
    incidents.forEach((inc, i) => {
        if (inc.status === "closed") return;
        const {x, y} = coordToMap(inc.longitude, inc.latitude);
        const r = inc.level === "catastrophic" ? 100 : inc.level === "major" ? 70 : inc.level === "important" ? 50 : 30;
        html += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*0.7}" fill="url(#hmg${i})"/>`;
    });
    layer.innerHTML = html;
}

function toggleHeatmap() {
    heatmapOn = !heatmapOn;
    toast(heatmapOn ? "热力图已开启" : "热力图已关闭", "info");
    renderHeatmap(currentIncidents);
}
function zoomMap(delta) {
    mapZoom = Math.max(0.6, Math.min(2.5, mapZoom + delta * 0.2));
    const svg = document.getElementById("mapSvg");
    svg.style.transform = `scale(${mapZoom})`;
    svg.style.transformOrigin = "center center";
    svg.style.transition = "transform 0.25s";
}
function resetMap() {
    mapZoom = 1;
    document.getElementById("mapSvg").style.transform = "scale(1)";
    document.getElementById("mapSearch").value = "";
}
function searchMap() {
    const q = (document.getElementById("mapSearch").value || "").trim().toLowerCase();
    if (!q) { resetMap(); return; }
    const matched = currentIncidents.filter(i =>
        (i.title || "").toLowerCase().includes(q) ||
        (i.address || "").toLowerCase().includes(q) ||
        String(i.id).includes(q));
    if (matched.length > 0) {
        const {x, y} = coordToMap(matched[0].longitude, matched[0].latitude);
        const svg = document.getElementById("mapSvg");
        svg.style.transformOrigin = `${x/8}% ${y/7}%`;
        mapZoom = 1.8;
        svg.style.transform = "scale(1.8)";
        svg.style.transition = "transform 0.4s";
        toast(`找到 ${matched.length} 个匹配结果`, "success");
    } else toast("未找到匹配结果", "warning");
}

function refreshMap() {
    const el = document.getElementById("mapStats");
    if (el) el.innerHTML = `事件: <b>${currentIncidents.filter(i=>i.status!=="closed").length}</b> | 资源: <b>${currentResources.length}</b> | 调度中: <b>${currentResources.filter(r=>r.status==="dispatched").length}</b>`;
    drawMapBase();
    renderIncidentsOnMap(currentIncidents);
    renderResourcesOnMap(currentResources);
    renderHeatmap(currentIncidents);
}

function renderTypeChart(stats) {
    const ctx = document.getElementById("typeChart"); if (!ctx) return;
    if (charts.type) charts.type.destroy();
    const data = (stats.by_type || []).filter(x => x.value > 0);
    charts.type = new Chart(ctx, {
        type: "doughnut",
        data: { labels: data.map(x => INCIDENT_LABELS[x.label] || x.label),
            datasets: [{ data: data.map(x => x.value),
                backgroundColor: data.map(x => INCIDENT_COLORS[x.label] || "#4a9eff"),
                borderWidth: 2, borderColor: "#0f1b37" }]},
        options: { responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: "right", labels: { color: "#8fa5c9", font: {size: 11}, boxWidth: 12, padding: 10 }}},
            cutout: "60%" }
    });
}
function renderLevelChart(stats) {
    const ctx = document.getElementById("levelChart"); if (!ctx) return;
    if (charts.level) charts.level.destroy();
    const data = stats.by_level || [];
    charts.level = new Chart(ctx, {
        type: "bar",
        data: { labels: data.map(x => LEVEL_LABELS[x.label] || x.label),
            datasets: [{ label: "事件数", data: data.map(x => x.value),
                backgroundColor: ["#2ecc71","#f39c12","#e67e22","#e74c3c"], borderRadius: 5, barThickness: 22 }]},
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }},
            scales: { x: { ticks: { color: "#8fa5c9", font: {size: 10} }, grid: { display: false }},
                y: { ticks: { color: "#8fa5c9", font: {size: 10} }, grid: { color: "rgba(74,158,255,0.1)" }, beginAtZero: true }}}
    });
}
function renderTrendChart(stats) {
    const ctx = document.getElementById("trendChart"); if (!ctx) return;
    if (charts.trend) charts.trend.destroy();
    const data = stats.monthly_trend || [];
    charts.trend = new Chart(ctx, {
        type: "line",
        data: { labels: data.map(x => x.label),
            datasets: [{ label: "事件数", data: data.map(x => x.value),
                borderColor: "#00d4ff", backgroundColor: "rgba(0,212,255,0.12)",
                fill: true, tension: 0.4, pointBackgroundColor: "#00d4ff",
                pointRadius: 4, pointHoverRadius: 6, borderWidth: 2 }]},
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }},
            scales: { x: { ticks: { color: "#8fa5c9", font: {size: 10} }, grid: { display: false }},
                y: { ticks: { color: "#8fa5c9", font: {size: 10} }, grid: { color: "rgba(74,158,255,0.1)" }, beginAtZero: true }}}
    });
}
function renderDeptChart(stats) {
    const ctx = document.getElementById("deptChart"); if (!ctx) return;
    if (charts.dept) charts.dept.destroy();
    const data = (stats.by_department || []).filter(x => x.value > 0).slice(0, 8);
    charts.dept = new Chart(ctx, {
        type: "bar",
        data: { labels: data.map(x => (x.name || "").length > 10 ? (x.name.slice(0,10)+"...") : x.name),
            datasets: [{ label: "资源数", data: data.map(x => x.value),
                backgroundColor: "rgba(74,158,255,0.7)", borderColor: "#4a9eff",
                borderWidth: 1, borderRadius: 4, barThickness: 18 }]},
        options: { indexAxis: "y", responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false }},
            scales: { x: { ticks: { color: "#8fa5c9", font: {size: 10} }, grid: { color: "rgba(74,158,255,0.1)" }, beginAtZero: true },
                y: { ticks: { color: "#8fa5c9", font: {size: 10} }, grid: { display: false }}}}
    });
}

function renderRecentIncidents(incidents) {
    const tbody = document.getElementById("recentIncidentsBody"); if (!tbody) return;
    const rows = incidents.slice(0, 10).map(inc => `<tr>
        <td><span class="badge badge-level-${inc.level}">${LEVEL_LABELS[inc.level]}</span></td>
        <td style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${inc.title}">${inc.title}</td>
        <td><span class="badge badge-type-${inc.type}">${INCIDENT_LABELS[inc.type]}</span></td>
        <td style="color:#8fa5c9;font-size:11px;">${inc.address || "-"}</td>
        <td>${inc.casualties || 0}</td>
        <td><span class="badge badge-status-${inc.status}">${STATUS_LABELS[inc.status]}</span></td>
        <td>${inc.dispatches ? inc.dispatches.length : 0}</td>
        <td><div class="row-actions">
            <button class="row-btn" onclick="showIncidentDetail(${inc.id})">详情</button>
            ${(inc.status==="pending"||inc.status==="dispatching") ? `<button class="row-btn warning" onclick="triggerOneClickDispatch(${inc.id})">调度</button>` : ""}
        </div></td>
    </tr>`).join("");
    tbody.innerHTML = rows || `<tr><td colspan="8" style="text-align:center;padding:30px;color:#5b7190;">暂无数据</td></tr>`;
}

function renderDispatchFeed(dispatches) {
    const el = document.getElementById("dispatchFeed"); if (!el) return;
    const statusBadge = s => `<span class="dispatch-status status-${s}">${STATUS_LABELS[s] || s}</span>`;
    const items = dispatches.slice(0, 15).map(d => `<div class="dispatch-item ${d.status}">
        <div class="dispatch-title">
            <span>${d.resource ? d.resource.name : `资源#${d.resource_id}`}</span>
            ${statusBadge(d.status)}
        </div>
        <div class="dispatch-meta">事件#${d.incident_id} · 预计 ${formatTime(d.estimated_arrival)} · ${formatTime(d.created_at)}</div>
    </div>`).join("");
    el.innerHTML = items || `<div style="padding:20px;text-align:center;color:#5b7190;font-size:12px;">暂无调度记录</div>`;
}

function renderVideos(videos) {
    const grid = document.getElementById("videoGrid"); if (!grid) return;
    const active = videos.filter(v => v.is_active).slice(0, 6);
    if (active.length === 0) {
        grid.innerHTML = `<div class="video-placeholder">暂无活跃视频信号<br><span style="font-size:11px;">事件处置中会自动接入视频</span></div>`;
        return;
    }
    grid.innerHTML = active.map(v => `<div class="video-item" onclick="toast('接入视频流: ${v.title}','info','视频回传')">
        ${v.is_active ? '<span class="video-badge">LIVE</span>' : ''}
        <svg viewBox="0 0 400 225" style="position:absolute;inset:0;width:100%;height:100%;z-index:1;opacity:0.6;">
            <rect width="400" height="225" fill="transparent"/>
            <g stroke="#4a9eff" stroke-width="0.3" opacity="0.4">
                ${Array.from({length: 15}, (_, i) => `<line x1="0" y1="${i*15}" x2="400" y2="${i*15}"/>`).join("")}
                ${Array.from({length: 20}, (_, i) => `<line x1="${i*20}" y1="0" x2="${i*20}" y2="225"/>`).join("")}
            </g>
            <text x="50%" y="50%" text-anchor="middle" fill="#00d4ff" font-size="14" opacity="0.5" font-family="monospace">SIGNAL #${v.id}</text>
        </svg>
        <div class="video-meta">
            <div class="video-title">${v.title}</div>
            <div class="video-source">${v.source || "未知来源"}</div>
        </div>
    </div>`).join("");
}

async function loadDashboard() {
    try {
        const [stats, incidents, resources, dispatches, videos] = await Promise.all([
            apiCall(`${API_BASE}/analytics/statistics`),
            apiCall(`${API_BASE}/incidents?limit=300`),
            apiCall(`${API_BASE}/resources?limit=400`),
            apiCall(`${API_BASE}/dispatches?limit=100`),
            apiCall(`${API_BASE}/videos?is_active=true`),
        ]);
        currentIncidents = incidents;
        currentResources = resources;
        const pendingCount = incidents.filter(i => i.status === "pending" || i.status === "dispatching").length;
        const progressCount = incidents.filter(i => i.status === "in_progress").length;
        const pendingEl = document.getElementById("pendingIncidents");
        const progressEl = document.getElementById("progressIncidents");
        const trEl = document.getElementById("totalResources");
        const avEl = document.getElementById("availableResources");
        const tdEl = document.getElementById("totalDispatches");
        if (pendingEl) pendingEl.textContent = pendingCount;
        if (progressEl) progressEl.textContent = progressCount;
        if (trEl) trEl.textContent = stats.total_resources;
        if (avEl) avEl.textContent = stats.available_resources;
        if (tdEl) tdEl.textContent = stats.total_dispatches;
        renderTypeChart(stats);
        renderLevelChart(stats);
        renderTrendChart(stats);
        renderDeptChart(stats);
        renderRecentIncidents(incidents);
        renderDispatchFeed(dispatches);
        renderVideos(videos);
        refreshMap();
    } catch (e) { console.error("Dashboard load error:", e); }
}

function showCreateIncident() {
    const html = `<div class="modal-header">
        <h3>上报突发事件</h3>
        <button class="modal-close" onclick="closeModal()">×</button>
    </div><div class="modal-body">
        <div class="form-row">
            <div class="form-group"><label>事件类型</label>
                <select id="nf_type">
                    <option value="fire">火灾</option>
                    <option value="traffic_accident">交通事故</option>
                    <option value="medical_emergency">医疗急救</option>
                    <option value="natural_disaster">自然灾害</option>
                    <option value="public_safety">公共安全</option>
                    <option value="chemical_leak">化学品泄漏</option>
                </select>
            </div>
            <div class="form-group"><label>事件级别</label>
                <select id="nf_level">
                    <option value="general">一般</option>
                    <option value="important">较大</option>
                    <option value="major">重大</option>
                    <option value="catastrophic">特别重大</option>
                </select>
            </div>
        </div>
        <div class="form-group"><label>事件标题</label>
            <input type="text" id="nf_title" placeholder="如：朝阳区XX大厦高层火灾">
        </div>
        <div class="form-group"><label>详细描述</label>
            <textarea id="nf_description" placeholder="请描述事件的具体情况..."></textarea>
        </div>
        <div class="form-row">
            <div class="form-group"><label>经度</label><input type="number" step="0.000001" id="nf_lon" value="116.39723"></div>
            <div class="form-group"><label>纬度</label><input type="number" step="0.000001" id="nf_lat" value="39.9075"></div>
        </div>
        <div class="form-group"><label>事发地址</label>
            <input type="text" id="nf_address" placeholder="请输入详细地址">
        </div>
        <div class="form-row">
            <div class="form-group"><label>报告人</label><input type="text" id="nf_reporter" value="指挥中心"></div>
            <div class="form-group"><label>联系电话</label><input type="text" id="nf_phone" value="110"></div>
        </div>
        <div class="form-group"><label>伤亡人数（已知）</label>
            <input type="number" id="nf_casualties" value="0">
        </div>
    </div><div class="modal-footer">
        <button class="btn-cancel" onclick="closeModal()">取消</button>
        <button class="btn-primary" onclick="submitIncident()">提交上报</button>
    </div>`;
    showModal(html);
}

async function submitIncident() {
    const data = {
        type: document.getElementById("nf_type").value,
        level: document.getElementById("nf_level").value,
        title: (document.getElementById("nf_title").value || "").trim(),
        description: (document.getElementById("nf_description").value || "").trim(),
        longitude: parseFloat(document.getElementById("nf_lon").value) || 116.39723,
        latitude: parseFloat(document.getElementById("nf_lat").value) || 39.9075,
        address: (document.getElementById("nf_address").value || "").trim(),
        reporter: (document.getElementById("nf_reporter").value || "").trim(),
        reporter_phone: (document.getElementById("nf_phone").value || "").trim(),
        casualties: parseInt(document.getElementById("nf_casualties").value) || 0,
    };
    if (!data.title) { toast("请填写事件标题", "error"); return; }
    try {
        const inc = await apiCall(`${API_BASE}/incidents`, { method: "POST", body: data });
        toast(`事件 #${inc.id} 上报成功`, "success");
        closeModal();
        await loadDashboard();
        showIncidentDetail(inc.id);
    } catch (e) { toast(e.message, "error", "上报失败"); }
}

function showIncidentDetail(id) {
    apiCall(`${API_BASE}/incidents/${id}`).then(async inc => {
        const dispatches = await apiCall(`${API_BASE}/dispatches?incident_id=${id}`);
        const videos = await apiCall(`${API_BASE}/videos?incident_id=${id}`);
        const dispatchHtml = dispatches.length === 0 ?
            `<div style="padding:12px;color:#5b7190;text-align:center;font-size:12px;">暂无调度记录</div>` :
            dispatches.map(d => `<div style="padding:10px;background:rgba(74,158,255,0.05);border:1px solid var(--border-light);border-radius:6px;margin-bottom:6px;">
                <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                    <b style="font-size:13px;">${d.resource ? d.resource.name : `资源#${d.resource_id}`}</b>
                    <span class="badge badge-status-${d.status}">${STATUS_LABELS[d.status] || d.status}</span>
                </div>
                <div style="font-size:11px;color:#8fa5c9;line-height:1.7;">
                    创建: ${formatTime(d.created_at)}<br>预计到达: ${formatTime(d.estimated_arrival)}<br>
                    ${d.actual_arrival ? `实际到达: ${formatTime(d.actual_arrival)}<br>` : ""}
                    ${d.notes ? `备注: ${d.notes}` : ""}
                </div>
                ${(d.status === "dispatched" || d.status === "en_route") ? `<button class="row-btn" style="margin-top:6px;" onclick="markArrived(${d.id})">标记到达</button>` : ""}
                ${d.status === "arrived" ? `<button class="row-btn" style="margin-top:6px;" onclick="markCompleted(${d.id})">完成处置</button>` : ""}
            </div>`).join("");
        const videoHtml = videos.length > 0 ? `<div class="detail-section-title">现场视频 (${videos.length})</div>` +
            videos.map(v => `<div style="padding:8px 12px;background:rgba(231,76,60,0.06);border:1px solid rgba(231,76,60,0.15);border-radius:6px;margin-bottom:5px;display:flex;justify-content:space-between;align-items:center;">
                <div><b style="font-size:12px;">${v.title}</b>
                <div style="font-size:10px;color:#8fa5c9;margin-top:2px;">来源: ${v.source || "未知"} · ${v.is_active ? '<span style="color:#e74c3c;">● 直播中</span>' : '已结束'}</div></div>
                <button class="row-btn" onclick="toast('打开视频: ${v.title}','info')">查看</button>
            </div>`).join("") : "";
        const html = `<div class="modal-header"><h3>事件详情 #${inc.id}</h3>
                <button class="modal-close" onclick="closeModal()">×</button>
            </div><div class="modal-body">
                <div class="detail-section-title">基本信息</div>
                <div class="detail-row"><span class="d-label">事件标题</span><span class="d-value">${inc.title}</span></div>
                <div class="detail-row"><span class="d-label">事件类型</span><span class="d-value"><span class="badge badge-type-${inc.type}">${INCIDENT_LABELS[inc.type]}</span></span></div>
                <div class="detail-row"><span class="d-label">事件级别</span><span class="d-value"><span class="badge badge-level-${inc.level}">${LEVEL_LABELS[inc.level]}</span></span></div>
                <div class="detail-row"><span class="d-label">当前状态</span><span class="d-value"><span class="badge badge-status-${inc.status}">${STATUS_LABELS[inc.status]}</span></span></div>
                <div class="detail-row"><span class="d-label">事发地址</span><span class="d-value">${inc.address || "-"}</span></div>
                <div class="detail-row"><span class="d-label">经纬度</span><span class="d-value">${inc.longitude.toFixed(6)}, ${inc.latitude.toFixed(6)}</span></div>
                <div class="detail-row"><span class="d-label">伤亡人数</span><span class="d-value">${inc.casualties || 0} 人</span></div>
                <div class="detail-row"><span class="d-label">报告人</span><span class="d-value">${inc.reporter || "-"} (${inc.reporter_phone || "-"})</span></div>
                <div class="detail-row"><span class="d-label">描述</span><span class="d-value" style="line-height:1.7;">${inc.description || "暂无描述"}</span></div>
                <div class="detail-row"><span class="d-label">上报时间</span><span class="d-value">${formatTime(inc.created_at)}</span></div>
                ${inc.closed_at ? `<div class="detail-row"><span class="d-label">结案时间</span><span class="d-value">${formatTime(inc.closed_at)}</span></div>` : ""}
                <div class="detail-section-title">已调度资源 (${dispatches.length})</div>
                ${dispatchHtml}
                ${videoHtml}
            </div><div class="modal-footer">
                ${(inc.status === "pending" || inc.status === "dispatching") ? `<button class="btn-primary" onclick="triggerOneClickDispatch(${inc.id})">一键调度</button>` : ""}
                ${inc.status === "in_progress" ? `<button class="btn-secondary" onclick="markIncidentResolved(${inc.id})">标记已解决</button>` : ""}
                ${inc.status === "resolved" ? `<button class="btn-secondary" onclick="markIncidentClosed(${inc.id})">结案</button>` : ""}
                <button class="btn-cancel" onclick="closeModal()">关闭</button>
            </div>`;
        showModal(html);
    }).catch(e => toast(e.message, "error"));
}

async function triggerOneClickDispatch(incId) {
    try {
        const result = await apiCall(`${API_BASE}/incidents/${incId}/one-click-dispatch`, { method: "POST" });
        toast(result.message, result.success ? "success" : "warning", "一键调度");
        if (result.success) { closeModal(); loadDashboard(); loadIncidents(); }
    } catch (e) { toast(e.message, "error", "调度失败"); }
}

function showResourceDetail(id) {
    apiCall(`${API_BASE}/resources/${id}`).then(r => {
        const html = `<div class="modal-header">
            <h3>资源详情 - ${RESOURCE_ICONS[r.type] || "📡"} ${r.name}</h3>
            <button class="modal-close" onclick="closeModal()">×</button>
        </div><div class="modal-body">
            <div class="detail-row"><span class="d-label">资源名称</span><span class="d-value">${r.name}</span></div>
            <div class="detail-row"><span class="d-label">资源类型</span><span class="d-value">${RESOURCE_LABELS[r.type] || r.type}</span></div>
            <div class="detail-row"><span class="d-label">当前状态</span><span class="d-value"><span class="badge badge-res-${r.status}">${{available:"可用",dispatched:"已调度",in_use:"使用中",maintenance:"维护中",unavailable:"不可用"}[r.status] || r.status}</span></span></div>
            <div class="detail-row"><span class="d-label">所属部门</span><span class="d-value">${r.department ? r.department.name : "-"}</span></div>
            <div class="detail-row"><span class="d-label">数量</span><span class="d-value">${r.quantity || 1}</span></div>
            <div class="detail-row"><span class="d-label">可载人数</span><span class="d-value">${r.capacity || "-"} 人</span></div>
            <div class="detail-row"><span class="d-label">位置</span><span class="d-value">${r.longitude ? r.longitude.toFixed(5)+", "+r.latitude.toFixed(5) : "-"}</span></div>
            <div class="detail-row"><span class="d-label">装备配置</span><span class="d-value" style="line-height:1.7;">${r.equipment || "-"}</span></div>
        </div><div class="modal-footer">
            <button class="btn-cancel" onclick="closeModal()">关闭</button>
        </div>`;
        showModal(html);
    }).catch(e => toast(e.message, "error"));
}

function showQuickDispatch() {
    apiCall(`${API_BASE}/incidents?status=pending&limit=50`).then(pending => {
        if (pending.length === 0) { toast("当前没有待处置的事件", "warning"); return; }
        const list = pending.slice(0, 10).map(i => `<div style="padding:10px;border:1px solid var(--border-light);border-radius:6px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <div style="flex:1;min-width:0;">
                <div style="font-weight:600;font-size:13px;">#${i.id} ${i.title}</div>
                <div style="font-size:11px;color:#8fa5c9;margin-top:3px;"><span class="badge badge-level-${i.level}">${LEVEL_LABELS[i.level]}</span> <span class="badge badge-type-${i.type}">${INCIDENT_LABELS[i.type]}</span> ${i.address || ""}</div>
            </div>
            <button class="btn-primary" onclick="triggerOneClickDispatch(${i.id})">一键调度</button>
        </div>`).join("");
        showModal(`<div class="modal-header"><h3>快速一键调度</h3><button class="modal-close" onclick="closeModal()">×</button></div>
            <div class="modal-body">
                <div style="font-size:12px;color:#8fa5c9;margin-bottom:12px;">系统将根据事件类型和级别自动匹配最近的可用资源</div>${list}
            </div>`);
    });
}

async function markArrived(id) {
    try { await apiCall(`${API_BASE}/dispatches/${id}`, { method: "PUT", body: { status: "arrived" }});
        toast("已标记到达", "success"); closeModal(); loadDashboard(); }
    catch (e) { toast(e.message, "error"); }
}
async function markCompleted(id) {
    try { await apiCall(`${API_BASE}/dispatches/${id}`, { method: "PUT", body: { status: "completed" }});
        toast("已完成处置", "success"); closeModal(); loadDashboard(); }
    catch (e) { toast(e.message, "error"); }
}
async function markIncidentResolved(id) {
    try { await apiCall(`${API_BASE}/incidents/${id}`, { method: "PUT", body: { status: "resolved" }});
        toast("事件已标记为已解决", "success"); closeModal(); loadDashboard(); }
    catch (e) { toast(e.message, "error"); }
}
async function markIncidentClosed(id) {
    try { await apiCall(`${API_BASE}/incidents/${id}`, { method: "PUT", body: { status: "closed" }});
        toast("事件已结案", "success"); closeModal(); loadDashboard(); }
    catch (e) { toast(e.message, "error"); }
}

function showModal(html) {
    document.getElementById("modalBox").innerHTML = html;
    document.getElementById("modalOverlay").style.display = "flex";
}
function closeModal() { document.getElementById("modalOverlay").style.display = "none"; }

async function loadIncidents() {
    const params = new URLSearchParams();
    const t = document.getElementById("filterType")?.value;
    const l = document.getElementById("filterLevel")?.value;
    const s = document.getElementById("filterStatus")?.value;
    if (t) params.set("type", t);
    if (l) params.set("level", l);
    if (s) params.set("status", s);
    params.set("limit", 500);
    try {
        const list = await apiCall(`${API_BASE}/incidents?${params}`);
        const tbody = document.querySelector("#incidentsTable tbody");
        if (!tbody) return;
        const rows = list.map(inc => `<tr>
            <td>#${inc.id}</td>
            <td><span class="badge badge-level-${inc.level}">${LEVEL_LABELS[inc.level]}</span></td>
            <td style="max-width:200px;">${inc.title}</td>
            <td><span class="badge badge-type-${inc.type}">${INCIDENT_LABELS[inc.type]}</span></td>
            <td style="color:#8fa5c9;">${inc.address || "-"}</td>
            <td>${inc.casualties || 0}</td>
            <td><span class="badge badge-status-${inc.status}">${STATUS_LABELS[inc.status]}</span></td>
            <td>-</td>
            <td style="font-size:12px;color:#8fa5c9;">${formatTime(inc.created_at)}</td>
            <td><div class="row-actions">
                <button class="row-btn" onclick="showIncidentDetail(${inc.id})">详情</button>
                ${(inc.status === "pending" || inc.status === "dispatching") ? `<button class="row-btn warning" onclick="triggerOneClickDispatch(${inc.id})">调度</button>` : ""}
            </div></td>
        </tr>`).join("");
        tbody.innerHTML = rows || `<tr><td colspan="10" style="text-align:center;padding:40px;color:#5b7190;">暂无数据</td></tr>`;
    } catch (e) { console.error(e); }
}

async function loadResources() {
    const params = new URLSearchParams();
    const t = document.getElementById("filterResType")?.value;
    const s = document.getElementById("filterResStatus")?.value;
    if (t) params.set("type", t);
    if (s) params.set("status", s);
    params.set("limit", 500);
    try {
        const list = await apiCall(`${API_BASE}/resources?${params}`);
        const grid = document.getElementById("resourceGrid");
        if (!grid) return;
        const statusMap = {available:"可用",dispatched:"已调度",in_use:"使用中",maintenance:"维护中",unavailable:"不可用"};
        const cards = list.map(r => `<div class="resource-card">
            <div class="resource-card-header">
                <div class="resource-card-icon">${RESOURCE_ICONS[r.type] || "📡"}</div>
                <div class="resource-card-title">
                    <h4>${r.name}</h4>
                    <p>${RESOURCE_LABELS[r.type] || r.type} · ${r.department ? r.department.name : "未分配"}</p>
                </div>
                <span class="badge badge-res-${r.status}">${statusMap[r.status] || r.status}</span>
            </div>
            <div class="resource-card-body">
                <div>数量: <span>${r.quantity || 1}</span></div>
                <div>可载人数: <span>${r.capacity || "-"} 人</span></div>
                <div>位置: <span>${r.longitude ? r.longitude.toFixed(5)+", "+r.latitude.toFixed(5) : "未设置"}</span></div>
                <div>装备: <span style="font-size:11px;">${r.equipment || "未配置"}</span></div>
            </div>
            <div class="resource-card-actions">
                <button class="action-btn primary" style="flex:1;padding:6px 12px;font-size:12px;" onclick="showResourceDetail(${r.id})">查看详情</button>
                ${r.status === "available" ? `<button class="action-btn danger" style="padding:6px 12px;font-size:12px;" onclick="toast('请在事件详情中调度该资源','info')">调度</button>` : ""}
            </div>
        </div>`).join("");
        grid.innerHTML = cards || `<div style="grid-column:1/-1;text-align:center;padding:40px;color:#5b7190;">暂无符合条件的资源</div>`;
    } catch (e) { console.error(e); }
}

function refreshVideos() { apiCall(`${API_BASE}/videos?is_active=true`).then(renderVideos); }

async function loadAnalytics() {
    try {
        const data = await apiCall(`${API_BASE}/analytics/overview`);
        const eff = await apiCall(`${API_BASE}/analytics/dispatch-efficiency`);
        renderAnalyticsOverview(data);
        renderResourceAnalytics(data.resources_aggregation);
        renderIncidentAnalytics(data.incidents_analysis);
        renderPredictionAnalytics(data.prediction);
        renderEfficiencyAnalytics(eff);
    } catch (e) { console.error(e); toast(e.message, "error", "数据加载失败"); }
}

function renderAnalyticsOverview(data) {
    const el = document.getElementById("analyticsOverview"); if (!el) return;
    const ra = data.resources_aggregation || {};
    const ia = data.incidents_analysis || {};
    const pred = data.prediction || {};
    el.innerHTML = `
        <div class="analytics-overview-item">
            <div class="label">资源总数</div>
            <div class="value">${fmt(ra.total)}</div>
            <div class="sub">计算引擎: ${ra.compute_engine || "-"}</div>
        </div>
        <div class="analytics-overview-item">
            <div class="label">事件总数</div>
            <div class="value">${fmt(ia.total)}</div>
            <div class="sub">高峰时段: ${ia.peak_hour || "-"}</div>
        </div>
        <div class="analytics-overview-item">
            <div class="label">预测日均事件</div>
            <div class="value">${fmt(pred.predicted_daily_avg, 2)}</div>
            <div class="sub">置信度: ${((pred.confidence||0)*100).toFixed(0)}%</div>
        </div>
        <div class="analytics-overview-item">
            <div class="label">预计月事件</div>
            <div class="value">${fmt(pred.predicted_monthly_total || 0)}</div>
            <div class="sub">AI预测模型输出</div>
        </div>`;
}

function renderResourceAnalytics(ra) {
    const eng = document.getElementById("resEngine");
    if (eng) eng.textContent = ra.compute_engine ? (ra.compute_engine.toUpperCase() + " · " + (ra.compute_ms||0) + "ms") : "-";
    const el = document.getElementById("resAnalytics"); if (!el) return;
    const statusMap = {available:"可用",dispatched:"已调度",in_use:"使用中",maintenance:"维护中",unavailable:"不可用"};
    const max1 = Math.max(1, ...Object.values(ra.by_type || {}));
    const max2 = Math.max(1, ...Object.values(ra.by_status || {}));
    const colorMap = {available:'linear-gradient(90deg,#2ecc71,#26d98d)',dispatched:'linear-gradient(90deg,#f39c12,#e67e22)'};
    const rows1 = Object.entries(ra.by_type || {}).map(([k,v]) => `<div class="analytics-row">
        <div class="name">${RESOURCE_LABELS[k] || k}</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${v/max1*100}%"></div></div>
        <div class="count">${fmt(v)}</div></div>`).join("");
    const rows2 = Object.entries(ra.by_status || {}).map(([k,v]) => `<div class="analytics-row">
        <div class="name">${statusMap[k] || k}</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${v/max2*100}%;background:${colorMap[k]||''}"></div></div>
        <div class="count">${fmt(v)}</div></div>`).join("");
    el.innerHTML = `<div style="font-size:12px;font-weight:600;color:#8fa5c9;margin-bottom:6px;">按类型分布</div>
        ${rows1 || '<div style="color:#5b7190;font-size:12px;padding:8px;">暂无数据</div>'}
        <div style="font-size:12px;font-weight:600;color:#8fa5c9;margin:10px 0 6px;">按状态分布</div>
        ${rows2 || '<div style="color:#5b7190;font-size:12px;padding:8px;">暂无数据</div>'}
        <div class="analytics-row" style="border-top:1px solid var(--border-light);padding-top:10px;margin-top:6px;">
            <div class="name">平均容量</div><div></div>
            <div class="count">${fmt(ra.avg_capacity, 2)}</div></div>`;
}

function renderIncidentAnalytics(ia) {
    const eng = document.getElementById("incEngine");
    if (eng) eng.textContent = ia.compute_engine ? (ia.compute_engine.toUpperCase() + " · " + (ia.compute_ms||0) + "ms") : "-";
    const el = document.getElementById("incAnalytics"); if (!el) return;
    const max1 = Math.max(1, ...Object.values(ia.by_type || {}));
    const max2 = Math.max(1, ...Object.values(ia.by_level || {}));
    const max3 = Math.max(1, ...Object.values(ia.by_status || {}));
    const rows1 = Object.entries(ia.by_type || {}).map(([k,v]) => `<div class="analytics-row">
        <div class="name">${INCIDENT_LABELS[k] || k}</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${v/max1*100}%;background:linear-gradient(90deg,${INCIDENT_COLORS[k]||'#4a9eff'},${INCIDENT_COLORS[k]||'#00d4ff'})"></div></div>
        <div class="count">${fmt(v)}</div></div>`).join("");
    const rows2 = Object.entries(ia.by_level || {}).map(([k,v]) => `<div class="analytics-row">
        <div class="name">${LEVEL_LABELS[k] || k}</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${v/max2*100}"></div></div>
        <div class="count">${fmt(v)}</div></div>`).join("");
    const rows3 = Object.entries(ia.by_status || {}).map(([k,v]) => `<div class="analytics-row">
        <div class="name">${STATUS_LABELS[k] || k}</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${v/max3*100}%"></div></div>
        <div class="count">${fmt(v)}</div></div>`).join("");
    el.innerHTML = `<div style="font-size:12px;font-weight:600;color:#8fa5c9;margin-bottom:6px;">事件类型分布</div>${rows1}
        <div style="font-size:12px;font-weight:600;color:#8fa5c9;margin:10px 0 6px;">级别分布</div>${rows2}
        <div style="font-size:12px;font-weight:600;color:#8fa5c9;margin:10px 0 6px;">状态分布</div>${rows3}
        <div class="analytics-row" style="border-top:1px solid var(--border-light);padding-top:10px;margin-top:6px;">
            <div class="name">平均伤亡</div><div></div>
            <div class="count">${fmt(ia.avg_casualties, 2)} 人</div></div>
        <div class="analytics-row">
            <div class="name">高发时段</div><div></div>
            <div class="count">${ia.peak_hour || "-"}</div></div>`;
}

function renderPredictionAnalytics(pred) {
    const el = document.getElementById("predAnalytics"); if (!el) return;
    const conf = pred.confidence || 0;
    const risks = (pred.high_risk_types || []).map(r => `<div style="padding:10px 14px;background:var(--bg-secondary);border:1px solid var(--border-light);border-radius:6px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <b style="font-size:13px;">${INCIDENT_LABELS[r.type] || r.type}</b>
            <span class="risk-tag ${r.risk_level}">${r.risk_level === "high" ? "高风险" : "中风险"}</span>
        </div>
        <div style="font-size:11px;color:#8fa5c9;">历史事件数: ${r.count}</div></div>`).join("");
    el.innerHTML = `<div class="predict-grid">
        <div class="predict-card"><div class="predict-value">${fmt(pred.predicted_daily_avg, 1)}</div>
            <div class="predict-label">日均预测</div><div style="font-size:10px;color:#5b7190;">事件/天</div></div>
        <div class="predict-card"><div class="predict-value">${fmt(pred.predicted_weekly_total || 0)}</div>
            <div class="predict-label">周预测</div><div style="font-size:10px;color:#5b7190;">未来7天</div></div>
        <div class="predict-card"><div class="predict-value">${fmt(pred.predicted_monthly_total || 0)}</div>
            <div class="predict-label">月预测</div><div style="font-size:10px;color:#5b7190;">未来30天</div></div>
        <div class="predict-card"><div class="predict-value" style="font-size:28px;">${(conf*100).toFixed(0)}%</div>
            <div class="predict-label">预测置信度</div>
            <div style="width:80%;" class="confidence-bar"><div class="confidence-fill" style="width:${conf*100}%"></div></div></div>
    </div><div style="font-size:13px;font-weight:600;color:#8fa5c9;margin:16px 0 10px;">高风险预警类型</div>
        ${risks || '<div style="color:#5b7190;font-size:12px;padding:12px;text-align:center;">暂无高风险类型</div>'}`;
}

function renderEfficiencyAnalytics(eff) {
    const el = document.getElementById("effAnalytics"); if (!el) return;
    const avg = Math.min(60, eff.avg_arrival_minutes || 0);
    const rate = eff.on_time_rate_percent || 0;
    const totalPct = Math.min(100, (eff.dispatches_with_timing / Math.max(1, eff.total_dispatches)) * 100);
    el.innerHTML = `<div class="efficiency-meters">
        <div class="meter-box"><div class="meter-circle">
            <svg viewBox="0 0 120 120" width="130" height="130">
                <circle cx="60" cy="60" r="50" fill="none" stroke="#0f1b37" stroke-width="10"/>
                <circle cx="60" cy="60" r="50" fill="none" stroke="url(#eff1G)" stroke-width="10" stroke-linecap="round"
                    stroke-dasharray="${314*Math.min(1,avg/30)} 314" transform="rotate(-90 60 60)"/>
                <defs><linearGradient id="eff1G"><stop offset="0%" stop-color="#2ecc71"/><stop offset="100%" stop-color="#00d4ff"/></linearGradient></defs>
            </svg><div class="meter-text">${avg}<span style="font-size:12px;">分</span></div>
        </div><div class="meter-label">平均到达时间</div><div class="meter-desc">目标: ≤15分钟</div></div>
        <div class="meter-box"><div class="meter-circle">
            <svg viewBox="0 0 120 120" width="130" height="130">
                <circle cx="60" cy="60" r="50" fill="none" stroke="#0f1b37" stroke-width="10"/>
                <circle cx="60" cy="60" r="50" fill="none" stroke="#4a9eff" stroke-width="10" stroke-linecap="round"
                    stroke-dasharray="${314*rate/100} 314" transform="rotate(-90 60 60)"/>
            </svg><div class="meter-text">${rate.toFixed(0)}%</div>
        </div><div class="meter-label">准时到达率</div><div class="meter-desc">目标: ≥90%</div></div>
        <div class="meter-box"><div class="meter-circle">
            <svg viewBox="0 0 120 120" width="130" height="130">
                <circle cx="60" cy="60" r="50" fill="none" stroke="#0f1b37" stroke-width="10"/>
                <circle cx="60" cy="60" r="50" fill="none" stroke="#9b59b6" stroke-width="10" stroke-linecap="round"
                    stroke-dasharray="${314*totalPct/100} 314" transform="rotate(-90 60 60)"/>
            </svg><div class="meter-text">${eff.total_dispatches || 0}</div>
        </div><div class="meter-label">累计调度次数</div><div class="meter-desc">近 ${eff.analyzed_period_days || 0} 天</div></div>
    </div>`;
}

async function loadDataLake() {
    try {
        const health = await apiCall(`${API_BASE}/data-lake/health`);
        const tables = await apiCall(`${API_BASE}/data-lake/tables`);
        renderLakeHealth(health, tables.tables || []);
        renderLakeTables(tables.tables || []);
    } catch (e) { console.error(e); }
}

function renderLakeHealth(health, tables) {
    const el = document.getElementById("lakeHealth"); if (!el) return;
    const sizeMB = tables.reduce((s, t) => s + (t.total_size_mb || 0), 0);
    const records = tables.reduce((s, t) => s + (t.total_records || 0), 0);
    el.innerHTML = `<div class="health-indicator">
            <div class="health-dot" style="background:${health.status==='healthy'?'#2ecc71':'#e74c3c'};box-shadow:0 0 10px ${health.status==='healthy'?'#2ecc71':'#e74c3c'};"></div>
            <div><div style="font-weight:600;font-size:14px;">${health.status === 'healthy' ? '系统运行正常' : '系统异常'}</div>
            <div style="font-size:11px;color:#8fa5c9;">${health.timestamp || ""}</div></div>
        </div>
        <div class="health-item"><div class="h-label">Dask计算引擎</div>
            <div class="h-value">${health.dask_available ? '<span style="color:#2ecc71;">✓ 集群运行</span>' : '<span style="color:#f39c12;">Pandas模式</span>'}</div></div>
        <div class="health-item"><div class="h-label">Iceberg仓库</div>
            <div class="h-value">${health.iceberg_warehouse || ""}</div></div>
        <div class="health-item"><div class="h-label">数据表</div>
            <div class="h-value">${health.table_count || 0} 张表</div></div>
        <div class="health-item"><div class="h-label">总记录数</div>
            <div class="h-value">${fmt(records)} 条</div></div>
        <div class="health-item"><div class="h-label">存储总量</div>
            <div class="h-value">${fmt(sizeMB, 2)} MB</div></div>`;
}

function renderLakeTables(tables) {
    const grid = document.getElementById("lakeTablesGrid"); if (!grid) return;
    grid.innerHTML = tables.map(t => `<div class="lake-table-card" onclick="viewLakeTable('${t.name}')">
        <div class="ltc-header">
            <div><div class="ltc-name">${t.name}</div>
            <div style="font-size:11px;color:#8fa5c9;margin-top:3px;">${t.total_files || 0} 个快照文件</div></div>
            <div class="ltc-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
            </div>
        </div>
        <div class="ltc-stats">
            <div class="ltc-stat"><div class="s-label">记录数</div><div class="s-value">${fmt(t.total_records || 0)}</div></div>
            <div class="ltc-stat"><div class="s-label">大小</div><div class="s-value">${fmt(t.total_size_mb || 0, 2)} MB</div></div>
            <div class="ltc-stat"><div class="s-label">文件数</div><div class="s-value">${t.total_files || 0}</div></div>
            <div class="ltc-stat"><div class="s-label">最近快照</div><div class="s-value" style="font-size:11px;">${t.last_snapshot ? formatTime(t.last_snapshot).slice(5) : "-"}</div></div>
        </div>
    </div>`).join("") || `<div style="grid-column:1/-1;text-align:center;padding:30px;color:#5b7190;">还没有数据表，请点击上方"全量同步"按钮</div>`;
}

async function viewLakeTable(name) {
    document.querySelectorAll(".lake-table-card").forEach(c => c.classList.remove("active"));
    event && event.currentTarget && event.currentTarget.classList.add("active");
    const titleEl = document.getElementById("lakeDataTitle");
    if (titleEl) titleEl.textContent = `表: ${name} - 数据预览`;
    try {
        const result = await apiCall(`${API_BASE}/data-lake/tables/${encodeURIComponent(name)}/data?limit=50`);
        const thead = document.querySelector("#lakeDataTable thead tr");
        const tbody = document.querySelector("#lakeDataTable tbody");
        const cols = result.columns || [];
        if (thead) thead.innerHTML = cols.map(c => `<th>${c.length>18?c.slice(0,18)+'...':c}</th>`).join("");
        const data = result.data || [];
        if (tbody) {
            tbody.innerHTML = data.length === 0 ? `<tr><td colspan="${cols.length}" style="padding:30px;text-align:center;color:#5b7190;">表中暂无数据</td></tr>` :
                data.slice(0, 50).map(row => `<tr>${cols.map(c => {
                    let v = row[c];
                    if (v === null || v === undefined) v = '<span style="color:#5b7190;">NULL</span>';
                    else if (typeof v === "string" && v.length > 40) v = v.slice(0, 40) + "...";
                    return `<td style="font-size:12px;">${String(v).replace(/</g,'&lt;').replace(/>/g,'&gt;')}</td>`;
                }).join("")}</tr>`).join("");
        }
        toast(`已加载 ${data.length} 条记录`, "success", "数据湖");
    } catch (e) { toast(e.message, "error", "加载失败"); }
}

async function syncAllToLake() {
    toast("正在同步数据到 Iceberg 数据湖...", "info");
    try {
        await Promise.all([
            apiCall(`${API_BASE}/data-lake/sync-incidents`, { method: "POST" }),
            apiCall(`${API_BASE}/data-lake/sync-dispatches`, { method: "POST" }),
            apiCall(`${API_BASE}/data-lake/sync-resources`, { method: "POST" }),
        ]);
        toast("数据同步完成", "success", "湖仓一体");
        await loadDataLake();
    } catch (e) { toast(e.message, "error", "同步失败"); }
}

async function runDaskAnalysis() {
    toast("Dask 分布式计算运行中...", "info");
    try {
        const result = await apiCall(`${API_BASE}/data-lake/dask/process-incidents`, { method: "POST" });
        const engine = result.dask_analysis?.compute_engine || "unknown";
        const ms = result.dask_analysis?.compute_ms || 0;
        toast(`Dask分析完成 (${engine}, ${ms}ms)`, "success", "分布式计算");
        await loadDataLake();
    } catch (e) { toast(e.message, "error", "Dask失败"); }
}

async function checkLakeHealth() {
    try {
        const h = await apiCall(`${API_BASE}/data-lake/health`);
        toast(h.status === "healthy" ? "所有服务正常运行" : "系统异常",
            h.status === "healthy" ? "success" : "error", "健康检查");
        await loadDataLake();
    } catch (e) { toast(e.message, "error", "检查失败"); }
}

document.addEventListener("DOMContentLoaded", () => {
    setupTabs();
    updateClock();
    setInterval(updateClock, 1000);
    loadDashboard();
    setInterval(loadDashboard, 60000);
    const overlay = document.getElementById("modalOverlay");
    if (overlay) overlay.addEventListener("click", e => {
        if (e.target.id === "modalOverlay") closeModal();
    });
});

document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeModal();
});
