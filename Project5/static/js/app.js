const API_BASE = "/api";

const AppState = {
    token: localStorage.getItem("token") || null,
    user: JSON.parse(localStorage.getItem("user") || "null"),
    currentPage: "dashboard"
};

function apiRequest(url, options = {}) {
    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };
    if (AppState.token) {
        headers["Authorization"] = `Bearer ${AppState.token}`;
    }
    return fetch(`${API_BASE}${url}`, { ...options, headers }).then(r => r.json());
}

function apiUpload(url, formData) {
    const headers = {};
    if (AppState.token) {
        headers["Authorization"] = `Bearer ${AppState.token}`;
    }
    return fetch(`${API_BASE}${url}`, {
        method: "POST",
        headers,
        body: formData
    }).then(r => r.json());
}

function showAlert(message, type = "info") {
    const alertHtml = `<div class="alert alert-${type}" style="position:fixed;top:20px;right:20px;z-index:9999;min-width:280px;">${message}</div>`;
    const el = document.createElement("div");
    el.innerHTML = alertHtml;
    document.body.appendChild(el.firstElementChild);
    setTimeout(() => {
        const alerts = document.querySelectorAll(".alert");
        alerts.forEach(a => a.remove());
    }, 3000);
}

function formatDate(dateStr) {
    if (!dateStr) return "-";
    try {
        const d = new Date(dateStr);
        return d.toLocaleString("zh-CN");
    } catch (e) {
        return dateStr;
    }
}

function getStatusBadge(status) {
    const map = {
        "draft": ["default", "草稿"],
        "submitted": ["warning", "待审核"],
        "reviewed": ["info", "已审核"],
        "approved": ["success", "已批准"],
        "rejected": ["error", "已驳回"],
        "pending": ["warning", "待处理"],
        "training": ["info", "训练中"],
        "completed": ["success", "已完成"],
        "failed": ["error", "失败"],
        "active": ["success", "启用"],
        true: ["success", "是"],
        false: ["default", "否"]
    };
    const [type, text] = map[status] || ["default", status];
    return `<span class="badge badge-${type}">${text}</span>`;
}

function requireAuth() {
    if (!AppState.token || !AppState.user) {
        renderLogin();
        return false;
    }
    return true;
}

function renderLogin() {
    document.body.innerHTML = `
        <div class="login-container">
            <div class="login-card">
                <div class="login-logo">
                    <h1>🏥 医疗影像联邦学习协同诊断平台</h1>
                    <p>Medical Imaging Federated Learning Platform</p>
                </div>
                <form id="loginForm">
                    <div class="form-group">
                        <label>用户名</label>
                        <input type="text" id="username" placeholder="请输入用户名" value="admin" required>
                    </div>
                    <div class="form-group">
                        <label>密码</label>
                        <input type="password" id="password" placeholder="请输入密码" value="admin123" required>
                    </div>
                    <button type="submit" class="btn btn-primary">登 录</button>
                </form>
                <div style="margin-top:20px;padding:12px;background:#f6ffed;border-radius:4px;">
                    <p style="font-size:13px;color:#52c41a;margin-bottom:8px;">🔑 测试账号：</p>
                    <p style="font-size:12px;color:#8c8c8c;line-height:1.8;">
                        管理员：admin / admin123<br>
                        医生：doctor1 / doctor123<br>
                        审核：reviewer1 / review123<br>
                        终审：auditor1 / audit123
                    </p>
                </div>
            </div>
        </div>
    `;
    document.getElementById("loginForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;
        const result = await apiRequest("/auth/login", {
            method: "POST",
            body: JSON.stringify({ username, password })
        });
        if (result.success) {
            AppState.token = result.data.access_token;
            AppState.user = {
                id: result.data.user_id,
                username: result.data.username,
                role: result.data.role,
                real_name: result.data.real_name,
                hospital_id: result.data.hospital_id
            };
            localStorage.setItem("token", AppState.token);
            localStorage.setItem("user", JSON.stringify(AppState.user));
            showAlert("登录成功！", "success");
            renderApp();
        } else {
            showAlert(result.message || "登录失败", "error");
        }
    });
}

function renderApp() {
    if (!requireAuth()) return;

    const menuItems = [
        { id: "dashboard", label: "📊 数据总览", roles: ["admin", "doctor", "reviewer", "auditor"] },
        { id: "images", label: "🖼️ 医学影像", roles: ["admin", "doctor", "reviewer", "auditor"] },
        { id: "reports", label: "📋 诊断报告", roles: ["admin", "doctor", "reviewer", "auditor"] },
        { id: "ai", label: "🤖 AI诊断", roles: ["admin", "doctor"] },
        { id: "fl", label: "🧠 联邦学习", roles: ["admin", "reviewer"] },
        { id: "hospitals", label: "🏥 医院管理", roles: ["admin"] },
        { id: "users", label: "👥 用户管理", roles: ["admin"] },
        { id: "audit", label: "📝 审计日志", roles: ["admin"] }
    ];

    const visibleMenus = menuItems.filter(m => m.roles.includes(AppState.user.role));

    document.body.innerHTML = `
        <div class="app-container">
            <aside class="sidebar">
                <div class="sidebar-logo">
                    <h2>🏥 医疗联邦学习平台</h2>
                </div>
                <nav class="sidebar-menu" id="sidebarMenu">
                    ${visibleMenus.map(m => `
                        <div class="menu-item ${AppState.currentPage === m.id ? "active" : ""}" data-page="${m.id}">
                            ${m.label}
                        </div>
                    `).join("")}
                </nav>
                <div class="sidebar-footer">
                    v1.0.0 © 2024
                </div>
            </aside>
            <div class="main-content">
                <header class="header">
                    <div class="header-title" id="pageTitle">数据总览</div>
                    <div class="header-user">
                        <span>${getRoleName(AppState.user.role)}</span>
                        <div class="user-avatar">${(AppState.user.real_name || "U")[0]}</div>
                        <span>${AppState.user.real_name}</span>
                        <a class="logout-btn" id="logoutBtn">退出登录</a>
                    </div>
                </header>
                <div class="content-area" id="contentArea"></div>
            </div>
        </div>
    `;

    document.getElementById("sidebarMenu").addEventListener("click", (e) => {
        const item = e.target.closest(".menu-item");
        if (item) {
            AppState.currentPage = item.dataset.page;
            document.querySelectorAll(".menu-item").forEach(i => i.classList.remove("active"));
            item.classList.add("active");
            renderPage();
        }
    });

    document.getElementById("logoutBtn").addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        AppState.token = null;
        AppState.user = null;
        renderLogin();
    });

    renderPage();
}

