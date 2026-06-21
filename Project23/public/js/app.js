let ws = null;
let map = null;
let markers = {};
let lineLayers = {};
let trendChart = null;
let voltageChart = null;
let currentChart = null;
let tempChart = null;
let signalChart = null;
let currentDeviceType = 'signal';
let currentAlarmFilter = 'all';
let trendData = {
    labels: [],
    normal: [],
    warning: [],
    fault: []
};

document.addEventListener('DOMContentLoaded', function() {
    initTabs();
    initDeviceTabs();
    initAlarmFilters();
    initDeviceTypeTabs();
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
    
    loadInitialData();
    connectWebSocket();
});

function updateCurrentTime() {
    const now = new Date();
    const timeStr = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
    document.getElementById('currentTime').textContent = timeStr;
}

function initTabs() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            switchTab(tab);
        });
    });
}

function switchTab(tabName) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-tab') === tabName) {
            item.classList.add('active');
        }
    });
    
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName).classList.add('active');
    
    if (tabName === 'map' && !map) {
        initMap();
    }
    
    if (tabName === 'waveform') {
        initWaveformCharts();
        loadDeviceOptions();
    }
}

function initDeviceTabs() {
    const tabs = document.querySelectorAll('.device-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            currentDeviceType = this.getAttribute('data-device-type');
            updateDeviceList();
        });
    });
}

function initAlarmFilters() {
    const filters = document.querySelectorAll('.filter-btn');
    filters.forEach(btn => {
        btn.addEventListener('click', function() {
            filters.forEach(f => f.classList.remove('active'));
            this.classList.add('active');
            currentAlarmFilter = this.getAttribute('data-filter');
            loadAlarms();
        });
    });
}

function initDeviceTypeTabs() {
    const tabs = document.querySelectorAll('.type-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            const type = this.getAttribute('data-type');
            loadDeviceGrid(type);
        });
    });
}

function connectWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = protocol + '//' + window.location.host + '/ws';
    
    ws = new WebSocket(wsUrl);
    
    ws.onopen = function() {
        console.log('WebSocket connected');
        updateConnectionStatus(true);
    };
    
    ws.onclose = function() {
        console.log('WebSocket disconnected');
        updateConnectionStatus(false);
        setTimeout(connectWebSocket, 3000);
    };
    
    ws.onerror = function(error) {
        console.error('WebSocket error:', error);
        updateConnectionStatus(false);
    };
    
    ws.onmessage = function(event) {
        try {
            const data = JSON.parse(event.data);
            handleWebSocketMessage(data);
        } catch (e) {
            console.error('Failed to parse WebSocket message:', e);
        }
    };
}

function updateConnectionStatus(connected) {
    const dot = document.getElementById('connectionStatus');
    const text = document.getElementById('connectionText');
    
    if (connected) {
        dot.className = 'status-dot connected';
        text.textContent = '已连接';
    } else {
        dot.className = 'status-dot disconnected';
        text.textContent = '断开连接';
    }
}

function handleWebSocketMessage(data) {
    if (data.type === 'realtime_data') {
        updateRealtimeData(data.data);
    } else if (data.type === 'new_alarm') {
        handleNewAlarm(data.data);
    }
}

function updateRealtimeData(data) {
    document.getElementById('totalDevices').textContent = data.total_devices;
    document.getElementById('activeAlarms').textContent = data.active_alarms;
    document.getElementById('alarmBadge').textContent = data.active_alarms;
    
    let normalCount = 0;
    let warningCount = 0;
    let faultCount = 0;
    
    if (data.signal_data) {
        Object.values(data.signal_data).forEach(d => {
            if (d.status === 'normal') normalCount++;
            else if (d.status === 'warning') warningCount++;
            else if (d.status === 'fault') faultCount++;
        });
    }
    if (data.switch_data) {
        Object.values(data.switch_data).forEach(d => {
            if (d.status === 'normal') normalCount++;
            else if (d.status === 'warning') warningCount++;
            else if (d.status === 'fault') faultCount++;
        });
    }
    if (data.track_data) {
        Object.values(data.track_data).forEach(d => {
            if (d.status === 'normal') normalCount++;
            else if (d.status === 'warning') warningCount++;
            else if (d.status === 'fault') faultCount++;
        });
    }
    
    document.getElementById('normalDevices').textContent = normalCount;
    document.getElementById('warningDevices').textContent = warningCount;
    document.getElementById('faultDevices').textContent = faultCount;
    
    let occupiedCount = 0;
    if (data.track_data) {
        Object.values(data.track_data).forEach(d => {
            if (d.occupied) occupiedCount++;
        });
    }
    document.getElementById('occupiedTracks').textContent = occupiedCount;
    
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('zh-CN', { hour12: false });
    trendData.labels.push(timeLabel);
    trendData.normal.push(normalCount);
    trendData.warning.push(warningCount);
    trendData.fault.push(faultCount);
    
    if (trendData.labels.length > 30) {
        trendData.labels.shift();
        trendData.normal.shift();
        trendData.warning.shift();
        trendData.fault.shift();
    }
    
    updateTrendChart();
    updateDeviceList();
    updateMapMarkers(data);
}

