let ws = null;
let machines = [];
let currentMachineId = null;

const statusMap = { Running: '运行中', Stopped: '已停机', Warning: '告警中', Error: '故障' };
const severityMap = { Low: '低', Medium: '中', High: '高', Critical: '严重' };
const alertLevelMap = { Info: '信息', Warning: '警告', Error: '错误', Critical: '严重' };
const predTypeMap = { spindle_bearing: '主轴轴承', coolant_system: '冷却系统', drive_system: '驱动系统', overall_health: '整体健康' };
const optTypeMap = { spindle_speed: '主轴转速', feed_rate: '进给速率', coolant_pressure: '冷却液压力', depth_of_cut: '切削深度' };
const faultLevelMap = { Info: '信息', Warning: '警告', Error: '错误', Critical: '严重' };
const twinStatusMap = { Normal: '正常', Caution: '注意', Warning: '告警', Critical: '严重' };

function init() {
    updateTime();
    setInterval(updateTime, 1000);
    initNav();
    initTabs();
    connectWS();
    loadDashboard();
    loadMachines();
}

function updateTime() {
    const now = new Date();
    document.getElementById('current-time').textContent = now.toLocaleString('zh-CN', { hour12: false });
}

function initNav() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            const page = item.dataset.page;
            showPage(page);
        });
    });
}

function showPage(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + page).classList.add('active');
    const titles = { dashboard: '系统总览', machines: '机床管理', twin: '数字孪生', maintenance: '预测性维护', optimization: '工艺优化', diagnosis: '故障诊断', alerts: '告警中心' };
    document.getElementById('page-title').textContent = titles[page] || page;

    if (page === 'dashboard') loadDashboard();
    if (page === 'machines') loadMachines();
    if (page === 'twin') populateSelects();
    if (page === 'maintenance') populateSelects();
    if (page === 'optimization') populateSelects();
    if (page === 'diagnosis') populateSelects();
    if (page === 'alerts') loadAlerts();
}

function initTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById('tab-' + tab).classList.add('active');
        });
    });
}

function connectWS() {
    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = protocol + '//' + location.host + '/ws';
    ws = new WebSocket(url);
    ws.onopen = () => {
        document.getElementById('ws-status').textContent = '已连接';
        document.getElementById('ws-status').className = 'ws-status connected';
    };
    ws.onclose = () => {
        document.getElementById('ws-status').textContent = '未连接';
        document.getElementById('ws-status').className = 'ws-status disconnected';
        setTimeout(connectWS, 3000);
    };
    ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        handleWSMessage(msg);
    };
}

function handleWSMessage(msg) {
    if (msg.type === 'parameter' && currentMachineId === msg.machine_id) {
        updateRealtimeParams(msg.data);
        updateTwinDisplay(msg.twin);
    }
}

async function apiGet(url) {
    const res = await fetch(url);
    const json = await res.json();
    return json.code === 0 ? json.data : null;
}

async function loadDashboard() {
    const data = await apiGet('/api/dashboard');
    if (!data) return;
    document.getElementById('machine-count').textContent = data.machine_count;
    document.getElementById('running-count').textContent = data.running_count;
    document.getElementById('warning-count').textContent = data.warning_count;
    document.getElementById('error-count').textContent = data.error_count;
    document.getElementById('alert-badge').textContent = data.unread_alerts;

    const overview = document.getElementById('machine-overview');
    overview.innerHTML = '';
    (data.machines || []).forEach(m => {
        const hClass = m.health_score >= 70 ? 'health-high' : m.health_score >= 40 ? 'health-medium' : 'health-low';
        overview.innerHTML += `
            <div class="machine-overview-item" onclick="showPage('machines');showMachineDetail(${m.id})">
                <div>
                    <span class="machine-name">${m.name}</span>
                    <span class="machine-model">${m.model}</span>
                </div>
                <div>
                    <span class="status-tag ${m.status}" style="margin-right:8px;">${statusMap[m.status] || m.status}</span>
                    <span class="machine-health ${hClass}">${m.health_score ? m.health_score.toFixed(1) : '--'}分</span>
                </div>
            </div>`;
    });

    const alerts = await apiGet('/api/alerts?limit=5');
    const alertList = document.getElementById('recent-alerts');
    alertList.innerHTML = '';
    (alerts || []).forEach(a => {
        alertList.innerHTML += `
            <div class="alert-item">
                <div class="alert-level ${a.level}"></div>
                <div>
                    <div class="alert-message">${a.message}</div>
                    <div class="alert-time">${new Date(a.timestamp).toLocaleString('zh-CN')}</div>
                </div>
            </div>`;
    });
}