function getRoleName(role) {
    const map = { admin: "系统管理员", doctor: "医生", reviewer: "审核医生", auditor: "终审专家" };
    return map[role] || role;
}

function renderPage() {
    const titleMap = {
        dashboard: "📊 数据总览",
        images: "🖼️ 医学影像管理",
        reports: "📋 诊断报告管理",
        ai: "🤖 AI智能诊断",
        fl: "🧠 联邦学习中心",
        hospitals: "🏥 医院管理",
        users: "👥 用户管理",
        audit: "📝 审计日志"
    };
    document.getElementById("pageTitle").textContent = titleMap[AppState.currentPage];

    const pageRenderers = {
        dashboard: renderDashboard,
        images: renderImages,
        reports: renderReports,
        ai: renderAIDiagnosis,
        fl: renderFederated,
        hospitals: renderHospitals,
        users: renderUsers,
        audit: renderAuditLogs
    };
    (pageRenderers[AppState.currentPage] || renderDashboard)();
}

async function renderDashboard() {
    const content = document.getElementById("contentArea");
    content.innerHTML = `<div class="loading"><div class="spinner"></div>加载中...</div>`;

    try {
        const [stats, flStats] = await Promise.all([
            apiRequest("/dashboard/stats"),
            apiRequest("/fl/stats")
        ]);

        const data = stats.data || {};
        const fl = flStats.data || {};

        content.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-value">${data.total_hospitals || 0}</div>
                    <div class="stat-label">合作医院数</div>
                </div>
                <div class="stat-card success">
                    <div class="stat-value">${data.total_images || 0}</div>
                    <div class="stat-label">医学影像总数</div>
                </div>
                <div class="stat-card warning">
                    <div class="stat-value">${data.pending_reports || 0}</div>
                    <div class="stat-label">待审核报告</div>
                </div>
                <div class="stat-card success">
                    <div class="stat-value">${data.approved_reports || 0}</div>
                    <div class="stat-label">已批准报告</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${data.total_users || 0}</div>
                    <div class="stat-label">注册用户数</div>
                </div>
                <div class="stat-card warning">
                    <div class="stat-value">${data.active_trainings || 0}</div>
                    <div class="stat-label">进行中的训练</div>
                </div>
                <div class="stat-card success">
                    <div class="stat-value">${fl.completed_tasks || 0}</div>
                    <div class="stat-label">已完成训练任务</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${data.today_images || 0}</div>
                    <div class="stat-label">今日新增影像</div>
                </div>
            </div>

            <div class="charts-row">
                <div class="chart-card">
                    <div class="chart-title">📈 影像类型分布</div>
                    <div class="bar-chart">
                        ${Object.entries(data.images_by_type || {}).map(([k, v]) => {
                            const total = Object.values(data.images_by_type || {}).reduce((a, b) => a + b, 1);
                            const pct = (v / total * 100).toFixed(1);
                            return `
                                <div class="bar-item">
                                    <div class="bar-label">${k}</div>
                                    <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
                                    <div class="bar-value">${v} (${pct}%)</div>
                                </div>
                            `;
                        }).join("") || '<div style="color:#8c8c8c;">暂无数据</div>'}
                    </div>
                </div>
                <div class="chart-card">
                    <div class="chart-title">📊 报告状态分布</div>
                    <div class="pie-chart-container">
                        <div style="width:160px;height:160px;border-radius:50%;background:conic-gradient(
                            #52c41a 0deg 120deg,
                            #faad14 120deg 200deg,
                            #1890ff 200deg 280deg,
                            #f5222d 280deg 320deg,
                            #8c8c8c 320deg 360deg
                        );"></div>
                        <div class="pie-legend">
                            ${Object.entries(data.reports_by_status || {}).map(([k, v], i) => {
                                const colors = ["#52c41a", "#faad14", "#1890ff", "#f5222d", "#8c8c8c"];
                                return `
                                    <div class="legend-item">
                                        <div class="legend-color" style="background:${colors[i % colors.length]}"></div>
                                        <span>${k}: ${v}</span>
                                    </div>
                                `;
                            }).join("") || '<div style="color:#8c8c8c;">暂无数据</div>'}
                        </div>
                    </div>
                </div>
            </div>

            <div class="charts-row">
                <div class="card">
                    <div class="chart-title">🖼️ 最近上传影像</div>
                    <table class="data-table">
                        <thead>
                            <tr><th>ID</th><th>患者编号</th><th>影像类型</th><th>检查部位</th><th>上传时间</th></tr>
                        </thead>
                        <tbody>
                            ${(data.recent_images || []).map(img => `
                                <tr>
                                    <td>${img.id}</td>
                                    <td>${img.patient_id}</td>
                                    <td>${img.image_type}</td>
                                    <td>${img.body_part || "-"}</td>
                                    <td>${formatDate(img.created_at)}</td>
                                </tr>
                            `).join("") || '<tr><td colspan="5" style="text-align:center;color:#8c8c8c;padding:20px;">暂无数据</td></tr>'}
                        </tbody>
                    </table>
                </div>
                <div class="card">
                    <div class="chart-title">📋 最近诊断报告</div>
                    <table class="data-table">
                        <thead>
                            <tr><th>ID</th><th>患者编号</th><th>报告标题</th><th>状态</th><th>创建时间</th></tr>
                        </thead>
                        <tbody>
                            ${(data.recent_reports || []).map(r => `
                                <tr>
                                    <td>${r.id}</td>
                                    <td>${r.patient_id}</td>
                                    <td>${r.title}</td>
                                    <td>${getStatusBadge(r.status)}</td>
                                    <td>${formatDate(r.created_at)}</td>
                                </tr>
                            `).join("") || '<tr><td colspan="5" style="text-align:center;color:#8c8c8c;padding:20px;">暂无数据</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } catch (e) {
        content.innerHTML = `<div class="alert alert-error">数据加载失败：${e.message}</div>`;
    }
}

