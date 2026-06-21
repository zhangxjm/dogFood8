const API_BASE = '/api';
const SSE_URL = '/api/sse';

let pipelines = [];
let sensors = [];
let alarms = [];
let settlementPoints = [];
let robots = [];
let currentAlarmId = null;

document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    updateTime();
    setInterval(updateTime, 1000);

    loadPipelines();
    loadSensors();
    loadAlarms();
    loadSettlementPoints();
    loadRobots();

    initSSE();
});

function updateTime() {
    const now = new Date();
    const timeStr = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    document.getElementById('currentTime').textContent = timeStr;
}

function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            switchTab(tab);
        });
    });
}

function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.toggle('active', pane.id === `tab-${tabName}`);
    });

    if (tabName === 'robots') {
        updateRobotSelect();
    }
}

async function loadPipelines() {
    try {
        const res = await fetch(`${API_BASE}/pipelines`);
        const data = await res.json();
        if (data.success) {
            pipelines = data.data;
            updatePipelineStats();
            if (window.initMapLayer) {
                updateMapPipelines();
            }
        }
    } catch (err) {
        console.error('加载管线数据失败:', err);
    }
}

function updatePipelineStats() {
    const gasCount = pipelines.filter(p => p.type === 'gas').length;
    const waterCount = pipelines.filter(p => p.type === 'water').length;
    const commCount = pipelines.filter(p => p.type === 'communication').length;
    const powerCount = pipelines.filter(p => p.type === 'power').length;

    document.getElementById('gasCount').textContent = gasCount;
    document.getElementById('waterCount').textContent = waterCount;
    document.getElementById('commCount').textContent = commCount;
    document.getElementById('powerCount').textContent = powerCount;
}

async function loadSensors() {
    try {
        const res = await fetch(`${API_BASE}/sensors`);
        const data = await res.json();
        if (data.success) {
            sensors = data.data;
            updateSensorGrid();
            updateSensorOnlineCount();
            if (window.updateMapSensors) {
                updateMapSensors();
            }
        }
    } catch (err) {
        console.error('加载传感器数据失败:', err);
    }
}

function updateSensorGrid() {
    const grid = document.getElementById('sensorGrid');
    grid.innerHTML = '';

    sensors.slice(0, 12).forEach(sensor => {
        const card = document.createElement('div');
        card.className = `sensor-card ${getSensorLevel(sensor)}`;
        card.innerHTML = `
            <div class="sensor-name">${sensor.name}</div>
            <span class="sensor-type">${getSensorTypeName(sensor.type)}</span>
            <div class="sensor-value">
                ${sensor.last_reading ? sensor.last_reading.toFixed(2) : '--'}
                <span class="sensor-unit">${getSensorUnit(sensor.type)}</span>
            </div>
            <div class="sensor-status">
                <span>状态: ${sensor.status === 'online' ? '在线' : '离线'}</span>
            </div>
        `;
        grid.appendChild(card);
    });
}

function updateSensorOnlineCount() {
    const onlineCount = sensors.filter(s => s.status === 'online').length;
    document.getElementById('sensorOnline').textContent = onlineCount;
}

function getSensorLevel(sensor) {
    const thresholds = {
        methane: 1.0,
        carbon_monoxide: 25,
        hydrogen_sulfide: 10
    };

    const threshold = thresholds[sensor.type];
    if (!threshold) return '';

    if (sensor.last_reading > threshold * 2) return 'critical';
    if (sensor.last_reading > threshold) return 'warning';
    return '';
}

function getSensorTypeName(type) {
    const names = {
        methane: '甲烷',
        carbon_monoxide: '一氧化碳',
        hydrogen_sulfide: '硫化氢',
        pressure: '压力',
        temperature: '温度',
        flow_rate: '流量',
        water_leak: '漏水检测',
        quality_ph: 'PH值',
        signal_strength: '信号强度',
        humidity: '湿度',
        fiber_loss: '光纤损耗',
        voltage: '电压',
        current: '电流',
        power_factor: '功率因数'
    };
    return names[type] || type;
}