async function loadMachines() {
    machines = await apiGet('/api/machines') || [];
    renderMachineGrid();
}

function renderMachineGrid() {
    const grid = document.getElementById('machine-list');
    grid.innerHTML = '';
    machines.forEach(m => {
        grid.innerHTML += `
            <div class="machine-card" onclick="showMachineDetail(${m.id})">
                <div class="machine-card-header">
                    <h3>${m.name}</h3>
                    <span class="status-tag ${m.status}">${statusMap[m.status] || m.status}</span>
                </div>
                <div class="machine-card-body">
                    <div>型号：${m.model}</div>
                    <div>位置：${m.location}</div>
                    <div>最高主轴转速：${m.spindle_speed_max} RPM</div>
                    <div>最大进给速率：${m.feed_rate_max} mm/min</div>
                </div>
            </div>`;
    });
}

async function showMachineDetail(id) {
    currentMachineId = id;
    document.getElementById('machine-list').style.display = 'none';
    document.getElementById('machine-detail').style.display = 'block';

    const m = await apiGet('/api/machines/' + id);
    if (!m) return;
    document.getElementById('detail-name').textContent = m.name;
    document.getElementById('detail-status').textContent = statusMap[m.status] || m.status;
    document.getElementById('detail-status').className = 'status-tag ' + m.status;

    document.getElementById('detail-info').innerHTML = `
        <div class="detail-info-item"><div class="label">机床型号</div><div class="value">${m.model}</div></div>
        <div class="detail-info-item"><div class="label">安装位置</div><div class="value">${m.location}</div></div>
        <div class="detail-info-item"><div class="label">最高转速</div><div class="value">${m.spindle_speed_max} RPM</div></div>
        <div class="detail-info-item"><div class="label">最大进给</div><div class="value">${m.feed_rate_max} mm/min</div></div>`;

    loadMachineParams(id);
    loadMachineToolWear(id);
    loadMachinePrecision(id);
}

function showMachineList() {
    currentMachineId = null;
    document.getElementById('machine-list').style.display = '';
    document.getElementById('machine-detail').style.display = 'none';
}

async function loadMachineParams(id) {
    const params = await apiGet('/api/machines/' + id + '/parameters?limit=1');
    if (params && params.length > 0) updateRealtimeParams(params[0]);
}

function updateRealtimeParams(p) {
    if (!p) return;
    document.getElementById('realtime-params').innerHTML = `
        <div class="param-item"><div class="param-name">主轴转速</div><div class="param-val">${p.spindle_speed.toFixed(0)}</div><div class="param-unit">RPM</div></div>
        <div class="param-item"><div class="param-name">温度</div><div class="param-val">${p.temperature.toFixed(1)}</div><div class="param-unit">°C</div></div>
        <div class="param-item"><div class="param-name">振动</div><div class="param-val">${p.vibration.toFixed(2)}</div><div class="param-unit">mm/s</div></div>
        <div class="param-item"><div class="param-name">功率</div><div class="param-val">${p.power.toFixed(1)}</div><div class="param-unit">kW</div></div>
        <div class="param-item"><div class="param-name">冷却液温度</div><div class="param-val">${p.coolant_temp.toFixed(1)}</div><div class="param-unit">°C</div></div>
        <div class="param-item"><div class="param-name">冷却液压力</div><div class="param-val">${p.coolant_pressure.toFixed(1)}</div><div class="param-unit">MPa</div></div>
        <div class="param-item"><div class="param-name">进给速率</div><div class="param-val">${p.feed_rate.toFixed(0)}</div><div class="param-unit">mm/min</div></div>
        <div class="param-item"><div class="param-name">负载百分比</div><div class="param-val">${p.load_percent.toFixed(1)}</div><div class="param-unit">%</div></div>
        <div class="param-item"><div class="param-name">采集时间</div><div class="param-val" style="font-size:14px;">${new Date(p.timestamp).toLocaleTimeString('zh-CN')}</div><div class="param-unit"></div></div>`;
}

async function loadMachineToolWear(id) {
    const wears = await apiGet('/api/machines/' + id + '/tool-wear') || [];
    const list = document.getElementById('tool-wear-list');
    list.innerHTML = '';
    wears.forEach(w => {
        const pct = (w.wear_value / w.wear_limit * 100).toFixed(0);
        const cls = w.status === 'Critical' ? 'critical' : w.status === 'Warning' ? 'warning' : 'good';
        list.innerHTML += `
            <div class="tool-item">
                <div><strong>${w.tool_name}</strong><br><span style="font-size:11px;color:var(--text-secondary);">${w.tool_id}</span></div>
                <div><div class="progress-bar"><div class="progress-fill ${cls}" style="width:${pct}%"></div></div></div>
                <div style="text-align:right;">磨损 ${w.wear_value.toFixed(3)}mm<br>剩余 ${w.remaining_life.toFixed(1)}%</div>
            </div>`;
    });
}