let imagesPageState = { skip: 0, limit: 10, search: "" };

async function renderImages() {
    const content = document.getElementById("contentArea");
    content.innerHTML = `<div class="loading"><div class="spinner"></div>加载中...</div>`;

    try {
        const result = await apiRequest(`/images?skip=${imagesPageState.skip}&limit=${imagesPageState.limit}`);
        const data = result.data || { items: [], total: 0 };

        content.innerHTML = `
            <div class="page-header">
                <div class="page-title">医学影像列表</div>
                <button class="btn btn-success" id="uploadBtn">📤 上传影像</button>
            </div>
            <div class="card">
                <div class="toolbar">
                    <input type="text" class="search-input" id="searchInput" placeholder="搜索患者编号..." value="${imagesPageState.search}">
                    <button class="btn btn-default" id="searchBtn">🔍 搜索</button>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>患者编号</th>
                            <th>影像类型</th>
                            <th>检查部位</th>
                            <th>文件名</th>
                            <th>AI分割</th>
                            <th>病灶检测</th>
                            <th>上传时间</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.items.map(img => `
                            <tr>
                                <td>${img.id}</td>
                                <td>${img.patient_id}</td>
                                <td>${img.image_type || "-"}</td>
                                <td>${img.body_part || "-"}</td>
                                <td>${img.file_name || "-"}</td>
                                <td>${getStatusBadge(img.has_segmentation)}</td>
                                <td>${getStatusBadge(img.has_lesion_detection)}</td>
                                <td>${formatDate(img.created_at)}</td>
                                <td class="actions-cell">
                                    <button class="btn btn-sm btn-primary" onclick="viewImage(${img.id})">查看</button>
                                    <button class="btn btn-sm btn-success" onclick="analyzeImage(${img.id})">AI诊断</button>
                                </td>
                            </tr>
                        `).join("") || '<tr><td colspan="9" style="text-align:center;color:#8c8c8c;padding:40px;">暂无影像数据</td></tr>'}
                    </tbody>
                </table>
            </div>
        `;

        document.getElementById("uploadBtn").addEventListener("click", showUploadModal);
        document.getElementById("searchBtn").addEventListener("click", () => {
            imagesPageState.search = document.getElementById("searchInput").value;
            renderImages();
        });
    } catch (e) {
        content.innerHTML = `<div class="alert alert-error">加载失败：${e.message}</div>`;
    }
}

function showUploadModal() {
    const modal = document.createElement("div");
    modal.className = "modal-overlay";
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <div class="modal-title">📤 上传医学影像</div>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
            </div>
            <div class="form-group">
                <label>患者编号 *</label>
                <input type="text" id="patientId" placeholder="例如：P20240001">
            </div>
            <div class="form-group">
                <label>患者姓名</label>
                <input type="text" id="patientName" placeholder="选填">
            </div>
            <div class="form-group">
                <label>影像类型 *</label>
                <select id="imageType">
                    <option value="CT">CT</option>
                    <option value="MRI">MRI</option>
                    <option value="X-Ray">X-Ray</option>
                    <option value="Ultrasound">超声</option>
                </select>
            </div>
            <div class="form-group">
                <label>检查部位</label>
                <input type="text" id="bodyPart" placeholder="例如：胸部、头部、腹部">
            </div>
            <div class="form-group">
                <label>DICOM文件 *</label>
                <div class="upload-area" id="uploadArea">
                    <div class="upload-area-icon">📁</div>
                    <div class="upload-area-text">点击选择文件或拖拽文件到此处</div>
                    <div class="upload-area-hint">支持 DICOM (.dcm, .dicom) 及常见图像格式</div>
                    <input type="file" id="fileInput" accept=".dcm,.dicom,.jpg,.jpeg,.png" style="display:none">
                </div>
                <div id="selectedFile" style="margin-top:8px;color:#1890ff;font-size:13px;"></div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-default" onclick="this.closest('.modal-overlay').remove()">取消</button>
                <button class="btn btn-success" id="confirmUpload">上传</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    let selectedFile = null;
    const uploadArea = document.getElementById("uploadArea");
    const fileInput = document.getElementById("fileInput");

    uploadArea.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", (e) => {
        selectedFile = e.target.files[0];
        document.getElementById("selectedFile").textContent = `已选择：${selectedFile?.name || ""}`;
    });
    uploadArea.addEventListener("dragover", (e) => {
        e.preventDefault();
        uploadArea.classList.add("dragover");
    });
    uploadArea.addEventListener("dragleave", () => uploadArea.classList.remove("dragover"));
    uploadArea.addEventListener("drop", (e) => {
        e.preventDefault();
        uploadArea.classList.remove("dragover");
        if (e.dataTransfer.files.length > 0) {
            selectedFile = e.dataTransfer.files[0];
            document.getElementById("selectedFile").textContent = `已选择：${selectedFile.name}`;
        }
    });

    document.getElementById("confirmUpload").addEventListener("click", async () => {
        const patient_id = document.getElementById("patientId").value.trim();
        if (!patient_id) { showAlert("请输入患者编号", "error"); return; }
        if (!selectedFile) { showAlert("请选择文件", "error"); return; }

        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("patient_id", patient_id);
        formData.append("patient_name", document.getElementById("patientName").value || "");
        formData.append("image_type", document.getElementById("imageType").value);
        formData.append("body_part", document.getElementById("bodyPart").value || "");

        const result = await apiUpload("/images/upload", formData);
        if (result.success) {
            showAlert("上传成功！", "success");
            modal.remove();
            renderImages();
        } else {
            showAlert(result.message || "上传失败", "error");
        }
    });
}

