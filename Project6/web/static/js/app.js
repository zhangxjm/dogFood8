const API_BASE = '/api/v1';
let currentPage = 'dashboard';

document.addEventListener('DOMContentLoaded', () => {
    updateTime();
    setInterval(updateTime, 1000);
    
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            const page = item.dataset.page;
            navigateTo(page);
        });
    });

    navigateTo('dashboard');
});

function updateTime() {
    const now = new Date();
    document.getElementById('time-display').textContent = now.toLocaleString('zh-CN');
}

function navigateTo(page) {
    currentPage = page;
    const titles = {
        dashboard: '总览仪表盘',
        nodes: '边缘节点管理',
        devices: '终端设备管理',
        deployments: '应用部署管理',
        clusters: '跨区域集群管理',
        scheduler: '边缘算力调度',
        alerts: '告警中心',
        cache: '数据缓存管理'
    };
    document.getElementById('breadcrumb').textContent = titles[page] || page;
    
    const pages = {
        dashboard: renderDashboard,
        nodes: renderNodes,
        devices: renderDevices,
        deployments: renderDeployments,
        clusters: renderClusters,
        scheduler: renderScheduler,
        alerts: renderAlerts,
        cache: renderCache
    };
    
    if (pages[page]) {
        pages[page]();
    }
}

async function apiGet(url) {
    const res = await fetch(API_BASE + url);
    return res.json();
}