function updateDeviceList() {
    const listEl = document.getElementById('deviceList');
    
    fetch('/api/devices')
        .then(r => r.json())
        .then(result => {
            if (!result.success) return;
            
            let devices = [];
            if (currentDeviceType === 'signal') {
                devices = result.data.signal_devices.map(d => ({
                    id: d.id,
                    name: d.name,
                    status: d.status,
                    location: d.location,
                    type: 'signal'
                }));
            } else if (currentDeviceType === 'switch') {
                devices = result.data.switch_machines.map(d => ({
                    id: d.id,
                    name: d.name,
                    status: d.status,
                    location: d.location,
                    type: 'switch',
                    position: d.position
                }));
            } else if (currentDeviceType === 'track') {
                devices = result.data.track_circuits.map(d => ({
                    id: d.id,
                    name: d.name,
                    status: d.status,
                    location: d.location,
                    type: 'track',
                    occupied: d.occupied
                }));
            }
            
            listEl.innerHTML = devices.map(d => `
                <div class="device-item" onclick="showDeviceDetail('${d.id}', '${d.type}')">
                    <span class="device-status-dot ${d.status}"></span>
                    <div class="device-info">
                        <div class="device-name">${d.name}</div>
                        <div class="device-meta">${d.location} | ${d.id}</div>
                    </div>
                    <div class="device-value">
                        ${d.type === 'switch' ? (d.position === 'normal' ? '定位' : '反位') : ''}
                        ${d.type === 'track' ? (d.occupied ? '占用' : '空闲') : ''}
                    </div>
                </div>
            `).join('');
        });
}

function handleNewAlarm(alarm) {
    showAlarmToast(alarm);
    
    const alarmBadge = document.getElementById('alarmBadge');
    const currentCount = parseInt(alarmBadge.textContent) || 0;
    alarmBadge.textContent = currentCount + 1;
    
    loadRecentAlarms();
    loadAlarms();
}

function showAlarmToast(alarm) {
    const toast = document.getElementById('alarmToast');
    const title = document.getElementById('toastTitle');
    const message = document.getElementById('toastMessage');
    
    const typeNames = {
        'voltage_anomaly': '电压异常',
        'signal_loss': '信号丢失',
        'signal_low': '信号过低',
        'temperature_high': '温度过高',
        'temperature_critical': '温度危险',
        'device_fault': '设备故障',
        'motor_overcurrent': '电机过流',
        'action_slow': '动作缓慢',
        'switch_fault': '转辙机故障',
        'track_voltage_low': '轨道电压低',
        'track_fault': '轨道电路故障'
    };
    
    title.textContent = typeNames[alarm.alarm_type] || '新报警';
    message.textContent = alarm.message;
    
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        closeToast();
    }, 5000);
}

function closeToast() {
    document.getElementById('alarmToast').classList.add('hidden');
}

function loadInitialData() {
    loadStats();
    loadRecentAlarms();
    loadLineStatus();
    loadAlarms();
    loadDeviceGrid('signal');
}

function loadStats() {
    fetch('/api/stats')
        .then(r => r.json())
        .then(result => {
            if (result.success) {
                const data = result.data;
                document.getElementById('totalDevices').textContent = data.total_devices;
                document.getElementById('normalDevices').textContent = data.normal_devices;
                document.getElementById('warningDevices').textContent = data.warning_devices;
                document.getElementById('faultDevices').textContent = data.fault_devices;
                document.getElementById('activeAlarms').textContent = data.active_alarms;
                document.getElementById('alarmBadge').textContent = data.active_alarms;
                document.getElementById('occupiedTracks').textContent = data.occupied_tracks;
            }
        });
}