async function viewImage(id) {
    const modal = document.createElement("div");
    modal.className = "modal-overlay";
    modal.style.alignItems = "flex-start";
    modal.style.padding = "40px";
    modal.innerHTML = `<div class="loading"><div class="spinner"></div>加载影像中...</div>`;
    document.body.appendChild(modal);

    try {
        const [imgResult, prevResult] = await Promise.all([
            apiRequest(`/images/${id}`),
            apiRequest(`/images/${id}/preview`)
        ]);

        const img = imgResult.data || {};
        const prev = prevResult.data || {};

        modal.innerHTML = `
            <div class="modal-content" style="max-width:1000px;width:95%;">
                <div class="modal-header">
                    <div class="modal-title">🖼️ 影像详情 #${id}</div>
                    <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
                </div>
                <div class="image-preview-container">
                    <div class="image-display">
                        ${prev.preview_base64
                            ? `<img src="data:image/png;base64,${prev.preview_base64}" class="preview-image" alt="医学影像">`
                            : '<div style="padding:80px;background:#f0f0f0;text-align:center;color:#8c8c8c;">暂无预览</div>'}
                    </div>
                    <div class="image-metadata">
                        <h4 style="margin-bottom:16px;">📋 影像信息</h4>
                        <div class="metadata-item"><span class="metadata-label">患者编号：</span><span class="metadata-value">${img.patient_id || "-"}</span></div>
                        <div class="metadata-item"><span class="metadata-label">影像类型：</span><span class="metadata-value">${img.image_type || "-"}</span></div>
                        <div class="metadata-item"><span class="metadata-label">检查部位：</span><span class="metadata-value">${img.body_part || "-"}</span></div>
                        <div class="metadata-item"><span class="metadata-label">文件名：</span><span class="metadata-value">${img.file_name || "-"}</span></div>
                        <div class="metadata-item"><span class="metadata-label">文件大小：</span><span class="metadata-value">${img.file_size ? (img.file_size / 1024 / 1024).toFixed(2) + " MB" : "-"}</span></div>
                        <div class="metadata-item"><span class="metadata-label">AI分割：</span><span class="metadata-value">${getStatusBadge(img.has_segmentation)}</span></div>
                        <div class="metadata-item"><span class="metadata-label">病灶检测：</span><span class="metadata-value">${getStatusBadge(img.has_lesion_detection)}</span></div>
                        <div class="metadata-item"><span class="metadata-label">上传时间：</span><span class="metadata-value">${formatDate(img.created_at)}</span></div>
                        <h4 style="margin:20px 0 12px;">📝 DICOM元数据</h4>
                        <div style="max-height:200px;overflow-y:auto;">
                            ${Object.entries(prev.metadata || {}).map(([k, v]) => `
                                <div class="metadata-item">
                                    <span class="metadata-label">${k}：</span>
                                    <span class="metadata-value" style="font-size:12px;">${String(v).slice(0, 80)}</span>
                                </div>
                            `).join("") || '<div style="color:#8c8c8c;">暂无</div>'}
                        </div>
                        <div style="margin-top:20px;display:flex;gap:8px;">
                            <button class="btn btn-success" onclick="analyzeImage(${id}); this.closest('.modal-overlay').remove();">🧠 AI综合诊断</button>
                            <button class="btn btn-default" onclick="this.closest('.modal-overlay').remove()">关闭</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } catch (e) {
        modal.innerHTML = `<div class="modal-content"><div class="alert alert-error">加载失败：${e.message}</div></div>`;
    }
}

async function analyzeImage(imageId) {
    const modal = document.createElement("div");
    modal.className = "modal-overlay";
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <div class="modal-title">🧠 AI智能诊断</div>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
            </div>
            <div style="text-align:center;padding:40px;">
                <div class="spinner" style="margin:0 auto 16px;"></div>
                <p style="color:#1890ff;">AI正在分析影像，请稍候...</p>
                <p style="color:#8c8c8c;font-size:13px;margin-top:8px;">正在进行影像分割和病灶识别</p>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    try {
        const result = await apiRequest(`/ai/full-analysis/${imageId}`, { method: "POST", body: "{}" });

        if (result.success) {
            const data = result.data || {};
            const seg = data.segmentation || {};
            const det = data.detection || {};

            modal.innerHTML = `
                <div class="modal-content" style="max-width:700px;">
                    <div class="modal-header">
                        <div class="modal-title">✅ AI诊断结果</div>
                        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
                    </div>
                    <div class="alert ${data.ai_confidence > 0.8 ? 'alert-success' : 'alert-info'}">
                        综合置信度：<strong>${(data.ai_confidence * 100).toFixed(1)}%</strong>
                    </div>
                    <div class="result-grid">
                        <div class="result-item">
                            <div class="result-label">病灶识别结果</div>
                            <div class="result-value">${det.detected_class || "-"}</div>
                            <div class="progress-bar"><div class="progress-fill" style="width:${(det.confidence || 0) * 100}%"></div></div>
                        </div>
                        <div class="result-item">
                            <div class="result-label">是否异常</div>
                            <div class="result-value">${det.is_abnormal ? "⚠️ 检测到异常" : "✅ 未见异常"}</div>
                        </div>
                        <div class="result-item">
                            <div class="result-label">分割区域数</div>
                            <div class="result-value">${(seg.detected_regions || []).length} 个</div>
                        </div>
                        <div class="result-item">
                            <div class="result-label">分割置信度</div>
                            <div class="result-value">${((seg.confidence || 0) * 100).toFixed(1)}%</div>
                        </div>
                    </div>
                    <h4 style="margin:20px 0 12px;">📊 各类别概率</h4>
                    <div class="bar-chart">
                        ${Object.entries(det.all_probabilities || {}).slice(0, 6).map(([k, v]) => `
                            <div class="bar-item">
                                <div class="bar-label">${k}</div>
                                <div class="bar-track"><div class="bar-fill" style="width:${v * 100}%"></div></div>
                                <div class="bar-value">${(v * 100).toFixed(1)}%</div>
                            </div>
                        `).join("")}
                    </div>
                    ${(seg.detected_regions || []).length > 0 ? `
                        <h4 style="margin:20px 0 12px;">🎯 检测到的区域</h4>
                        <table class="data-table">
                            <thead><tr><th>区域类型</th><th>像素数</th><th>占比</th><th>中心位置</th></tr></thead>
                            <tbody>
                                ${seg.detected_regions.map(r => `
                                    <tr>
                                        <td>${r.class_name}</td>
                                        <td>${r.pixel_count}</td>
                                        <td>${r.area_percentage}%</td>
                                        <td>(${r.center?.x}, ${r.center?.y})</td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    ` : ""}
                    <h4 style="margin:20px 0 12px;">📝 AI诊断结论</h4>
                    <div class="report-content">${data.ai_diagnosis || "暂无"}</div>
                    ${data.report_created ? '<div class="alert alert-info" style="margin-top:16px;">💡 已自动生成诊断报告草稿，请前往"诊断报告"查看</div>' : ""}
                    <div class="modal-footer">
                        <button class="btn btn-default" onclick="this.closest('.modal-overlay').remove()">关闭</button>
                        <button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove();AppState.currentPage='reports';renderApp();">查看报告</button>
                    </div>
                </div>
            `;
        } else {
            modal.innerHTML = `<div class="modal-content"><div class="alert alert-error">${result.message || "诊断失败"}</div></div>`;
        }
    } catch (e) {
        modal.innerHTML = `<div class="modal-content"><div class="alert alert-error">诊断失败：${e.message}</div></div>`;
    }
}