async function apiPost(url, data) {
    const res = await fetch(API_BASE + url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return res.json();
}

async function apiPut(url, data) {
    const res = await fetch(API_BASE + url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return res.json();
}

async function apiDelete(url) {
    const res = await fetch(API_BASE + url, { method: 'DELETE' });
    return res.json();
}

function showToast(msg, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.className = `toast ${type}`;
    setTimeout(() => toast.classList.add('hidden'), 3000);
}

function openModal(title, body, footer) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = body;
    document.getElementById('modal-footer').innerHTML = footer || '';
    document.getElementById('modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('modal').classList.add('hidden');
}

function statusBadge(status) {
    const map = {
        online: '<span class="badge badge-online">在线</span>',
        offline: '<span class="badge badge-offline">离线</span>',
        warning: '<span class="badge badge-warning">告警</span>',
        pending: '<span class="badge badge-pending">待处理</span>',
        running: '<span class="badge badge-running">运行中</span>',
        deploying: '<span class="badge badge-deploying">部署中</span>',
        scheduled: '<span class="badge badge-pending">已调度</span>',
        failed: '<span class="badge badge-offline">失败</span>',
        active: '<span class="badge badge-online">活跃</span>'
    };
    return map[status] || status;
}

function alertLevelBadge(level) {
    const map = {
        critical: '<span class="badge badge-critical">严重</span>',
        warning: '<span class="badge badge-warning">警告</span>',
        info: '<span class="badge badge-info">信息</span>'
    };
    return map[level] || level;
}

function formatTime(t) {
    if (!t) return '-';
    const d = new Date(t);
    return d.toLocaleString('zh-CN');
}

async function renderDashboard() {
    const data = await apiGet('/dashboard');
    const d = data.data || {};
    
    let html = `
        <div class="stats-grid">
            <div class="stat-card blue">
                <div class="label">边缘节点总数</div>
                <div class="value">${d.totalNodes || 0}</div>
                <div class="sub">在线: ${d.onlineNodes || 0}</div>
            </div>
            <div class="stat-card green">
                <div class="label">终端设备总数</div>
                <div class="value">${d.totalDevices || 0}</div>
                <div class="sub">在线: ${d.onlineDevices || 0}</div>
            </div>
            <div class="stat-card purple">
                <div class="label">集群数量</div>
                <div class="value">${d.totalClusters || 0}</div>
            </div>
            <div class="stat-card orange">
                <div class="label">活跃告警</div>
                <div class="value">${d.activeAlerts || 0}</div>
            </div>
            <div class="stat-card green">
                <div class="label">应用部署数</div>
                <div class="value">${d.deployments || 0}</div>
            </div>
            <div class="stat-card red">
                <div class="label">待同步数据</div>
                <div class="value">${d.pendingData || 0}</div>
            </div>
        </div>
        
        <div class="panel">
            <div class="panel-header">
                <h3>区域分布概览</h3>
            </div>
            <div class="panel-body">
                <div class="region-grid">
    `;
    
    (d.regionStats || []).forEach(r => {
        html += `
            <div class="region-card">
                <h4>${r.region}</h4>
                <div class="region-stat"><span>节点数</span><span>${r.nodeCount}</span></div>
                <div class="region-stat"><span>设备数</span><span>${r.deviceCount}</span></div>
                <div class="region-stat"><span>CPU平均</span><span>${r.avgCpuUsage?.toFixed(1) || 0}%</span></div>
                <div class="progress-bar"><div class="progress-fill" style="width:${r.avgCpuUsage || 0}%"></div></div>
                <div class="region-stat" style="margin-top:8px"><span>内存平均</span><span>${r.avgMemoryUsage?.toFixed(1) || 0}%</span></div>
                <div class="progress-bar"><div class="progress-fill" style="width:${r.avgMemoryUsage || 0}%"></div></div>
            </div>
        `;
    });
    
    html += `
                </div>
            </div>
        </div>
        
        <div class="panel">
            <div class="panel-header">
                <h3>最近告警</h3>
                <button class="btn btn-sm btn-secondary" onclick="navigateTo('alerts')">查看全部</button>
            </div>
            <div class="panel-body">
    `;
    
    if (!d.recentAlerts || d.recentAlerts.length === 0) {
        html += '<div class="empty-state"><div class="icon">✅</div>暂无告警记录</div>';
    } else {
        (d.recentAlerts || []).forEach(a => {
            html += `
                <div class="alert-item ${a.level}">
                    <div class="alert-info">
                        <div class="alert-source">${alertLevelBadge(a.level)} ${a.source}</div>
                        <div class="alert-msg">${a.message}</div>
                    </div>
                    <div class="alert-time">${formatTime(a.createdAt)}</div>
                </div>
            `;
        });
    }
    
    html += '</div></div>';
    document.getElementById('content-area').innerHTML = html;
    
    setTimeout(renderDashboard, 10000);
}

async function renderNodes() {
    const data = await apiGet('/nodes');
    const nodes = data.data || [];
    
    let html = `
        <div class="filter-bar">
            <select id="filter-status" onchange="filterNodes()">
                <option value="">全部状态</option>
                <option value="online">在线</option>
                <option value="offline">离线</option>
                <option value="warning">告警</option>
            </select>
            <input type="text" id="filter-region" placeholder="按区域筛选..." oninput="filterNodes()">
            <button class="btn btn-primary" onclick="showNodeModal()">+ 新增节点</button>
        </div>
        <div class="panel">
            <table>
                <thead>
                    <tr>
                        <th>节点名称</th>
                        <th>区域</th>
                        <th>IP地址</th>
                        <th>状态</th>
                        <th>CPU使用率</th>
                        <th>内存使用率</th>
                        <th>最后心跳</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody id="nodes-tbody">
    `;
    
    nodes.forEach(n => {
        html += `
            <tr>
                <td><strong>${n.name}</strong></td>
                <td>${n.region}</td>
                <td>${n.ipAddress || '-'}</td>
                <td>${statusBadge(n.status)}</td>
                <td>${n.cpuUsage?.toFixed(1) || 0}%</td>
                <td>${n.memoryUsage?.toFixed(1) || 0}%</td>
                <td>${formatTime(n.lastHeartbeat)}</td>
                <td class="actions-col">
                    <button class="btn btn-sm btn-primary" onclick="deployToNode('${n.id}', '${n.name}')">部署</button>
                    <button class="btn btn-sm btn-secondary" onclick="showNodeModal('${n.id}')">编辑</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteNode('${n.id}')">删除</button>
                </td>
            </tr>
        `;
    });
    
    if (nodes.length === 0) {
        html += '<tr><td colspan="8"><div class="empty-state">暂无节点数据</div></td></tr>';
    }
    
    html += '</tbody></table></div>';
    document.getElementById('content-area').innerHTML = html;
}

function filterNodes() {
    const status = document.getElementById('filter-status').value;
    const region = document.getElementById('filter-region').value;
    let url = '/nodes?';
    if (status) url += `status=${status}&`;
    if (region) url += `region=${encodeURIComponent(region)}`;
    apiGet(url).then(data => {
        const nodes = data.data || [];
        let html = '';
        nodes.forEach(n => {
            html += `
                <tr>
                    <td><strong>${n.name}</strong></td>
                    <td>${n.region}</td>
                    <td>${n.ipAddress || '-'}</td>
                    <td>${statusBadge(n.status)}</td>
                    <td>${n.cpuUsage?.toFixed(1) || 0}%</td>
                    <td>${n.memoryUsage?.toFixed(1) || 0}%</td>
                    <td>${formatTime(n.lastHeartbeat)}</td>
                    <td class="actions-col">
                        <button class="btn btn-sm btn-primary" onclick="deployToNode('${n.id}', '${n.name}')">部署</button>
                        <button class="btn btn-sm btn-secondary" onclick="showNodeModal('${n.id}')">编辑</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteNode('${n.id}')">删除</button>
                    </td>
                </tr>
            `;
        });
        if (nodes.length === 0) html = '<tr><td colspan="8"><div class="empty-state">暂无节点数据</div></td></tr>';
        document.getElementById('nodes-tbody').innerHTML = html;
    });
}

function showNodeModal(id) {
    let title = '新增边缘节点';
    let name = '', region = '', ip = '', cpu = 8, mem = 16384, disk = 500, status = 'offline';
    
    if (id) {
        title = '编辑边缘节点';
        apiGet('/nodes/' + id).then(data => {
            const n = data.data;
            if (n) {
                name = n.name; region = n.region; ip = n.ipAddress || '';
                cpu = n.cpuCores || 8; mem = n.memoryMB || 16384; disk = n.diskGB || 500;
                status = n.status;
                renderNodeForm(id, name, region, ip, cpu, mem, disk, status);
            }
        });
    } else {
        renderNodeForm(null, name, region, ip, cpu, mem, disk, status);
    }
    
    function renderNodeForm(id, name, region, ip, cpu, mem, disk, status) {
        const body = `
            <div class="form-group">
                <label>节点名称 *</label>
                <input type="text" id="node-name" value="${name}" placeholder="请输入节点名称">
            </div>
            <div class="form-group">
                <label>所属区域 *</label>
                <input type="text" id="node-region" value="${region}" placeholder="例如：华北-北京">
            </div>
            <div class="form-group">
                <label>IP地址</label>
                <input type="text" id="node-ip" value="${ip}" placeholder="192.168.1.10">
            </div>
            <div class="two-col">
                <div class="form-group">
                    <label>CPU核心数</label>
                    <input type="number" id="node-cpu" value="${cpu}">
                </div>
                <div class="form-group">
                    <label>内存(MB)</label>
                    <input type="number" id="node-mem" value="${mem}">
                </div>
            </div>
            <div class="two-col">
                <div class="form-group">
                    <label>磁盘(GB)</label>
                    <input type="number" id="node-disk" value="${disk}">
                </div>
                <div class="form-group">
                    <label>状态</label>
                    <select id="node-status">
                        <option value="online" ${status==='online'?'selected':''}>在线</option>
                        <option value="offline" ${status==='offline'?'selected':''}>离线</option>
                        <option value="warning" ${status==='warning'?'selected':''}>告警</option>
                    </select>
                </div>
            </div>
        `;
        const footer = `
            <button class="btn btn-secondary" onclick="closeModal()">取消</button>
            <button class="btn btn-primary" onclick="saveNode('${id || ''}')">保存</button>
        `;
        openModal(title, body, footer);
    }
}

async function saveNode(id) {
    const data = {
        name: document.getElementById('node-name').value,
        region: document.getElementById('node-region').value,
        ipAddress: document.getElementById('node-ip').value,
        cpuCores: parseInt(document.getElementById('node-cpu').value),
        memoryMB: parseInt(document.getElementById('node-mem').value),
        diskGB: parseInt(document.getElementById('node-disk').value),
        status: document.getElementById('node-status').value
    };
    
    let res;
    if (id) {
        res = await apiPut('/nodes/' + id, data);
    } else {
        res = await apiPost('/nodes', data);
    }
    
    if (res.code === 0) {
        showToast('保存成功', 'success');
        closeModal();
        renderNodes();
    } else {
        showToast(res.message || '保存失败', 'error');
    }
}

async function deleteNode(id) {
    if (!confirm('确定要删除该节点吗？')) return;
    const res = await apiDelete('/nodes/' + id);
    if (res.code === 0) {
        showToast('删除成功', 'success');
        renderNodes();
    } else {
        showToast(res.message || '删除失败', 'error');
    }
}

function deployToNode(id, name) {
    const body = `
        <div class="form-group">
            <label>部署名称 *</label>
            <input type="text" id="dep-name" placeholder="请输入部署名称">
        </div>
        <div class="form-group">
            <label>目标节点</label>
            <input type="text" value="${name}" disabled>
        </div>
        <div class="form-group">
            <label>镜像地址 *</label>
            <input type="text" id="dep-image" value="edge-gateway-worker:latest" placeholder="例如：nginx:latest">
        </div>
        <div class="form-group">
            <label>副本数</label>
            <input type="number" id="dep-replicas" value="1" min="1">
        </div>
    `;
    const footer = `
        <button class="btn btn-secondary" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="doDeploy('${id}')">开始部署</button>
    `;
    openModal(`部署应用到 ${name}`, body, footer);
}

async function doDeploy(nodeId) {
    const data = {
        name: document.getElementById('dep-name').value,
        image: document.getElementById('dep-image').value,
        replicas: parseInt(document.getElementById('dep-replicas').value)
    };
    
    const res = await apiPost('/nodes/' + nodeId + '/deploy', data);
    if (res.code === 0) {
        showToast('部署已启动', 'success');
        closeModal();
    } else {
        showToast(res.message || '部署失败', 'error');
    }
}

async function renderDevices() {
    const data = await apiGet('/devices');
    const devices = data.data || [];
    
    let html = `
        <div class="filter-bar">
            <select id="dev-status" onchange="filterDevices()">
                <option value="">全部状态</option>
                <option value="online">在线</option>
                <option value="offline">离线</option>
            </select>
            <select id="dev-type" onchange="filterDevices()">
                <option value="">全部类型</option>
                <option value="温度传感器">温度传感器</option>
                <option value="压力传感器">压力传感器</option>
                <option value="振动传感器">振动传感器</option>
                <option value="智能电表">智能电表</option>
                <option value="工业摄像头">工业摄像头</option>
                <option value="PLC控制器">PLC控制器</option>
            </select>
            <button class="btn btn-primary" onclick="showDeviceModal()">+ 新增设备</button>
        </div>
        <div class="panel">
            <table>
                <thead>
                    <tr>
                        <th>设备名称</th>
                        <th>设备类型</th>
                        <th>协议</th>
                        <th>所属节点</th>
                        <th>状态</th>
                        <th>最后在线</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody id="devices-tbody">
    `;
    
    devices.forEach(d => {
        html += `
            <tr>
                <td><strong>${d.name}</strong></td>
                <td>${d.deviceType}</td>
                <td>${d.protocol?.toUpperCase()}</td>
                <td>${d.nodeId || '-'}</td>
                <td>${statusBadge(d.status)}</td>
                <td>${formatTime(d.lastSeen)}</td>
                <td class="actions-col">
                    <button class="btn btn-sm btn-secondary" onclick="showDeviceModal('${d.id}')">编辑</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteDevice('${d.id}')">删除</button>
                </td>
            </tr>
        `;
    });
    
    if (devices.length === 0) {
        html += '<tr><td colspan="7"><div class="empty-state">暂无设备数据</div></td></tr>';
    }
    
    html += '</tbody></table></div>';
    document.getElementById('content-area').innerHTML = html;
}

function filterDevices() {
    const status = document.getElementById('dev-status').value;
    const type = document.getElementById('dev-type').value;
    let url = '/devices?';
    if (status) url += `status=${status}&`;
    if (type) url += `type=${encodeURIComponent(type)}`;
    apiGet(url).then(data => {
        const devices = data.data || [];
        let html = '';
        devices.forEach(d => {
            html += `
                <tr>
                    <td><strong>${d.name}</strong></td>
                    <td>${d.deviceType}</td>
                    <td>${d.protocol?.toUpperCase()}</td>
                    <td>${d.nodeId || '-'}</td>
                    <td>${statusBadge(d.status)}</td>
                    <td>${formatTime(d.lastSeen)}</td>
                    <td class="actions-col">
                        <button class="btn btn-sm btn-secondary" onclick="showDeviceModal('${d.id}')">编辑</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteDevice('${d.id}')">删除</button>
                    </td>
                </tr>
            `;
        });
        if (devices.length === 0) html = '<tr><td colspan="7"><div class="empty-state">暂无设备数据</div></td></tr>';
        document.getElementById('devices-tbody').innerHTML = html;
    });
}

function showDeviceModal(id) {
    let title = '新增终端设备';
    let name = '', deviceType = '温度传感器', nodeId = '', protocol = 'mqtt', status = 'offline';
    
    if (id) {
        title = '编辑终端设备';
        apiGet('/devices/' + id).then(data => {
            const d = data.data;
            if (d) {
                name = d.name; deviceType = d.deviceType; nodeId = d.nodeId || '';
                protocol = d.protocol; status = d.status;
                renderDeviceForm(id, name, deviceType, nodeId, protocol, status);
            }
        });
    } else {
        renderDeviceForm(null, name, deviceType, nodeId, protocol, status);
    }
    
    function renderDeviceForm(id, name, deviceType, nodeId, protocol, status) {
        const body = `
            <div class="form-group">
                <label>设备名称 *</label>
                <input type="text" id="dev-name" value="${name}" placeholder="请输入设备名称">
            </div>
            <div class="two-col">
                <div class="form-group">
                    <label>设备类型</label>
                    <select id="dev-type-input">
                        ${['温度传感器','压力传感器','振动传感器','智能电表','工业摄像头','PLC控制器','RFID读写器','燃气检测器'].map(t => 
                            `<option value="${t}" ${t===deviceType?'selected':''}>${t}</option>`
                        ).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>通信协议</label>
                    <select id="dev-protocol">
                        ${['mqtt','modbus','opcua','http','coap'].map(p => 
                            `<option value="${p}" ${p===protocol?'selected':''}>${p.toUpperCase()}</option>`
                        ).join('')}
                    </select>
                </div>
            </div>
            <div class="two-col">
                <div class="form-group">
                    <label>所属节点ID</label>
                    <input type="text" id="dev-node" value="${nodeId}" placeholder="可选">
                </div>
                <div class="form-group">
                    <label>状态</label>
                    <select id="dev-status-input">
                        <option value="online" ${status==='online'?'selected':''}>在线</option>
                        <option value="offline" ${status==='offline'?'selected':''}>离线</option>
                    </select>
                </div>
            </div>
        `;
        const footer = `
            <button class="btn btn-secondary" onclick="closeModal()">取消</button>
            <button class="btn btn-primary" onclick="saveDevice('${id || ''}')">保存</button>
        `;
        openModal(title, body, footer);
    }
}

async function saveDevice(id) {
    const data = {
        name: document.getElementById('dev-name').value,
        deviceType: document.getElementById('dev-type-input').value,
        nodeId: document.getElementById('dev-node').value,
        protocol: document.getElementById('dev-protocol').value,
        status: document.getElementById('dev-status-input').value
    };
    
    let res;
    if (id) {
        res = await apiPut('/devices/' + id, data);
    } else {
        res = await apiPost('/devices', data);
    }
    
    if (res.code === 0) {
        showToast('保存成功', 'success');
        closeModal();
        renderDevices();
    } else {
        showToast(res.message || '保存失败', 'error');
    }
}

async function deleteDevice(id) {
    if (!confirm('确定要删除该设备吗？')) return;
    const res = await apiDelete('/devices/' + id);
    if (res.code === 0) {
        showToast('删除成功', 'success');
        renderDevices();
    } else {
        showToast(res.message || '删除失败', 'error');
    }
}

async function renderDeployments() {
    const data = await apiGet('/deployments');
    const deps = data.data || [];
    
    let html = `
        <div class="filter-bar">
            <select onchange="renderDeploymentsWithFilter(this.value)">
                <option value="">全部状态</option>
                <option value="running">运行中</option>
                <option value="deploying">部署中</option>
                <option value="pending">待处理</option>
                <option value="failed">失败</option>
            </select>
            <button class="btn btn-primary" onclick="showDeploymentModal()">+ 新建部署</button>
        </div>
        <div class="panel">
            <table>
                <thead>
                    <tr>
                        <th>部署名称</th>
                        <th>目标节点</th>
                        <th>镜像</th>
                        <th>副本数</th>
                        <th>状态</th>
                        <th>创建时间</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    deps.forEach(d => {
        html += `
            <tr>
                <td><strong>${d.name}</strong></td>
                <td>${d.nodeId}</td>
                <td><code>${d.image}</code></td>
                <td>${d.replicas}</td>
                <td>${statusBadge(d.status)}</td>
                <td>${formatTime(d.createdAt)}</td>
                <td class="actions-col">
                    <button class="btn btn-sm btn-danger" onclick="deleteDeployment('${d.id}')">删除</button>
                </td>
            </tr>
        `;
    });
    
    if (deps.length === 0) {
        html += '<tr><td colspan="7"><div class="empty-state">暂无部署记录</div></td></tr>';
    }
    
    html += '</tbody></table></div>';
    document.getElementById('content-area').innerHTML = html;
}

function renderDeploymentsWithFilter(status) {
    let url = '/deployments';
    if (status) url += `?status=${status}`;
    apiGet(url).then(data => {
        const deps = data.data || [];
        let html = '';
        deps.forEach(d => {
            html += `
                <tr>
                    <td><strong>${d.name}</strong></td>
                    <td>${d.nodeId}</td>
                    <td><code>${d.image}</code></td>
                    <td>${d.replicas}</td>
                    <td>${statusBadge(d.status)}</td>
                    <td>${formatTime(d.createdAt)}</td>
                    <td class="actions-col">
                        <button class="btn btn-sm btn-danger" onclick="deleteDeployment('${d.id}')">删除</button>
                    </td>
                </tr>
            `;
        });
        if (deps.length === 0) html = '<tr><td colspan="7"><div class="empty-state">暂无部署记录</div></td></tr>';
        document.querySelector('#content-area tbody').innerHTML = html;
    });
}

function showDeploymentModal() {
    const body = `
        <div class="form-group">
            <label>部署名称 *</label>
            <input type="text" id="newdep-name" placeholder="请输入部署名称">
        </div>
        <div class="form-group">
            <label>目标节点ID *</label>
            <input type="text" id="newdep-node" placeholder="请输入节点ID">
        </div>
        <div class="form-group">
            <label>镜像地址 *</label>
            <input type="text" id="newdep-image" value="edge-gateway-worker:latest">
        </div>
        <div class="form-group">
            <label>副本数</label>
            <input type="number" id="newdep-replicas" value="1" min="1">
        </div>
    `;
    const footer = `
        <button class="btn btn-secondary" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="createDeployment()">创建部署</button>
    `;
    openModal('新建应用部署', body, footer);
}

async function createDeployment() {
    const data = {
        name: document.getElementById('newdep-name').value,
        nodeId: document.getElementById('newdep-node').value,
        image: document.getElementById('newdep-image').value,
        replicas: parseInt(document.getElementById('newdep-replicas').value)
    };
    
    const res = await apiPost('/deployments', data);
    if (res.code === 0) {
        showToast('部署创建成功', 'success');
        closeModal();
        renderDeployments();
    } else {
        showToast(res.message || '创建失败', 'error');
    }
}

async function deleteDeployment(id) {
    if (!confirm('确定要删除该部署吗？')) return;
    const res = await apiDelete('/deployments/' + id);
    if (res.code === 0) {
        showToast('删除成功', 'success');
        renderDeployments();
    } else {
        showToast(res.message || '删除失败', 'error');
    }
}

async function renderClusters() {
    const data = await apiGet('/clusters');
    const clusters = data.data || [];
    
    let html = `
        <div class="filter-bar">
            <button class="btn btn-primary" onclick="showClusterModal()">+ 新增集群</button>
        </div>
        <div class="panel">
            <table>
                <thead>
                    <tr>
                        <th>集群名称</th>
                        <th>区域</th>
                        <th>描述</th>
                        <th>状态</th>
                        <th>创建时间</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    clusters.forEach(c => {
        html += `
            <tr>
                <td><strong>${c.name}</strong></td>
                <td>${c.region}</td>
                <td>${c.description || '-'}</td>
                <td>${statusBadge(c.status)}</td>
                <td>${formatTime(c.createdAt)}</td>
                <td class="actions-col">
                    <button class="btn btn-sm btn-secondary" onclick="showClusterModal('${c.id}')">编辑</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteCluster('${c.id}')">删除</button>
                </td>
            </tr>
        `;
    });
    
    if (clusters.length === 0) {
        html += '<tr><td colspan="6"><div class="empty-state">暂无集群数据</div></td></tr>';
    }
    
    html += '</tbody></table></div>';
    document.getElementById('content-area').innerHTML = html;
}

function showClusterModal(id) {
    let title = '新增集群';
    let name = '', region = '', desc = '', status = 'active';
    
    if (id) {
        title = '编辑集群';
        apiGet('/clusters/' + id).then(data => {
            const c = data.data;
            if (c) {
                name = c.name; region = c.region; desc = c.description || ''; status = c.status;
                renderClusterForm(id, name, region, desc, status);
            }
        });
    } else {
        renderClusterForm(null, name, region, desc, status);
    }
    
    function renderClusterForm(id, name, region, desc, status) {
        const body = `
            <div class="form-group">
                <label>集群名称 *</label>
                <input type="text" id="clu-name" value="${name}" placeholder="请输入集群名称">
            </div>
            <div class="form-group">
                <label>所属区域 *</label>
                <input type="text" id="clu-region" value="${region}" placeholder="例如：华北-北京">
            </div>
            <div class="form-group">
                <label>描述</label>
                <textarea id="clu-desc" rows="3">${desc}</textarea>
            </div>
            <div class="form-group">
                <label>状态</label>
                <select id="clu-status">
                    <option value="active" ${status==='active'?'selected':''}>活跃</option>
                    <option value="inactive" ${status==='inactive'?'selected':''}>停用</option>
                </select>
            </div>
        `;
        const footer = `
            <button class="btn btn-secondary" onclick="closeModal()">取消</button>
            <button class="btn btn-primary" onclick="saveCluster('${id || ''}')">保存</button>
        `;
        openModal(title, body, footer);
    }
}

async function saveCluster(id) {
    const data = {
        name: document.getElementById('clu-name').value,
        region: document.getElementById('clu-region').value,
        description: document.getElementById('clu-desc').value,
        status: document.getElementById('clu-status').value
    };
    
    let res;
    if (id) {
        res = await apiPut('/clusters/' + id, data);
    } else {
        res = await apiPost('/clusters', data);
    }
    
    if (res.code === 0) {
        showToast('保存成功', 'success');
        closeModal();
        renderClusters();
    } else {
        showToast(res.message || '保存失败', 'error');
    }
}

async function deleteCluster(id) {
    if (!confirm('确定要删除该集群吗？')) return;
    const res = await apiDelete('/clusters/' + id);
    if (res.code === 0) {
        showToast('删除成功', 'success');
        renderClusters();
    } else {
        showToast(res.message || '删除失败', 'error');
    }
}

async function renderScheduler() {
    const nodesData = await apiGet('/nodes');
    const nodes = (nodesData.data || []).filter(n => n.status === 'online');
    
    let html = `
        <div class="two-col">
            <div class="panel">
                <div class="panel-header"><h3>智能算力调度</h3></div>
                <div class="panel-body">
                    <div class="form-group">
                        <label>任务名称</label>
                        <input type="text" id="sch-name" placeholder="例如：图像识别推理任务">
                    </div>
                    <div class="form-group">
                        <label>任务类型</label>
                        <select id="sch-type">
                            <option value="compute">计算任务</option>
                            <option value="data">数据处理</option>
                            <option value="ai">AI推理</option>
                            <option value="gateway">网关服务</option>
                        </select>
                    </div>
                    <div class="two-col">
                        <div class="form-group">
                            <label>目标区域（可选）</label>
                            <select id="sch-region">
                                <option value="">自动选择最优区域</option>
                                <option value="华北-北京">华北-北京</option>
                                <option value="华东-上海">华东-上海</option>
                                <option value="华南-深圳">华南-深圳</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>镜像地址</label>
                            <input type="text" id="sch-image" value="edge-gateway-worker:latest">
                        </div>
                    </div>
                    <div class="two-col">
                        <div class="form-group">
                            <label>需求CPU（核）</label>
                            <input type="number" id="sch-cpu" value="2" min="1">
                        </div>
                        <div class="form-group">
                            <label>需求内存（MB）</label>
                            <input type="number" id="sch-mem" value="2048" min="128">
                        </div>
                    </div>
                    <button class="btn btn-primary" style="width:100%" onclick="doSchedule()">🚀 执行智能调度</button>
                </div>
            </div>
            <div class="panel">
                <div class="panel-header"><h3>可用边缘节点资源</h3></div>
                <div class="panel-body">
    `;
    
    if (nodes.length === 0) {
        html += '<div class="empty-state"><div class="icon">🔌</div>暂无可用在线节点</div>';
    } else {
        nodes.forEach(n => {
            html += `
                <div style="padding:12px;border:1px solid #e5e7eb;border-radius:8px;margin-bottom:10px">
                    <div style="display:flex;justify-content:space-between;margin-bottom:8px">
                        <strong>${n.name}</strong>
                        ${statusBadge(n.status)}
                    </div>
                    <div style="font-size:12px;color:#6b7280">${n.region} | ${n.ipAddress || ''}</div>
                    <div style="margin-top:8px">
                        <div style="font-size:12px;margin-bottom:4px">CPU: ${n.cpuUsage?.toFixed(1) || 0}% (${n.cpuCores}核)</div>
                        <div class="progress-bar" style="background:#f3f4f6">
                            <div class="progress-fill" style="background:${n.cpuUsage>80?'#ef4444':n.cpuUsage>60?'#f59e0b':'#10b981'};width:${n.cpuUsage || 0}%"></div>
                        </div>
                        <div style="font-size:12px;margin:8px 0 4px">内存: ${n.memoryUsage?.toFixed(1) || 0}% (${(n.memoryMB/1024).toFixed(1)}GB)</div>
                        <div class="progress-bar" style="background:#f3f4f6">
                            <div class="progress-fill" style="background:${n.memoryUsage>80?'#ef4444':n.memoryUsage>60?'#f59e0b':'#10b981'};width:${n.memoryUsage || 0}%"></div>
                        </div>
                    </div>
                </div>
            `;
        });
    }
    
    html += '</div></div></div>';
    
    html += `
        <div class="panel" id="sch-result" style="display:none">
            <div class="panel-header"><h3>调度结果</h3></div>
            <div class="panel-body" id="sch-result-body"></div>
        </div>
    `;
    
    document.getElementById('content-area').innerHTML = html;
}

async function doSchedule() {
    const data = {
        taskType: document.getElementById('sch-type').value,
        taskName: document.getElementById('sch-name').value,
        region: document.getElementById('sch-region').value,
        resourceCPU: parseInt(document.getElementById('sch-cpu').value),
        resourceMem: parseInt(document.getElementById('sch-mem').value),
        image: document.getElementById('sch-image').value
    };
    
    const res = await apiPost('/scheduler/schedule', data);
    const resultPanel = document.getElementById('sch-result');
    const resultBody = document.getElementById('sch-result-body');
    resultPanel.style.display = 'block';
    
    if (res.code === 0) {
        const d = res.data;
        resultBody.innerHTML = `
            <div style="background:#d1fae5;padding:20px;border-radius:8px">
                <h4 style="color:#065f46;margin-bottom:10px">✅ 调度成功</h4>
                <p><strong>任务ID：</strong>${d.taskId}</p>
                <p><strong>任务名称：</strong>${d.taskName}</p>
                <p><strong>目标节点：</strong>${d.targetNode} (${d.targetNodeId})</p>
                <p><strong>区域：</strong>${d.region}</p>
                <p><strong>综合评分：</strong>${d.score?.toFixed(2)}</p>
                <p><strong>镜像：</strong><code>${d.image}</code></p>
            </div>
        `;
        showToast('调度成功', 'success');
    } else {
        resultBody.innerHTML = `
            <div style="background:#fee2e2;padding:20px;border-radius:8px">
                <h4 style="color:#991b1b;margin-bottom:10px">❌ 调度失败</h4>
                <p>${res.message}</p>
            </div>
        `;
        showToast(res.message || '调度失败', 'error');
    }
}

async function renderAlerts() {
    const data = await apiGet('/alerts?resolved=0');
    const alerts = data.data || [];
    
    let html = `
        <div class="filter-bar">
            <select onchange="renderAlertsWithFilter(this.value)">
                <option value="">全部告警</option>
                <option value="0">未解决</option>
                <option value="1">已解决</option>
            </select>
            <select onchange="renderAlertsWithLevel(this.value)">
                <option value="">全部级别</option>
                <option value="critical">严重</option>
                <option value="warning">警告</option>
                <option value="info">信息</option>
            </select>
        </div>
        <div class="panel">
            <div class="panel-body">
    `;
    
    if (alerts.length === 0) {
        html += '<div class="empty-state"><div class="icon">✅</div>暂无未解决告警，系统运行正常</div>';
    } else {
        alerts.forEach(a => {
            html += `
                <div class="alert-item ${a.level}">
                    <div class="alert-info">
                        <div class="alert-source">${alertLevelBadge(a.level)} <strong>${a.source}</strong></div>
                        <div class="alert-msg">${a.message}</div>
                    </div>
                    <div class="alert-time">${formatTime(a.createdAt)}</div>
                    <div style="margin-left:15px" class="actions-col">
                        ${!a.resolved ? `<button class="btn btn-sm btn-success" onclick="resolveAlert('${a.id}')">标记已解决</button>` : ''}
                        <button class="btn btn-sm btn-danger" onclick="deleteAlert('${a.id}')">删除</button>
                    </div>
                </div>
            `;
        });
    }
    
    html += '</div></div>';
    document.getElementById('content-area').innerHTML = html;
}

function renderAlertsWithFilter(resolved) {
    let url = '/alerts';
    if (resolved !== '') url += `?resolved=${resolved}`;
    apiGet(url).then(data => {
        const alerts = data.data || [];
        let html = '';
        if (alerts.length === 0) {
            html = '<div class="empty-state"><div class="icon">✅</div>暂无告警记录</div>';
        } else {
            alerts.forEach(a => {
                html += `
                    <div class="alert-item ${a.level}">
                        <div class="alert-info">
                            <div class="alert-source">${alertLevelBadge(a.level)} <strong>${a.source}</strong></div>
                            <div class="alert-msg">${a.message}</div>
                        </div>
                        <div class="alert-time">${formatTime(a.createdAt)}</div>
                        <div style="margin-left:15px" class="actions-col">
                            ${!a.resolved ? `<button class="btn btn-sm btn-success" onclick="resolveAlert('${a.id}')">标记已解决</button>` : ''}
                            <button class="btn btn-sm btn-danger" onclick="deleteAlert('${a.id}')">删除</button>
                        </div>
                    </div>
                `;
            });
        }
        document.querySelector('#content-area .panel-body').innerHTML = html;
    });
}

function renderAlertsWithLevel(level) {
    let url = '/alerts';
    if (level) url += `?level=${level}`;
    apiGet(url).then(data => {
        const alerts = data.data || [];
        let html = '';
        if (alerts.length === 0) {
            html = '<div class="empty-state"><div class="icon">✅</div>暂无告警记录</div>';
        } else {
            alerts.forEach(a => {
                html += `
                    <div class="alert-item ${a.level}">
                        <div class="alert-info">
                            <div class="alert-source">${alertLevelBadge(a.level)} <strong>${a.source}</strong></div>
                            <div class="alert-msg">${a.message}</div>
                        </div>
                        <div class="alert-time">${formatTime(a.createdAt)}</div>
                        <div style="margin-left:15px" class="actions-col">
                            ${!a.resolved ? `<button class="btn btn-sm btn-success" onclick="resolveAlert('${a.id}')">标记已解决</button>` : ''}
                            <button class="btn btn-sm btn-danger" onclick="deleteAlert('${a.id}')">删除</button>
                        </div>
                    </div>
                `;
            });
        }
        document.querySelector('#content-area .panel-body').innerHTML = html;
    });
}

async function resolveAlert(id) {
    const res = await apiPost('/alerts/' + id + '/resolve', {});
    if (res.code === 0) {
        showToast('告警已解决', 'success');
        renderAlerts();
    } else {
        showToast(res.message || '操作失败', 'error');
    }
}

async function deleteAlert(id) {
    if (!confirm('确定要删除该告警吗？')) return;
    const res = await apiDelete('/alerts/' + id);
    if (res.code === 0) {
        showToast('删除成功', 'success');
        renderAlerts();
    } else {
        showToast(res.message || '删除失败', 'error');
    }
}

async function renderCache() {
    const data = await apiGet('/cache');
    const caches = data.data || [];
    
    let html = `
        <div class="filter-bar">
            <select onchange="renderCacheWithFilter(this.value)">
                <option value="">全部数据</option>
                <option value="0">待同步</option>
                <option value="1">已同步</option>
            </select>
            <button class="btn btn-success" onclick="syncAllCache()">📤 一键同步</button>
            <button class="btn btn-primary" onclick="showUploadModal()">+ 上传数据</button>
        </div>
        <div class="panel">
            <table>
                <thead>
                    <tr>
                        <th>数据ID</th>
                        <th>节点ID</th>
                        <th>设备ID</th>
                        <th>数据类型</th>
                        <th>数据摘要</th>
                        <th>时间戳</th>
                        <th>同步状态</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    caches.forEach(c => {
        let payloadPreview = c.payload;
        if (payloadPreview.length > 50) payloadPreview = payloadPreview.substring(0, 50) + '...';
        html += `
            <tr>
                <td><code style="font-size:11px">${c.id.substring(0, 13)}...</code></td>
                <td>${c.nodeId}</td>
                <td>${c.deviceId || '-'}</td>
                <td>${c.dataType}</td>
                <td style="max-width:250px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${payloadPreview}</td>
                <td>${formatTime(c.timestamp)}</td>
                <td>${c.synced ? '<span class="badge badge-running">已同步</span>' : '<span class="badge badge-pending">待同步</span>'}</td>
            </tr>
        `;
    });
    
    if (caches.length === 0) {
        html += '<tr><td colspan="7"><div class="empty-state">暂无缓存数据</div></td></tr>';
    }
    
    html += '</tbody></table></div>';
    document.getElementById('content-area').innerHTML = html;
}

function renderCacheWithFilter(synced) {
    let url = '/cache';
    if (synced !== '') url += `?synced=${synced}`;
    apiGet(url).then(data => {
        const caches = data.data || [];
        let html = '';
        caches.forEach(c => {
            let payloadPreview = c.payload;
            if (payloadPreview.length > 50) payloadPreview = payloadPreview.substring(0, 50) + '...';
            html += `
                <tr>
                    <td><code style="font-size:11px">${c.id.substring(0, 13)}...</code></td>
                    <td>${c.nodeId}</td>
                    <td>${c.deviceId || '-'}</td>
                    <td>${c.dataType}</td>
                    <td style="max-width:250px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${payloadPreview}</td>
                    <td>${formatTime(c.timestamp)}</td>
                    <td>${c.synced ? '<span class="badge badge-running">已同步</span>' : '<span class="badge badge-pending">待同步</span>'}</td>
                </tr>
            `;
        });
        if (caches.length === 0) html = '<tr><td colspan="7"><div class="empty-state">暂无缓存数据</div></td></tr>';
        document.querySelector('#content-area tbody').innerHTML = html;
    });
}

async function syncAllCache() {
    if (!confirm('确定要同步所有待同步数据吗？')) return;
    const res = await apiPost('/cache/sync', {});
    if (res.code === 0) {
        showToast(`同步完成，共同步 ${res.data?.syncedCount || 0} 条数据`, 'success');
        renderCache();
    } else {
        showToast(res.message || '同步失败', 'error');
    }
}

function showUploadModal() {
    const body = `
        <div class="form-group">
            <label>节点ID *</label>
            <input type="text" id="up-node" placeholder="请输入节点ID">
        </div>
        <div class="form-group">
            <label>设备ID（可选）</label>
            <input type="text" id="up-device" placeholder="请输入设备ID">
        </div>
        <div class="form-group">
            <label>数据类型 *</label>
            <select id="up-type">
                <option value="sensor">传感器数据</option>
                <option value="event">事件数据</option>
                <option value="log">日志数据</option>
                <option value="status">状态数据</option>
                <option value="custom">自定义数据</option>
            </select>
        </div>
        <div class="form-group">
            <label>数据内容 (JSON) *</label>
            <textarea id="up-payload" rows="4" placeholder='{"temperature": 25.5, "humidity": 60}'>{"temperature": 25.5, "humidity": 60}</textarea>
        </div>
    `;
    const footer = `
        <button class="btn btn-secondary" onclick="closeModal()">取消</button>
        <button class="btn btn-primary" onclick="uploadData()">上传</button>
    `;
    openModal('上传数据', body, footer);
}

async function uploadData() {
    const data = {
        nodeId: document.getElementById('up-node').value,
        deviceId: document.getElementById('up-device').value,
        dataType: document.getElementById('up-type').value,
        payload: document.getElementById('up-payload').value
    };
    
    const res = await apiPost('/cache/data', data);
    if (res.code === 0) {
        showToast('数据上传成功', 'success');
        closeModal();
        renderCache();
    } else {
        showToast(res.message || '上传失败', 'error');
    }
}