function loadRecentAlarms() {
    fetch('/api/alarms?limit=5')
        .then(r => r.json())
        .then(result => {
            if (result.success) {
                const listEl = document.getElementById('recentAlarms');
                const alarms = result.data;
                
                if (alarms.length === 0) {
                    listEl.innerHTML = '<p style="color: var(--text-tertiary); text-align: center; padding: 20px 0;">暂无报警</p>';
                    return;
                }
                
                listEl.innerHTML = alarms.map(a => {
                    const time = new Date(a.timestamp).toLocaleString('zh-CN');
                    const typeNames = {
                        'voltage_anomaly': '电压异常',
                        'signal_loss': '信号丢失',
                        'signal_low': '信号过低',
                        'temperature_high': '温度过高',
                        'temperature_critical': '温度危险',
                        'device_fault': '设备故障',
                        'motor_overcurrent': '电机过流',
                        'action_slow': '动作缓慢',
                        'switch_fault': '转辙机故障',
                        'track_voltage_low': '轨道电压低',
                        'track_fault': '轨道电路故障'
                    };
                    return `
                        <div class="alarm-item">
                            <span class="alarm-severity ${a.severity}">${a.severity === 'critical' ? '严重' : '警告'}</span>
                            <div class="alarm-content">
                                <div class="alarm-title">${typeNames[a.alarm_type] || a.alarm_type}</div>
                                <div class="alarm-device">设备: ${a.device_id} | ${a.message}</div>
                                <div class="alarm-time">${time}</div>
                            </div>
                        </div>
                    `;
                }).join('');
            }
        });
}

function loadLineStatus() {
    fetch('/api/lines')
        .then(r => r.json())
        .then(result => {
            if (result.success) {
                const listEl = document.getElementById('lineStatusList');
                const lines = result.data;
                
                listEl.innerHTML = lines.map(line => `
                    <div class="line-status-item">
                        <div class="line-color-bar" style="background: ${line.color}"></div>
                        <div class="line-info">
                            <div class="line-name">${line.name}</div>
                            <div class="line-type">${line.line_type === 'metro' ? '地铁' : '高铁'}</div>
                        </div>
                        <div class="line-devices">
                            <span style="color: var(--success-color);">●</span> 运行中
                        </div>
                    </div>
                `).join('');
            }
        });
}

function loadAlarms() {
    let url = '/api/alarms?limit=100';
    if (currentAlarmFilter === 'active') {
        url = '/api/alarms/active';
    }
    
    fetch(url)
        .then(r => r.json())
        .then(result => {
            if (result.success) {
                let alarms = result.data;
                
                if (currentAlarmFilter === 'critical') {
                    alarms = alarms.filter(a => a.severity === 'critical');
                } else if (currentAlarmFilter === 'warning') {
                    alarms = alarms.filter(a => a.severity === 'warning');
                }
                
                const tbody = document.getElementById('alarmTableBody');
                
                if (alarms.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px; color: var(--text-tertiary);">暂无报警记录</td></tr>';
                    return;
                }
                
                tbody.innerHTML = alarms.map(a => {
                    const time = new Date(a.timestamp).toLocaleString('zh-CN');
                    const typeNames = {
                        'voltage_anomaly': '电压异常',
                        'signal_loss': '信号丢失',
                        'signal_low': '信号过低',
                        'temperature_high': '温度过高',
                        'temperature_critical': '温度危险',
                        'device_fault': '设备故障',
                        'motor_overcurrent': '电机过流',
                        'action_slow': '动作缓慢',
                        'switch_fault': '转辙机故障',
                        'track_voltage_low': '轨道电压低',
                        'track_fault': '轨道电路故障'
                    };
                    
                    let statusClass = 'active';
                    let statusText = '待处理';
                    if (a.resolved) {
                        statusClass = 'acknowledged';
                        statusText = '已解决';
                    } else if (a.acknowledged) {
                        statusClass = 'acknowledged';
                        statusText = '已确认';
                    }
                    
                    return `
                        <tr>
                            <td>${a.id}</td>
                            <td><code>${a.device_id}</code></td>
                            <td>${typeNames[a.alarm_type] || a.alarm_type}</td>
                            <td><span class="severity-badge ${a.severity}">${a.severity === 'critical' ? '严重' : '警告'}</span></td>
                            <td>${a.message}</td>
                            <td>${time}</td>
                            <td><span class="status-pill ${statusClass}">${statusText}</span></td>
                            <td>
                                ${!a.acknowledged ? `<button class="btn btn-sm btn-primary" onclick="acknowledgeAlarm(${a.id})">确认</button>` : ''}
                            </td>
                        </tr>
                    `;
                }).join('');
            }
        });
}