let reportsPageState = { skip: 0, limit: 10, status: "" };

async function renderReports() {
    const content = document.getElementById("contentArea");
    content.innerHTML = `<div class="loading"><div class="spinner"></div>加载中...</div>`;

    try {
        const result = await apiRequest(`/reports?skip=${reportsPageState.skip}&limit=${reportsPageState.limit}&status=${reportsPageState.status}`);
        const data = result.data || { items: [], total: 0 };

        content.innerHTML = `
            <div class="page-header">
                <div class="page-title">诊断报告列表</div>
            </div>
            <div class="card">
                <div class="toolbar">
                    <select class="search-input" id="statusFilter" style="width:140px;">
                        <option value="">全部状态</option>
                        <option value="draft">草稿</option>
                        <option value="submitted">待审核</option>
                        <option value="approved">已批准</option>
                        <option value="rejected">已驳回</option>
                    </select>
                    <button class="btn btn-default" id="filterBtn">筛选</button>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>患者编号</th>
                            <th>报告标题</th>
                            <th>状态</th>
                            <th>审核级别</th>
                            <th>AI置信度</th>
                            <th>创建时间</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.items.map(r => `
                            <tr>
                                <td>${r.id}</td>
                                <td>${r.patient_id}</td>
                                <td>${r.title}</td>
                                <td>${getStatusBadge(r.status)}</td>
                                <td>${r.review_level > 0 ? `第${r.review_level}级` : "未审核"}</td>
                                <td>${r.ai_confidence ? (r.ai_confidence * 100).toFixed(1) + "%" : "-"}</td>
                                <td>${formatDate(r.created_at)}</td>
                                <td class="actions-cell">
                                    <button class="btn btn-sm btn-primary" onclick="viewReport(${r.id})">查看</button>
                                    ${r.status === "submitted" && ["reviewer", "auditor", "admin"].includes(AppState.user.role)
                                        ? `<button class="btn btn-sm btn-success" onclick="reviewReport(${r.id})">审核</button>` : ""}
                                    ${r.status === "draft"
                                        ? `<button class="btn btn-sm btn-warning" onclick="submitReport(${r.id})">提交审核</button>` : ""}
                                </td>
                            </tr>
                        `).join("") || '<tr><td colspan="8" style="text-align:center;color:#8c8c8c;padding:40px;">暂无报告数据</td></tr>'}
                    </tbody>
                </table>
            </div>
        `;

        document.getElementById("filterBtn").addEventListener("click", () => {
            reportsPageState.status = document.getElementById("statusFilter").value;
            renderReports();
        });
    } catch (e) {
        content.innerHTML = `<div class="alert alert-error">加载失败：${e.message}</div>`;
    }
}

async function viewReport(id) {
    const modal = document.createElement("div");
    modal.className = "modal-overlay";
    modal.innerHTML = `<div class="loading"><div class="spinner"></div>加载中...</div>`;
    document.body.appendChild(modal);

    try {
        const result = await apiRequest(`/reports/${id}`);
        const r = result.data || {};

        modal.innerHTML = `
            <div class="modal-content" style="max-width:800px;width:95%;">
                <div class="modal-header">
                    <div class="modal-title">📋 诊断报告 #${id}</div>
                    <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
                </div>
                <div class="result-grid">
                    <div class="result-item">
                        <div class="result-label">患者编号</div>
                        <div class="result-value">${r.patient_id || "-"}</div>
                    </div>
                    <div class="result-item">
                        <div class="result-label">报告状态</div>
                        <div class="result-value">${getStatusBadge(r.status)}</div>
                    </div>
                    <div class="result-item">
                        <div class="result-label">审核级别</div>
                        <div class="result-value">${r.review_level > 0 ? `第${r.review_level}级` : "未审核"}</div>
                    </div>
                    <div class="result-item">
                        <div class="result-label">AI置信度</div>
                        <div class="result-value">${r.ai_confidence ? (r.ai_confidence * 100).toFixed(1) + "%" : "-"}</div>
                    </div>
                </div>
                <h4 style="margin:20px 0 12px;">报告标题</h4>
                <div style="font-size:18px;font-weight:600;">${r.title || "-"}</div>
                <h4 style="margin:20px 0 12px;">🤖 AI辅助诊断</h4>
                <div class="report-content">${r.ai_diagnosis || "暂无"}</div>
                <h4 style="margin:20px 0 12px;">👨‍⚕️ 医生诊断</h4>
                <div class="report-content">${r.doctor_diagnosis || "暂无"}</div>
                <h4 style="margin:20px 0 12px;">📝 报告内容</h4>
                <div class="report-content">${r.content || "暂无"}</div>
                ${r.review_1_comment || r.review_2_comment || r.review_3_comment ? `
                    <h4 style="margin:20px 0 12px;">📋 审核意见</h4>
                    ${r.review_1_comment ? `<div class="report-content" style="margin-bottom:8px;"><strong>一审：</strong>${r.review_1_comment}</div>` : ""}
                    ${r.review_2_comment ? `<div class="report-content" style="margin-bottom:8px;"><strong>二审：</strong>${r.review_2_comment}</div>` : ""}
                    ${r.review_3_comment ? `<div class="report-content"><strong>终审：</strong>${r.review_3_comment}</div>` : ""}
                ` : ""}
                <div class="modal-footer">
                    <button class="btn btn-default" onclick="this.closest('.modal-overlay').remove()">关闭</button>
                </div>
            </div>
        `;
    } catch (e) {
        modal.innerHTML = `<div class="modal-content"><div class="alert alert-error">加载失败：${e.message}</div></div>`;
    }
}