async function loadMachinePrecision(id) {
    const precs = await apiGet('/api/machines/' + id + '/precision') || [];
    const list = document.getElementById('precision-list');
    list.innerHTML = '';
    precs.forEach(p => {
        list.innerHTML += `
            <div class="precision-item">
                <div>综合评分：<strong style="color:${p.overall_score >= 80 ? 'var(--accent-green)' : p.overall_score >= 60 ? 'var(--accent-yellow)' : 'var(--accent-red)'};">${p.overall_score.toFixed(1)}</strong></div>
                <div>尺寸误差：${p.dimension_error.toFixed(3)}mm | 圆度误差：${p.roundness_error.toFixed(3)}mm | 表面粗糙度：${p.surface_roughness.toFixed(2)}μm | 位置误差：${p.position_error.toFixed(3)}mm</div>
                <div style="text-align:right;font-size:11px;color:var(--text-secondary);">${new Date(p.timestamp).toLocaleString('zh-CN')}</div>
            </div>`;
    });
}

function populateSelects() {
    if (machines.length === 0) loadMachines().then(() => _populateSelects());
    else _populateSelects();
}

function _populateSelects() {
    const selects = ['twin-machine-select', 'maint-machine-select', 'opt-machine-select', 'diag-machine-select'];
    selects.forEach(sid => {
        const sel = document.getElementById(sid);
        if (!sel) return;
        const val = sel.value;
        sel.innerHTML = '<option value="">选择机床</option>';
        machines.forEach(m => {
            sel.innerHTML += `<option value="${m.id}">${m.name} (${m.model})</option>`;
        });
        sel.value = val;
    });
}

async function loadTwinState() {
    const id = document.getElementById('twin-machine-select').value;
    if (!id) { alert('请先选择机床'); return; }
    const state = await apiGet('/api/machines/' + id + '/twin');
    if (state) updateTwinDisplay(state);
}

function updateTwinDisplay(state) {
    if (!state) return;
    const score = state.health_score || 0;
    const offset = 502 - (502 * score / 100);
    const fill = document.getElementById('health-gauge-fill');
    fill.style.strokeDashoffset = offset;
    fill.style.stroke = score >= 70 ? 'var(--accent-green)' : score >= 40 ? 'var(--accent-yellow)' : 'var(--accent-red)';
    document.getElementById('health-value').textContent = score.toFixed(1);
    document.getElementById('twin-status').textContent = twinStatusMap[state.status] || state.status || '--';
    document.getElementById('twin-status').className = 'status-tag ' + (state.status === 'Normal' ? 'Running' : state.status === 'Critical' ? 'Error' : 'Warning');
    document.getElementById('twin-life').textContent = state.predicted_life ? state.predicted_life.toFixed(0) + ' 小时' : '--';
    document.getElementById('sim-spindle').textContent = state.sim_spindle_speed ? state.sim_spindle_speed.toFixed(0) + ' RPM' : '--';
    document.getElementById('sim-temp').textContent = state.sim_temperature ? state.sim_temperature.toFixed(1) + ' °C' : '--';
    document.getElementById('sim-vib').textContent = state.sim_vibration ? state.sim_vibration.toFixed(2) + ' mm/s' : '--';
    document.getElementById('sim-power').textContent = state.sim_power ? state.sim_power.toFixed(1) + ' kW' : '--';
}

async function simulateFault(type) {
    const id = document.getElementById('twin-machine-select').value;
    if (!id) { alert('请先选择机床'); return; }
    await fetch('/api/machines/' + id + '/simulate-fault?type=' + type, { method: 'POST' });
    setTimeout(() => loadTwinState(), 500);
}

async function loadPredictions() {
    const id = document.getElementById('maint-machine-select').value;
    if (!id) { alert('请先选择机床'); return; }
    const preds = await apiGet('/api/machines/' + id + '/predictions?limit=20') || [];
    const grid = document.getElementById('prediction-list');
    grid.innerHTML = '';
    preds.forEach(p => {
        grid.innerHTML += `
            <div class="prediction-card">
                <div class="pred-header">
                    <span class="pred-type">${predTypeMap[p.prediction_type] || p.prediction_type}</span>
                    <span class="severity-tag ${p.severity}">${severityMap[p.severity] || p.severity}</span>
                </div>
                <div class="pred-body">
                    <div>健康指数：<strong>${p.health_index.toFixed(1)}</strong></div>
                    <div>预计剩余工时：<strong>${p.remaining_hours.toFixed(0)}</strong> 小时</div>
                    <div>置信度：${(p.confidence * 100).toFixed(0)}%</div>
                    <div class="suggestion">💡 ${p.suggestion}</div>
                    <div style="font-size:11px;color:var(--text-secondary);margin-top:8px;">${new Date(p.timestamp).toLocaleString('zh-CN')}</div>
                </div>
            </div>`;
    });
}