function acknowledgeAlarm(id) {
    fetch(`/api/alarms/${id}/acknowledge`, {
        method: 'POST'
    })
    .then(r => r.json())
    .then(result => {
        if (result.success) {
            loadAlarms();
            loadRecentAlarms();
            loadStats();
        }
    });
}

function acknowledgeAllAlarms() {
    alert('批量确认功能开发中');
}

function loadDeviceOptions() {
    const select = document.getElementById('waveformDeviceSelect');
    
    fetch('/api/devices')
        .then(r => r.json())
        .then(result => {
            if (result.success) {
                const devices = result.data.signal_devices;
                select.innerHTML = devices.map(d => 
                    `<option value="${d.id}">${d.name} (${d.id})</option>`
                ).join('');
                
                if (devices.length > 0) {
                    loadWaveformData();
                }
            }
        });
}

function initWaveformCharts() {
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            x: {
                display: true,
                grid: {
                    display: false
                }
            },
            y: {
                display: true,
                grid: {
                    color: '#f0f0f0'
                }
            }
        },
        elements: {
            line: {
                tension: 0.3
            },
            point: {
                radius: 2
            }
        }
    };
    
    const voltageCtx = document.getElementById('voltageChart').getContext('2d');
    voltageChart = new Chart(voltageCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: '电压',
                data: [],
                borderColor: '#1890ff',
                backgroundColor: 'rgba(24, 144, 255, 0.1)',
                fill: true
            }]
        },
        options: chartOptions
    });
    
    const currentCtx = document.getElementById('currentChart').getContext('2d');
    currentChart = new Chart(currentCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: '电流',
                data: [],
                borderColor: '#52c41a',
                backgroundColor: 'rgba(82, 196, 26, 0.1)',
                fill: true
            }]
        },
        options: chartOptions
    });
    
    const tempCtx = document.getElementById('tempChart').getContext('2d');
    tempChart = new Chart(tempCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: '温度',
                data: [],
                borderColor: '#faad14',
                backgroundColor: 'rgba(250, 173, 20, 0.1)',
                fill: true
            }]
        },
        options: chartOptions
    });
    
    const sigCtx = document.getElementById('signalChart').getContext('2d');
    signalChart = new Chart(sigCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: '信号强度',
                data: [],
                borderColor: '#722ed1',
                backgroundColor: 'rgba(114, 46, 209, 0.1)',
                fill: true
            }]
        },
        options: chartOptions
    });
}

function loadWaveformData() {
    const deviceId = document.getElementById('waveformDeviceSelect').value;
    const limit = document.getElementById('timeRangeSelect').value;
    
    fetch(`/api/waveform/${deviceId}?limit=${limit}`)
        .then(r => r.json())
        .then(result => {
            if (result.success) {
                const data = result.data.reverse();
                
                const labels = data.map((d, i) => {
                    const t = new Date(d.timestamp);
                    return t.toLocaleTimeString('zh-CN', { hour12: false });
                });
                
                const voltages = data.map(d => d.voltage);
                const currents = data.map(d => d.current);
                const temps = data.map(d => d.temperature);
                const signals = data.map(d => d.signal_strength);
                
                if (voltageChart) {
                    voltageChart.data.labels = labels;
                    voltageChart.data.datasets[0].data = voltages;
                    voltageChart.update();
                }
                
                if (currentChart) {
                    currentChart.data.labels = labels;
                    currentChart.data.datasets[0].data = currents;
                    currentChart.update();
                }
                
                if (tempChart) {
                    tempChart.data.labels = labels;
                    tempChart.data.datasets[0].data = temps;
                    tempChart.update();
                }
                
                if (signalChart) {
                    signalChart.data.labels = labels;
                    signalChart.data.datasets[0].data = signals;
                    signalChart.update();
                }
                
                const tbody = document.getElementById('waveformDataTable');
                tbody.innerHTML = data.map((d, i) => `
                    <tr>
                        <td>${i + 1}</td>
                        <td>${new Date(d.timestamp).toLocaleString('zh-CN')}</td>
                        <td>${d.voltage.toFixed(2)}</td>
                        <td>${d.current.toFixed(2)}</td>
                        <td>${d.temperature.toFixed(2)}</td>
                        <td>${d.signal_strength.toFixed(2)}</td>
                        <td><span class="status-tag ${d.status}">${d.status === 'normal' ? '正常' : d.status === 'warning' ? '预警' : '故障'}</span></td>
                    </tr>
                `).join('');
            }
        });
}