function getSensorUnit(type) {
    const units = {
        methane: '%LEL',
        carbon_monoxide: 'ppm',
        hydrogen_sulfide: 'ppm',
        pressure: 'MPa',
        temperature: '℃',
        flow_rate: 'm³/h',
        water_leak: '',
        quality_ph: 'pH',
        signal_strength: 'dBm',
        humidity: '%',
        fiber_loss: 'dB',
        voltage: 'V',
        current: 'A',
        power_factor: ''
    };
    return units[type] || '';
}

async function loadAlarms() {
    try {
        const res = await fetch(`${API_BASE}/alarms?status=active`);
        const data = await res.json();
        if (data.success) {
            alarms = data.data;
            updateAlarmList();
            updateAlarmSummary();
            if (window.updateMapAlarms) {
                updateMapAlarms();
            }
        }
    } catch (err) {
        console.error('加载告警数据失败:', err);
    }
}

function updateAlarmList() {
    const list = document.getElementById('alarmList');
    list.innerHTML = '';

    alarms.slice(0, 10).forEach(alarm => {
        const item = document.createElement('div');
        item.className = `alarm-item ${alarm.level} ${alarm.status}`;
        item.onclick = () => showAlarmDetail(alarm.id);
        item.innerHTML = `
            <div class="alarm-title">${alarm.title}</div>
            <div class="alarm-location">${alarm.location || '未知位置'}</div>
            <div class="alarm-time">${formatTime(alarm.created_at)}</div>
        `;
        list.appendChild(item);
    });

    if (alarms.length === 0) {
        list.innerHTML = '<div style="text-align: center; color: #6b7c93; padding: 20px;">暂无告警</div>';
    }
}

function updateAlarmSummary() {
    const criticalCount = alarms.filter(a => a.level === 'critical' && a.status === 'active').length;
    const warningCount = alarms.filter(a => a.level === 'warning' && a.status === 'active').length;
    const infoCount = alarms.filter(a => a.level === 'info' && a.status === 'active').length;

    document.getElementById('criticalCount').textContent = criticalCount;
    document.getElementById('warningCount').textContent = warningCount;
    document.getElementById('infoCount').textContent = infoCount;

    document.getElementById('todayAlarms').textContent = alarms.length;
}

async function loadSettlementPoints() {
    try {
        const res = await fetch(`${API_BASE}/settlement-points`);
        const data = await res.json();
        if (data.success) {
            settlementPoints = data.data;
            updateSettlementList();
            document.getElementById('settlementTotal').textContent = settlementPoints.length;
            if (window.updateMapSettlement) {
                updateMapSettlement();
            }
        }
    } catch (err) {
        console.error('加载沉降数据失败:', err);
    }
}

function updateSettlementList() {
    const list = document.getElementById('settlementList');
    list.innerHTML = '';

    settlementPoints.slice(0, 5).forEach(point => {
        const item = document.createElement('div');
        item.className = 'settlement-item';
        item.innerHTML = `
            <div class="settlement-header">
                <span class="settlement-name">${point.name}</span>
                <span class="settlement-trend ${point.trend}">${getTrendText(point.trend)}</span>
            </div>
            <div class="settlement-value">
                ${point.current_value.toFixed(1)}
                <span class="unit">mm</span>
            </div>
        `;
        list.appendChild(item);
    });
}

function getTrendText(trend) {
    const texts = {
        rising: '上升',
        falling: '下降',
        stable: '稳定'
    };
    return texts[trend] || trend;
}

async function loadRobots() {
    try {
        const res = await fetch(`${API_BASE}/robots`);
        const data = await res.json();
        if (data.success) {
            robots = data.data;
            updateRobotList();
            document.getElementById('robotTotal').textContent = robots.length;
            updateRobotSelect();
            if (window.updateMapRobots) {
                updateMapRobots();
            }
        }
    } catch (err) {
        console.error('加载机器人数据失败:', err);
    }
}