async function loadOptimizations() {
    const id = document.getElementById('opt-machine-select').value;
    if (!id) { alert('请先选择机床'); return; }
    const opts = await apiGet('/api/machines/' + id + '/optimizations?limit=20') || [];
    const grid = document.getElementById('optimization-list');
    grid.innerHTML = '';
    opts.forEach(o => {
        grid.innerHTML += `
            <div class="optimization-card">
                <div class="opt-header">
                    <span class="opt-type">${optTypeMap[o.opt_type] || o.opt_type}</span>
                    <span class="severity-tag ${o.status === 'optimal' ? 'Low' : o.status === 'recommended' ? 'High' : 'Medium'}">${o.status === 'optimal' ? '最优' : o.status === 'recommended' ? '建议调整' : '可选调整'}</span>
                </div>
                <div class="opt-body">
                    <div>当前值：<strong>${o.current_value.toFixed(2)}</strong></div>
                    <div>优化值：<strong style="color:var(--accent-green);">${o.optimized_value.toFixed(2)}</strong></div>
                    <div>改善幅度：${o.improvement.toFixed(1)}%</div>
                    <div class="suggestion">💡 ${o.description}</div>
                    <div style="font-size:11px;color:var(--text-secondary);margin-top:8px;">${new Date(o.timestamp).toLocaleString('zh-CN')}</div>
                </div>
            </div>`;
    });
}

async function loadDiagnoses() {
    const id = document.getElementById('diag-machine-select').value;
    if (!id) { alert('请先选择机床'); return; }
    const diags = await apiGet('/api/machines/' + id + '/diagnoses?limit=20') || [];
    renderDiagnoses(diags);
}

async function loadActiveFaults() {
    const id = document.getElementById('diag-machine-select').value;
    if (!id) { alert('请先选择机床'); return; }
    const diags = await apiGet('/api/machines/' + id + '/diagnoses/active') || [];
    renderDiagnoses(diags);
}

function renderDiagnoses(diags) {
    const grid = document.getElementById('diagnosis-list');
    grid.innerHTML = '';
    diags.forEach(d => {
        grid.innerHTML += `
            <div class="diagnosis-card">
                <div class="diag-header">
                    <span style="font-size:16px;font-weight:600;">[${d.fault_code}] ${d.fault_name}</span>
                    <span class="severity-tag ${d.fault_level}">${faultLevelMap[d.fault_level] || d.fault_level}</span>
                </div>
                <div class="diag-body">
                    <div>故障描述：${d.fault_desc}</div>
                    <div>可能原因：${d.possible_cause}</div>
                    <div class="suggestion">🔧 解决方案：${d.solution}</div>
                    <div style="font-size:11px;color:var(--text-secondary);margin-top:8px;">${new Date(d.timestamp).toLocaleString('zh-CN')}</div>
                </div>
            </div>`;
    });
}

async function loadAlerts() {
    const alerts = await apiGet('/api/alerts?limit=50') || [];
    const list = document.getElementById('alerts-list');
    list.innerHTML = '';
    alerts.forEach(a => {
        list.innerHTML += `
            <div class="alert-full-item ${a.is_read ? '' : 'unread'}">
                <div class="alert-level ${a.level}"></div>
                <div style="flex:1;">
                    <div style="font-size:13px;">${a.message}</div>
                    <div style="font-size:11px;color:var(--text-secondary);margin-top:4px;">
                        ${alertLevelMap[a.level] || a.level} | ${new Date(a.timestamp).toLocaleString('zh-CN')}
                    </div>
                </div>
                ${!a.is_read ? `<button class="btn btn-secondary" style="font-size:11px;padding:4px 10px;" onclick="readAlert(${a.id})">标为已读</button>` : '<span style="font-size:11px;color:var(--text-secondary);">已读</span>'}
            </div>`;
    });
}

async function readAlert(id) {
    await fetch('/api/alerts/' + id + '/read', { method: 'PUT' });
    loadAlerts();
}

document.addEventListener('DOMContentLoaded', init);