async function submitReport(id) {
    if (!confirm("确认提交此报告进行审核？")) return;
    const result = await apiRequest(`/reports/${id}/submit`, { method: "POST", body: "{}" });
    if (result.success) {
        showAlert("报告已提交审核", "success");
        renderReports();
    } else {
        showAlert(result.message || "操作失败", "error");
    }
}

function reviewReport(id) {
    const modal = document.createElement("div");
    modal.className = "modal-overlay";
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <div class="modal-title">📝 审核报告 #${id}</div>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
            </div>
            <div class="form-group">
                <label>审核意见</label>
                <textarea id="reviewComment" rows="4" placeholder="请输入审核意见..."></textarea>
            </div>
            <div class="modal-footer">
                <button class="btn btn-default" onclick="this.closest('.modal-overlay').remove()">取消</button>
                <button class="btn btn-danger" id="rejectBtn">驳回</button>
                <button class="btn btn-success" id="approveBtn">通过</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById("approveBtn").addEventListener("click", async () => {
        const comment = document.getElementById("reviewComment").value;
        const result = await apiRequest(`/reports/${id}/review`, {
            method: "POST",
            body: JSON.stringify({ review_comment: comment })
        });
        if (result.success) {
            showAlert("审核通过！", "success");
            modal.remove();
            renderReports();
        } else {
            showAlert(result.message || "操作失败", "error");
        }
    });

    document.getElementById("rejectBtn").addEventListener("click", async () => {
        const comment = document.getElementById("reviewComment").value || "报告不符合要求";
        const result = await apiRequest(`/reports/${id}/reject`, {
            method: "POST",
            body: JSON.stringify({ review_comment: comment })
        });
        if (result.success) {
            showAlert("报告已驳回", "warning");
            modal.remove();
            renderReports();
        } else {
            showAlert(result.message || "操作失败", "error");
        }
    });
}

async function renderAIDiagnosis() {
    const content = document.getElementById("contentArea");

    content.innerHTML = `
        <div class="page-header">
            <div class="page-title">AI智能诊断中心</div>
        </div>
        <div class="two-column">
            <div class="card">
                <h3 style="margin-bottom:16px;">🔬 选择影像进行分析</h3>
                <div class="form-group">
                    <label>影像ID</label>
                    <input type="number" id="imageIdInput" placeholder="输入影像ID" class="search-input" style="width:100%;">
                </div>
                <div class="form-group">
                    <label>分割模型</label>
                    <select id="segModelId" class="search-input" style="width:100%;">
                        <option value="1">CT影像智能分割模型 v1.0</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>检测模型</label>
                    <select id="detModelId" class="search-input" style="width:100%;">
                        <option value="2">病灶识别检测模型 v1.0</option>
                    </select>
                </div>
                <button class="btn btn-success" id="startAnalysisBtn" style="width:100%;">🧠 开始AI综合诊断</button>
                <div style="margin-top:20px;padding:16px;background:#f6ffed;border-radius:4px;">
                    <h4 style="color:#52c41a;margin-bottom:8px;">💡 功能说明</h4>
                    <p style="font-size:13px;color:#595959;line-height:1.8;">
                        • 支持CT/MRI等多种医学影像格式<br>
                        • AI智能分割：自动识别器官和组织区域<br>
                        • 病灶检测：智能识别肿瘤、结节等异常<br>
                        • 自动生成诊断报告草稿，多级审核流程
                    </p>
                </div>
            </div>
            <div class="card">
                <h3 style="margin-bottom:16px;">📊 AI模型列表</h3>
                <div id="modelList" style="min-height:300px;">
                    <div class="loading"><div class="spinner"></div>加载中...</div>
                </div>
            </div>
        </div>
    `;

    document.getElementById("startAnalysisBtn").addEventListener("click", () => {
        const id = parseInt(document.getElementById("imageIdInput").value);
        if (!id) { showAlert("请输入影像ID", "error"); return; }
        analyzeImage(id);
    });

    try {
        const result = await apiRequest("/fl/models");
        const models = (result.data || {}).items || [];
        document.getElementById("modelList").innerHTML = models.map(m => `
            <div style="padding:16px;background:#fafafa;border-radius:4px;margin-bottom:12px;border-left:4px solid ${m.is_active ? '#52c41a' : '#1890ff'};">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                    <strong>${m.name}</strong>
                    ${getStatusBadge(m.is_active)}
                </div>
                <div style="font-size:13px;color:#8c8c8c;line-height:1.8;">
                    版本：v${m.version} | 类型：${m.model_type} | 架构：${m.architecture || "-"}<br>
                    当前轮次：${m.current_round}/${m.total_rounds} | 准确率：${m.accuracy ? (m.accuracy * 100).toFixed(1) + "%" : "待训练"}
                </div>
            </div>
        `).join("") || '<div class="empty-state">暂无模型数据</div>';
    } catch (e) {
        document.getElementById("modelList").innerHTML = `<div class="alert alert-error">加载失败：${e.message}</div>`;
    }
}