function initTrendChart() {
    const ctx = document.getElementById('trendChart').getContext('2d');
    trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: trendData.labels,
            datasets: [
                {
                    label: '正常',
                    data: trendData.normal,
                    borderColor: '#52c41a',
                    backgroundColor: 'transparent',
                    tension: 0.4
                },
                {
                    label: '预警',
                    data: trendData.warning,
                    borderColor: '#faad14',
                    backgroundColor: 'transparent',
                    tension: 0.4
                },
                {
                    label: '故障',
                    data: trendData.fault,
                    borderColor: '#f5222d',
                    backgroundColor: 'transparent',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    display: true,
                    grid: {
                        display: false
                    }
                },
                y: {
                    display: true,
                    beginAtZero: true,
                    grid: {
                        color: '#f0f0f0'
                    }
                }
            },
            elements: {
                point: {
                    radius: 3
                }
            }
        }
    });
}

function updateTrendChart() {
    if (!trendChart) {
        initTrendChart();
    }
    
    trendChart.data.labels = trendData.labels;
    trendChart.data.datasets[0].data = trendData.normal;
    trendChart.data.datasets[1].data = trendData.warning;
    trendChart.data.datasets[2].data = trendData.fault;
    trendChart.update('none');
}

function initMap() {
    map = L.map('map').setView([39.92, 116.42], 12);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    
    loadMapData();
}

function loadMapData() {
    fetch('/api/lines')
        .then(r => r.json())
        .then(result => {
            if (result.success) {
                result.data.forEach(line => {
                    if (line.geojson) {
                        try {
                            const geoData = JSON.parse(line.geojson);
                            const latlngs = geoData.coordinates.map(c => [c[1], c[0]]);
                            
                            const polyline = L.polyline(latlngs, {
                                color: line.color || '#1890ff',
                                weight: 4,
                                opacity: 0.8
                            }).addTo(map);
                            
                            lineLayers[line.id] = polyline;
                        } catch (e) {
                            console.error('Failed to parse GeoJSON:', e);
                        }
                    }
                });
            }
        });
    
    fetch('/api/devices')
        .then(r => r.json())
        .then(result => {
            if (result.success) {
                const allDevices = [
                    ...result.data.signal_devices.map(d => ({ ...d, device_category: 'signal' })),
                    ...result.data.switch_machines.map(d => ({ ...d, device_category: 'switch' })),
                    ...result.data.track_circuits.map(d => ({ ...d, device_category: 'track' }))
                ];
                
                allDevices.forEach(device => {
                    const icon = L.divIcon({
                        className: 'custom-marker',
                        html: `<div class="map-marker ${device.status}" style="
                            width: 16px;
                            height: 16px;
                            border-radius: 50%;
                            background: ${getDeviceStatusColor(device.status)};
                            border: 2px solid white;
                            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                        "></div>`,
                        iconSize: [16, 16],
                        iconAnchor: [8, 8]
                    });
                    
                    const marker = L.marker([device.latitude, device.longitude], { icon })
                        .addTo(map)
                        .on('click', () => showMapDeviceInfo(device));
                    
                    markers[device.id] = marker;
                });
            }
        });
}

function getDeviceStatusColor(status) {
    switch (status) {
        case 'normal': return '#52c41a';
        case 'warning': return '#faad14';
        case 'fault': return '#f5222d';
        default: return '#1890ff';
    }
}