function updateRobotList() {
    const list = document.getElementById('robotList');
    list.innerHTML = '';

    robots.forEach(robot => {
        const card = document.createElement('div');
        card.className = 'robot-card';
        const batteryClass = robot.battery < 30 ? 'low' : '';
        card.innerHTML = `
            <div class="robot-header">
                <span class="robot-name">${robot.name}</span>
                <span class="robot-status ${robot.status}">${getRobotStatusText(robot.status)}</span>
            </div>
            <div class="robot-info">
                <div class="robot-info-row">
                    <span>当前位置</span>
                    <span>${robot.current_location || '--'}</span>
                </div>
                <div class="robot-info-row">
                    <span>速度</span>
                    <span>${robot.speed ? robot.speed.toFixed(1) : '0'} m/s</span>
                </div>
                <div class="robot-info-row">
                    <span>电量</span>
                    <span>${robot.battery.toFixed(0)}%</span>
                </div>
                <div class="battery-bar">
                    <div class="battery-fill ${batteryClass}" style="width: ${robot.battery}%"></div>
                </div>
            </div>
        `;
        list.appendChild(card);
    });
}

function getRobotStatusText(status) {
    const texts = {
        idle: '待机',
        inspecting: '巡检中',
        charging: '充电中',
        maintenance: '维护中'
    };
    return texts[status] || status;
}

function updateRobotSelect() {
    const select = document.getElementById('robotSelect');
    if (!select) return;

    select.innerHTML = '';
    robots.forEach(robot => {
        const option = document.createElement('option');
        option.value = robot.id;
        option.textContent = robot.name;
        select.appendChild(option);
    });
}

function initSSE() {
    const clientId = 'client_' + Math.random().toString(36).substr(2, 9);
    const eventSource = new EventSource(`${SSE_URL}?clientId=${clientId}`);

    eventSource.onopen = () => {
        console.log('SSE连接已建立');
        const statusEl = document.getElementById('sseStatus');
        statusEl.textContent = '已连接';
        statusEl.classList.add('connected');
    };

    eventSource.onerror = (err) => {
        console.error('SSE连接错误:', err);
        const statusEl = document.getElementById('sseStatus');
        statusEl.textContent = '连接断开';
        statusEl.classList.remove('connected');
    };

    eventSource.addEventListener('sensor_update', (event) => {
        const data = JSON.parse(event.data);
        handleSensorUpdate(data);
    });

    eventSource.addEventListener('new_alarm', (event) => {
        const alarm = JSON.parse(event.data);
        handleNewAlarm(alarm);
    });

    eventSource.addEventListener('alarm_updated', (event) => {
        const alarm = JSON.parse(event.data);
        handleAlarmUpdated(alarm);
    });

    eventSource.addEventListener('settlement_update', (event) => {
        const data = JSON.parse(event.data);
        handleSettlementUpdate(data);
    });

    eventSource.addEventListener('robot_update', (event) => {
        const data = JSON.parse(event.data);
        handleRobotUpdate(data);
    });
}

function handleSensorUpdate(data) {
    data.sensors.forEach(updatedSensor => {
        const index = sensors.findIndex(s => s.id === updatedSensor.id);
        if (index !== -1) {
            sensors[index] = updatedSensor;
        }
    });
    updateSensorGrid();
}

function handleNewAlarm(alarm) {
    alarms.unshift(alarm);
    updateAlarmList();
    updateAlarmSummary();
    showAlertPopup(alarm);

    if (window.addAlarmMarker) {
        addAlarmMarker(alarm);
    }
}

function handleAlarmUpdated(alarm) {
    const index = alarms.findIndex(a => a.id === alarm.id);
    if (index !== -1) {
        alarms[index] = alarm;
    }
    updateAlarmList();
    updateAlarmSummary();
}

function handleSettlementUpdate(data) {
    settlementPoints = data.points;
    updateSettlementList();
}