async function renderFederated() {
    const content = document.getElementById("contentArea");
    content.innerHTML = `<div class="loading"><div class="spinner"></div>加载中...</div>`;

    try {
        const [stats, models, active] = await Promise.all([
            apiRequest("/fl/stats"),
            apiRequest("/fl/models"),
            apiRequest("/fl/training/active")
        ]);

        const s = stats.data || {};
        const mList = (models.data || {}).items || [];
        const aList = active.data || [];

        content.innerHTML = `
            <div class="page-header">
                <div class="page-title">联邦学习中心</div>
            </div>
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-value">${s.total_models || 0}</div>
                    <div class="stat-label">模型总数</div>
                </div>
                <div class="stat-card success">
                    <div class="stat-value">${s.active_models || 0}</div>
                    <div class="stat-label">激活模型</div>
                </div>
                <div class="stat-card warning">
                    <div class="stat-value">${s.active_trainings_count || 0}</div>
                    <div class="stat-label">进行中的训练</div>
                </div>
                <div class="stat-card success">
                    <div class="stat-value">${s.total_aggregations || 0}</div>
                    <div class="stat-label">聚合次数</div>
                </div>
            </div>

            ${aList.length > 0 ? `
                <div class="card" style="margin-bottom:24px;">
                    <h3 style="margin-bottom:16px;">🔄 进行中的训练任务</h3>
                    ${aList.map(t => `
                        <div class="training-status">
                            <div class="dot-pulse"></div>
                            <span>训练ID: ${t.training_id?.slice(0, 12)}... | 模型ID: ${t.model_id} | 轮次: ${t.round} | 已接收: ${t.received_clients}/${t.total_clients} 个客户端</span>
                        </div>
                    `).join("")}
                </div>
            ` : ""}

            <div class="card">
                <h3 style="margin-bottom:16px;">🧠 模型管理</h3>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>模型名称</th>
                            <th>类型</th>
                            <th>架构</th>
                            <th>版本</th>
                            <th>轮次进度</th>
                            <th>准确率</th>
                            <th>状态</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${mList.map(m => `
                            <tr>
                                <td>${m.id}</td>
                                <td>${m.name}</td>
                                <td>${m.model_type}</td>
                                <td>${m.architecture || "-"}</td>
                                <td>v${m.version}</td>
                                <td>${m.current_round}/${m.total_rounds}</td>
                                <td>${m.accuracy ? (m.accuracy * 100).toFixed(1) + "%" : "-"}</td>
                                <td>${getStatusBadge(m.is_active)}</td>
                                <td class="actions-cell">
                                    ${["admin", "reviewer"].includes(AppState.user.role) ? `
                                        <button class="btn btn-sm btn-success" onclick="startTraining(${m.id})">开始训练</button>
                                    ` : ""}
                                    <button class="btn btn-sm btn-primary" onclick="viewModelDetail(${m.id})">详情</button>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
    } catch (e) {
        content.innerHTML = `<div class="alert alert-error">加载失败：${e.message}</div>`;
    }
}