function showMapDeviceInfo(device) {
    const panel = document.getElementById('mapInfoPanel');
    const title = document.getElementById('mapInfoTitle');
    const content = document.getElementById('mapInfoContent');
    
    const typeNames = {
        'signal': '信号机',
        'switch': '转辙机',
        'track': '轨道电路'
    };
    
    const statusNames = {
        'normal': '正常',
        'warning': '预警',
        'fault': '故障'
    };
    
    title.textContent = device.name;
    
    let html = `
        <div class="info-row">
            <span class="info-label">设备类型</span>
            <span class="info-value">${typeNames[device.device_category] || device.device_type || ''}</span>
        </div>
        <div class="info-row">
            <span class="info-label">设备编号</span>
            <span class="info-value">${device.id}</span>
        </div>
        <div class="info-row">
            <span class="info-label">位置</span>
            <span class="info-value">${device.location || '-'}</span>
        </div>
        <div class="info-row">
            <span class="info-label">状态</span>
            <span class="info-value" style="color: ${getDeviceStatusColor(device.status)}">${statusNames[device.status] || device.status}</span>
        </div>
    `;
    
    if (device.voltage !== undefined) {
        html += `
            <div class="info-row">
                <span class="info-label">电压</span>
                <span class="info-value">${device.voltage?.toFixed?.(2) || '-'} V</span>
            </div>
        `;
    }
    if (device.motor_current !== undefined) {
        html += `
            <div class="info-row">
                <span class="info-label">电机电流</span>
                <span class="info-value">${device.motor_current?.toFixed?.(2) || '-'} A</span>
            </div>
        `;
    }
    if (device.occupied !== undefined) {
        html += `
            <div class="info-row">
                <span class="info-label">占用状态</span>
                <span class="info-value">${device.occupied ? '占用' : '空闲'}</span>
            </div>
        `;
    }
    
    content.innerHTML = html;
}

function updateMapMarkers(data) {
    if (!map) return;
    
    if (data.signal_data) {
        Object.entries(data.signal_data).forEach(([id, d]) => {
            if (markers[id]) {
                const icon = L.divIcon({
                    className: 'custom-marker',
                    html: `<div style="
                        width: 16px;
                        height: 16px;
                        border-radius: 50%;
                        background: ${getDeviceStatusColor(d.status)};
                        border: 2px solid white;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                    "></div>`,
                    iconSize: [16, 16],
                    iconAnchor: [8, 8]
                });
                markers[id].setIcon(icon);
            }
        });
    }
}

function loadDeviceGrid(type) {
    const grid = document.getElementById('deviceGrid');
    
    fetch('/api/devices')
        .then(r => r.json())
        .then(result => {
            if (!result.success) return;
            
            let devices = [];
            
            if (type === 'signal') {
                devices = result.data.signal_devices;
            } else if (type === 'switch') {
                devices = result.data.switch_machines;
            } else if (type === 'track') {
                devices = result.data.track_circuits;
            }
            
            grid.innerHTML = devices.map(d => {
                const statusText = { normal: '正常', warning: '预警', fault: '故障' }[d.status] || d.status;
                
                let statsHtml = '';
                if (type === 'signal') {
                    statsHtml = `
                        <div class="device-stat">
                            <div class="device-stat-label">电压</div>
                            <div class="device-stat-value">-- V</div>
                        </div>
                        <div class="device-stat">
                            <div class="device-stat-label">信号强度</div>
                            <div class="device-stat-value">-- %</div>
                        </div>
                    `;
                } else if (type === 'switch') {
                    statsHtml = `
                        <div class="device-stat">
                            <div class="device-stat-label">位置</div>
                            <div class="device-stat-value">${d.position === 'normal' ? '定位' : '反位'}</div>
                        </div>
                        <div class="device-stat">
                            <div class="device-stat-label">动作时间</div>
                            <div class="device-stat-value">${d.action_time?.toFixed?.(2) || '--'} s</div>
                        </div>
                    `;
                } else if (type === 'track') {
                    statsHtml = `
                        <div class="device-stat">
                            <div class="device-stat-label">状态</div>
                            <div class="device-stat-value">${d.occupied ? '占用' : '空闲'}</div>
                        </div>
                        <div class="device-stat">
                            <div class="device-stat-label">电压</div>
                            <div class="device-stat-value">${d.voltage?.toFixed?.(2) || '--'} V</div>
                        </div>
                    `;
                }
                
                return `
                    <div class="device-card ${d.status}" onclick="showDeviceDetail('${d.id}', '${type}')">
                        <div class="device-card-header">
                            <div>
                                <div class="device-card-title">${d.name}</div>
                                <div class="device-card-id">${d.id}</div>
                            </div>
                            <span class="status-tag ${d.status}">${statusText}</span>
                        </div>
                        <div class="device-card-stats">
                            ${statsHtml}
                        </div>
                        <div class="device-card-footer">
                            <span>${d.location || '-'}</span>
                            <span>线路: ${d.line_id || '-'}</span>
                        </div>
                    </div>
                `;
            }).join('');
        });
}

function showDeviceDetail(id, type) {
    alert(`设备详情: ${id}\n类型: ${type}\n\n详细功能开发中...`);
}