function handleRobotUpdate(data) {
    robots = data.robots;
    updateRobotList();

    if (window.updateMapRobots) {
        updateMapRobots();
    }
}

function showAlertPopup(alarm) {
    const popup = document.createElement('div');
    popup.className = `alert-popup ${alarm.level}`;
    popup.innerHTML = `
        <strong>${alarm.title}</strong><br>
        ${alarm.location || ''}<br>
        <small>${formatTime(alarm.created_at)}</small>
    `;
    document.body.appendChild(popup);

    setTimeout(() => {
        popup.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => popup.remove(), 300);
    }, 5000);
}

function showAlarmDetail(alarmId) {
    const alarm = alarms.find(a => a.id === alarmId);
    if (!alarm) return;

    currentAlarmId = alarmId;

    const body = document.getElementById('alarmModalBody');
    body.innerHTML = `
        <div class="alarm-detail">
            <div class="alarm-detail-row">
                <span class="alarm-detail-label">告警标题</span>
                <span class="alarm-detail-value">${alarm.title}</span>
            </div>
            <div class="alarm-detail-row">
                <span class="alarm-detail-label">告警级别</span>
                <span class="alarm-detail-value" style="color: ${alarm.level === 'critical' ? '#ff4d4f' : alarm.level === 'warning' ? '#ffc107' : '#00d4ff'}">${getAlarmLevelText(alarm.level)}</span>
            </div>
            <div class="alarm-detail-row">
                <span class="alarm-detail-label">告警类型</span>
                <span class="alarm-detail-value">${getAlarmTypeText(alarm.type)}</span>
            </div>
            <div class="alarm-detail-row">
                <span class="alarm-detail-label">位置</span>
                <span class="alarm-detail-value">${alarm.location || '未知'}</span>
            </div>
            <div class="alarm-detail-row">
                <span class="alarm-detail-label">状态</span>
                <span class="alarm-detail-value">${getAlarmStatusText(alarm.status)}</span>
            </div>
            <div class="alarm-detail-row">
                <span class="alarm-detail-label">创建时间</span>
                <span class="alarm-detail-value">${formatTime(alarm.created_at)}</span>
            </div>
            <div class="alarm-detail-row" style="flex-direction: column; gap: 8px;">
                <span class="alarm-detail-label">描述</span>
                <span class="alarm-detail-value">${alarm.description || '无'}</span>
            </div>
        </div>
    `;

    openModal('alarmModal');
}

function getAlarmLevelText(level) {
    const texts = {
        critical: '严重',
        warning: '警告',
        info: '一般'
    };
    return texts[level] || level;
}

function getAlarmTypeText(type) {
    const texts = {
        gas_leak: '燃气泄漏',
        settlement_warning: '结构沉降',
        water_leak: '供水泄漏',
        power_failure: '电力故障',
        communication_failure: '通信故障'
    };
    return texts[type] || type;
}

function getAlarmStatusText(status) {
    const texts = {
        active: '待处理',
        acknowledged: '已确认',
        resolved: '已解决'
    };
    return texts[status] || status;
}

async function acknowledgeAlarm() {
    if (!currentAlarmId) return;

    try {
        const res = await fetch(`${API_BASE}/alarms/${currentAlarmId}/acknowledge`, {
            method: 'POST'
        });
        const data = await res.json();
        if (data.success) {
            handleAlarmUpdated(data.data);
            closeModal('alarmModal');
        }
    } catch (err) {
        console.error('确认告警失败:', err);
    }
}

async function resolveAlarm() {
    if (!currentAlarmId) return;

    try {
        const res = await fetch(`${API_BASE}/alarms/${currentAlarmId}/resolve`, {
            method: 'POST'
        });
        const data = await res.json();
        if (data.success) {
            handleAlarmUpdated(data.data);
            closeModal('alarmModal');
        }
    } catch (err) {
        console.error('解决告警失败:', err);
    }
}