async function startTraining(modelId) {
    if (!confirm(`确认开始模型 #${modelId} 的联邦训练？这将启动各参与医院的本地训练任务。`)) return;

    const modal = document.createElement("div");
    modal.className = "modal-overlay";
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <div class="modal-title">🧠 开始联邦训练</div>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
            </div>
            <div style="text-align:center;padding:40px;">
                <div class="spinner" style="margin:0 auto 16px;"></div>
                <p style="color:#1890ff;">正在启动联邦训练任务...</p>
                <p style="color:#8c8c8c;font-size:13px;margin-top:8px;">各医院客户端将开始本地训练</p>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    try {
        const result = await apiRequest("/fl/training/start", {
            method: "POST",
            body: JSON.stringify({ model_id: modelId })
        });

        if (result.success) {
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <div class="modal-title">✅ 训练任务已启动</div>
                        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
                    </div>
                    <div class="alert alert-success">联邦训练任务创建成功！</div>
                    <div class="result-grid">
                        <div class="result-item">
                            <div class="result-label">训练ID</div>
                            <div class="result-value" style="font-size:14px;">${result.data.training_id?.slice(0, 20)}...</div>
                        </div>
                        <div class="result-item">
                            <div class="result-label">参与医院数</div>
                            <div class="result-value">${result.data.num_clients || 0} 家</div>
                        </div>
                        <div class="result-item">
                            <div class="result-label">当前轮次</div>
                            <div class="result-value">第 ${result.data.round || 0} 轮</div>
                        </div>
                    </div>
                    <div style="margin-top:16px;padding:12px;background:#e6f7ff;border-radius:4px;">
                        <p style="font-size:13px;color:#1890ff;">💡 训练将在后台进行，系统将自动完成各客户端的参数聚合</p>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove();renderFederated();">确定</button>
                    </div>
                </div>
            `;
        } else {
            modal.innerHTML = `<div class="modal-content"><div class="alert alert-error">${result.message || "启动失败"}</div></div>`;
        }
    } catch (e) {
        modal.innerHTML = `<div class="modal-content"><div class="alert alert-error">启动失败：${e.message}</div></div>`;
    }
}

async function viewModelDetail(modelId) {
    const modal = document.createElement("div");
    modal.className = "modal-overlay";
    modal.innerHTML = `<div class="loading"><div class="spinner"></div>加载中...</div>`;
    document.body.appendChild(modal);

    try {
        const [model, tasks, aggs] = await Promise.all([
            apiRequest(`/fl/models/${modelId}`),
            apiRequest(`/fl/models/${modelId}/tasks`),
            apiRequest(`/fl/models/${modelId}/aggregations`)
        ]);

        const m = model.data || {};
        const tList = tasks.data || [];
        const aList = aggs.data || [];

        modal.innerHTML = `
            <div class="modal-content" style="max-width:800px;width:95%;max-height:90vh;overflow-y:auto;">
                <div class="modal-header">
                    <div class="modal-title">🧠 模型详情 - ${m.name}</div>
                    <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
                </div>
                <div class="result-grid">
                    <div class="result-item">
                        <div class="result-label">模型类型</div>
                        <div class="result-value">${m.model_type}</div>
                    </div>
                    <div class="result-item">
                        <div class="result-label">网络架构</div>
                        <div class="result-value">${m.architecture || "-"}</div>
                    </div>
                    <div class="result-item">
                        <div class="result-label">版本</div>
                        <div class="result-value">v${m.version}</div>
                    </div>
                    <div class="result-item">
                        <div class="result-label">训练进度</div>
                        <div class="result-value">${m.current_round}/${m.total_rounds} 轮</div>
                    </div>
                </div>
                <h4 style="margin:20px 0 12px;">📝 模型描述</h4>
                <div class="report-content">${m.description || "暂无"}</div>
                <h4 style="margin:20px 0 12px;">📈 聚合记录</h4>
                <table class="data-table">
                    <thead><tr><th>轮次</th><th>客户端数</th><th>全局准确率</th><th>全局损失</th><th>时间</th></tr></thead>
                    <tbody>
                        ${aList.slice(0, 10).map(a => `
                            <tr>
                                <td>${a.round_number}</td>
                                <td>${a.num_clients}</td>
                                <td>${a.global_accuracy ? (a.global_accuracy * 100).toFixed(1) + "%" : "-"}</td>
                                <td>${a.global_loss?.toFixed(4) || "-"}</td>
                                <td>${formatDate(a.created_at)}</td>
                            </tr>
                        `).join("") || '<tr><td colspan="5" style="text-align:center;color:#8c8c8c;">暂无聚合记录</td></tr>'}
                    </tbody>
                </table>
                <h4 style="margin:20px 0 12px;">📋 训练任务</h4>
                <table class="data-table">
                    <thead><tr><th>任务ID</th><th>医院</th><th>轮次</th><th>状态</th><th>样本数</th><th>本地准确率</th></tr></thead>
                    <tbody>
                        ${tList.slice(0, 10).map(t => `
                            <tr>
                                <td style="font-size:12px;">${t.task_id?.slice(0, 12)}...</td>
                                <td>${t.hospital_id}</td>
                                <td>${t.round_number}</td>
                                <td>${getStatusBadge(t.status)}</td>
                                <td>${t.num_samples}</td>
                                <td>${t.local_accuracy ? (t.local_accuracy * 100).toFixed(1) + "%" : "-"}</td>
                            </tr>
                        `).join("") || '<tr><td colspan="6" style="text-align:center;color:#8c8c8c;">暂无训练任务</td></tr>'}
                    </tbody>
                </table>
                <div class="modal-footer">
                    <button class="btn btn-default" onclick="this.closest('.modal-overlay').remove()">关闭</button>
                </div>
            </div>
        `;
    } catch (e) {
        modal.innerHTML = `<div class="modal-content"><div class="alert alert-error">加载失败：${e.message}</div></div>`;
    }
}

async function renderHospitals() {
    const content = document.getElementById("contentArea");
    content.innerHTML = `<div class="loading"><div class="spinner"></div>加载中...</div>`;

    try {
        const result = await apiRequest("/hospitals");
        const data = result.data || { items: [], total: 0 };

        content.innerHTML = `
            <div class="page-header">
                <div class="page-title">医院管理</div>
                ${AppState.user.role === "admin" ? '<button class="btn btn-success" id="addHospitalBtn">➕ 新增医院</button>' : ""}
            </div>
            <div class="card">
                <table class="data-table">
                    <thead>
                        <tr><th>ID</th><th>医院名称</th><th>医院编码</th><th>地址</th><th>联系人</th><th>联系电话</th><th>状态</th><th>操作</th></tr>
                    </thead>
                    <tbody>
                        ${data.items.map(h => `
                            <tr>
                                <td>${h.id}</td>
                                <td>${h.name}</td>
                                <td>${h.code}</td>
                                <td>${h.address || "-"}</td>
                                <td>${h.contact_person || "-"}</td>
                                <td>${h.contact_phone || "-"}</td>
                                <td>${getStatusBadge(h.is_active)}</td>
                                <td class="actions-cell">
                                    <button class="btn btn-sm btn-primary">查看</button>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;

        const addBtn = document.getElementById("addHospitalBtn");
        if (addBtn) {
            addBtn.addEventListener("click", () => {
                showAlert("请通过后端API添加医院", "info");
            });
        }
    } catch (e) {
        content.innerHTML = `<div class="alert alert-error">加载失败：${e.message}</div>`;
    }
}

async function renderUsers() {
    const content = document.getElementById("contentArea");
    content.innerHTML = `<div class="loading"><div class="spinner"></div>加载中...</div>`;

    try {
        const result = await apiRequest("/users");
        const data = result.data || { items: [], total: 0 };

        content.innerHTML = `
            <div class="page-header">
                <div class="page-title">用户管理</div>
                ${AppState.user.role === "admin" ? '<button class="btn btn-success">➕ 新增用户</button>' : ""}
            </div>
            <div class="card">
                <table class="data-table">
                    <thead>
                        <tr><th>ID</th><th>用户名</th><th>姓名</th><th>角色</th><th>所属医院ID</th><th>邮箱</th><th>状态</th></tr>
                    </thead>
                    <tbody>
                        ${data.items.map(u => `
                            <tr>
                                <td>${u.id}</td>
                                <td>${u.username}</td>
                                <td>${u.real_name || "-"}</td>
                                <td><span class="badge badge-info">${getRoleName(u.role)}</span></td>
                                <td>${u.hospital_id || "-"}</td>
                                <td>${u.email || "-"}</td>
                                <td>${getStatusBadge(u.is_active)}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
    } catch (e) {
        content.innerHTML = `<div class="alert alert-error">加载失败：${e.message}</div>`;
    }
}

async function renderAuditLogs() {
    const content = document.getElementById("contentArea");
    content.innerHTML = `<div class="loading"><div class="spinner"></div>加载中...</div>`;

    try {
        const result = await apiRequest("/dashboard/audit-logs");
        const data = result.data || { items: [], total: 0 };

        if (!result.success) {
            content.innerHTML = `<div class="alert alert-error">${result.message || "加载失败"}</div>`;
            return;
        }

        content.innerHTML = `
            <div class="page-header">
                <div class="page-title">审计日志</div>
            </div>
            <div class="card">
                <table class="data-table">
                    <thead>
                        <tr><th>ID</th><th>用户ID</th><th>操作</th><th>目标类型</th><th>目标ID</th><th>操作时间</th></tr>
                    </thead>
                    <tbody>
                        ${data.items.map(l => `
                            <tr>
                                <td>${l.id}</td>
                                <td>${l.user_id || "-"}</td>
                                <td>${l.action || "-"}</td>
                                <td>${l.target_type || "-"}</td>
                                <td>${l.target_id || "-"}</td>
                                <td>${formatDate(l.created_at)}</td>
                            </tr>
                        `).join("") || '<tr><td colspan="6" style="text-align:center;color:#8c8c8c;padding:40px;">暂无日志</td></tr>'}
                    </tbody>
                </table>
            </div>
        `;
    } catch (e) {
        content.innerHTML = `<div class="alert alert-error">加载失败：${e.message}</div>`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (AppState.token && AppState.user) {
        renderApp();
    } else {
        renderLogin();
    }
});