async function generateEmergencyPlan() {
    const activeAlarms = alarms.filter(a => a.status === 'active');
    if (activeAlarms.length === 0) {
        alert('当前没有活动告警，无需生成应急方案');
        return;
    }

    const alarm = activeAlarms[0];

    try {
        const res = await fetch(`${API_BASE}/emergency-plans/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ alarm_id: alarm.id })
        });
        const data = await res.json();
        if (data.success) {
            showEmergencyPlan(data.data);
        }
    } catch (err) {
        console.error('生成应急方案失败:', err);
    }
}

function showEmergencyPlan(plan) {
    const steps = JSON.parse(plan.steps || '[]');
    const personnel = JSON.parse(plan.personnel || '[]');
    const equipment = JSON.parse(plan.equipment || '[]');

    const body = document.getElementById('emergencyModalBody');
    body.innerHTML = `
        <div>
            <h3 style="color: #ff6b35; margin-bottom: 12px;">${plan.title}</h3>
            <p style="color: #999; line-height: 1.6; margin-bottom: 16px;">${plan.description}</p>
            
            <div class="emergency-section">
                <h4>处置步骤</h4>
                <div class="emergency-steps">
                    ${steps.map((step, idx) => `
                        <div class="step-item">
                            <span class="step-number">${idx + 1}</span>
                            <span class="step-text">${step}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 20px;">
                <div class="emergency-section">
                    <h4>人员配置</h4>
                    <ul>
                        ${personnel.map(p => `<li>${p}</li>`).join('')}
                    </ul>
                </div>
                <div class="emergency-section">
                    <h4>设备清单</h4>
                    <ul>
                        ${equipment.map(e => `<li>${e}</li>`).join('')}
                    </ul>
                </div>
            </div>
            
            <div class="emergency-section" style="margin-top: 20px;">
                <h4>预计处置时间</h4>
                <p style="font-size: 24px; font-weight: bold; color: #00d4ff;">${plan.estimated_duration} 分钟</p>
            </div>
        </div>
    `;

    openModal('emergencyModal');
}

function startEmergencyPlan() {
    alert('应急方案已启动！请按照处置步骤执行。');
    closeModal('emergencyModal');
}

async function planRobotPath() {
    const robotId = document.getElementById('robotSelect').value;
    if (!robotId) {
        alert('请选择机器人');
        return;
    }

    const robot = robots.find(r => r.id === robotId);
    if (!robot) return;

    const start = JSON.stringify([robot.longitude, robot.latitude]);
    const end = JSON.stringify([robot.longitude + 0.01, robot.latitude + 0.01]);

    try {
        const res = await fetch(`${API_BASE}/robot-paths/plan`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                robot_id: robotId,
                name: '自动规划路径',
                start_point: start,
                end_point: end
            })
        });
        const data = await res.json();
        if (data.success) {
            alert(`路径规划完成！\n距离: ${data.data.distance.toFixed(1)} 米\n预计时间: ${data.data.estimated_time} 秒`);
        }
    } catch (err) {
        console.error('路径规划失败:', err);
        alert('路径规划失败');
    }
}

function showAllAlarms() {
    switchTab('sensors');
    alert(`当前共有 ${alarms.length} 条告警记录`);
}

function exportReport() {
    const report = {
        title: '城市地下综合管廊安全监控系统日报',
        time: new Date().toLocaleString('zh-CN'),
        pipelines: pipelines.length,
        sensors: sensors.length,
        alarms: alarms.length,
        robots: robots.length
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    if (modalId === 'alarmModal') {
        currentAlarmId = null;
    }
}

function formatTime(timeStr) {
    if (!timeStr) return '--';
    const date = new Date(timeStr);
    return date.toLocaleString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function refreshMap() {
    loadPipelines();
    loadSensors();
    loadAlarms();
    loadSettlementPoints();
    loadRobots();
}

function toggleAllPipelines() {
    if (window.togglePipelines) {
        togglePipelines();
    }
}
