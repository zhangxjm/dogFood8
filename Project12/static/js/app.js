const state = {
    devices: [],
    selectedDevice: '',
    charts: {},
    refreshInterval: null
};

const metricLabels = {
    temperature: '水温 (°C)',
    salinity: '盐度 (PSU)',
    ph: 'pH值',
    dissolved_oxygen: '溶解氧 (mg/L)',
    turbidity: '浊度 (NTU)',
    conductivity: '电导率 (mS/cm)',
    phosphate: '磷酸盐 (mg/L)',
    nitrate: '硝酸盐 (mg/L)',
    chlorophyll: '叶绿素 (μg/L)'
};

const typeNames = {
    rov: '水下机器人',
    buoy: '浮标',
    shore: '岸基监测站'
};

const severityColors = {
    critical: '#ef4444',
    high: '#f97316',
    medium: '#f59e0b',
    low: '#10b981'
};

document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initCharts();
    loadDevices();
    loadDashboard();
    startAutoRefresh();
    updateTime();
    setInterval(updateTime, 1000);

    document.getElementById('qualityMetric')?.addEventListener('change', updateQualityChart);
    document.getElementById('waterDeviceSelect')?.addEventListener('change', loadWaterQualityData);
    document.getElementById('waterTimeRange')?.addEventListener('change', loadWaterQualityData);
    document.getElementById('alertFilter')?.addEventListener('change', loadAlerts);
    document.getElementById('trajDeviceSelect')?.addEventListener('change', loadTrajectoryData);
    document.getElementById('trajTimeRange')?.addEventListener('change', loadTrajectoryData);
});

function initTabs() {
    const tabs = document.querySelectorAll('.nav-tab');
    const contents = document.querySelectorAll('.tab-content');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.dataset.tab;
            
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));
            
            tab.classList.add('active');
            document.getElementById(`tab-${tabName}`).classList.add('active');
            
            handleTabSwitch(tabName);
        });
    });
}

function handleTabSwitch(tabName) {
    switch(tabName) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'devices':
            loadDevices();
            break;
        case 'water-quality':
            loadWaterQualityData();
            break;
        case 'currents':
            loadCurrentData();
            break;
        case 'trajectory':
            loadTrajectoryDevices();
            loadTrajectoryData();
            break;
        case 'alerts':
            loadAlerts();
            break;
        case 'predictions':
            loadPredictions();
            break;
    }
}

function initCharts() {
    const mapChart = echarts.init(document.getElementById('mapChart'));
    state.charts.map = mapChart;

    const qualityChart = echarts.init(document.getElementById('qualityChart'));
    state.charts.quality = qualityChart;

    const tempChart = echarts.init(document.getElementById('tempChart'));
    state.charts.temp = tempChart;

    const phChart = echarts.init(document.getElementById('phChart'));
    state.charts.ph = phChart;

    const doChart = echarts.init(document.getElementById('doChart'));
    state.charts.do = doChart;

    const chlChart = echarts.init(document.getElementById('chlChart'));
    state.charts.chl = chlChart;

    const nutrientChart = echarts.init(document.getElementById('nutrientChart'));
    state.charts.nutrient = nutrientChart;

    const currentSpeedChart = echarts.init(document.getElementById('currentSpeedChart'));
    state.charts.currentSpeed = currentSpeedChart;

    const currentDirChart = echarts.init(document.getElementById('currentDirChart'));
    state.charts.currentDir = currentDirChart;

    const waveChart = echarts.init(document.getElementById('waveChart'));
    state.charts.wave = waveChart;

    const windChart = echarts.init(document.getElementById('windChart'));
    state.charts.wind = windChart;

    const trajectoryChart = echarts.init(document.getElementById('trajectoryChart'));
    state.charts.trajectory = trajectoryChart;

    const depthChart = echarts.init(document.getElementById('depthChart'));
    state.charts.depth = depthChart;

    const speedChart = echarts.init(document.getElementById('speedChart'));
    state.charts.speed = speedChart;

    const redTideChart = echarts.init(document.getElementById('redTideChart'));
    state.charts.redTide = redTideChart;

    window.addEventListener('resize', () => {
        Object.values(state.charts).forEach(chart => {
            if (chart && chart.resize) chart.resize();
        });
    });
}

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

async function apiGet(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        return null;
    }
}

async function apiPost(url, data = {}) {
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        return null;
    }
}

async function loadDashboard() {
    const data = await apiGet('/api/overview');
    if (data) {
        document.getElementById('deviceCount').textContent = data.device_count || 0;
        document.getElementById('qualityScore').textContent = data.avg_quality_score !== null ? data.avg_quality_score : '-';
        document.getElementById('alertCount').textContent = data.active_alerts || 0;
        document.getElementById('predictionCount').textContent = data.prediction_count || 0;
    }

    await loadDevices();
    updateMapChart();
    updateQualityChart();
    loadRecentAlerts();
}

async function loadDevices() {
    const devices = await apiGet('/api/devices');
    if (devices) {
        state.devices = devices;
        renderDeviceCards();
        updateDeviceSelects();
        updateMapChart();
    }
}

function updateDeviceSelects() {
    const waterSelect = document.getElementById('waterDeviceSelect');
    const trajSelect = document.getElementById('trajDeviceSelect');

    if (waterSelect) {
        const currentValue = waterSelect.value;
        waterSelect.innerHTML = '<option value="">全部设备</option>';
        state.devices.forEach(d => {
            waterSelect.innerHTML += `<option value="${d.device_id}">${d.name} (${d.device_id})</option>`;
        });
        waterSelect.value = currentValue;
    }

    if (trajSelect) {
        const currentValue = trajSelect.value;
        trajSelect.innerHTML = '<option value="">选择设备</option>';
        state.devices.filter(d => d.device_type === 'rov').forEach(d => {
            trajSelect.innerHTML += `<option value="${d.device_id}">${d.name} (${d.device_id})</option>`;
        });
        if (currentValue) {
            trajSelect.value = currentValue;
        } else if (state.devices.filter(d => d.device_type === 'rov').length > 0) {
            trajSelect.value = state.devices.filter(d => d.device_type === 'rov')[0].device_id;
        }
    }
}

function renderDeviceCards() {
    const grid = document.getElementById('devicesGrid');
    if (!grid) return;

    grid.innerHTML = state.devices.map(device => `
        <div class="device-card">
            <div class="device-header">
                <div>
                    <div class="device-name">${device.name}</div>
                    <div class="device-id">${device.device_id}</div>
                </div>
                <span class="device-type-badge ${device.device_type}">${typeNames[device.device_type] || device.device_type}</span>
            </div>
            <div class="device-status">
                <span class="status-indicator ${device.status === 'active' ? 'active' : ''}"></span>
                <span>${device.status === 'active' ? '在线' : '离线'}</span>
            </div>
            <div class="device-info">
                <div class="device-info-item">
                    <div class="label">纬度</div>
                    <div class="value">${device.latitude?.toFixed(4) || '-'}</div>
                </div>
                <div class="device-info-item">
                    <div class="label">经度</div>
                    <div class="value">${device.longitude?.toFixed(4) || '-'}</div>
                </div>
                <div class="device-info-item">
                    <div class="label">深度</div>
                    <div class="value">${device.depth?.toFixed(1) || 0} m</div>
                </div>
                <div class="device-info-item">
                    <div class="label">最后更新</div>
                    <div class="value">${formatTime(device.last_update)}</div>
                </div>
            </div>
        </div>
    `).join('');
}

function updateMapChart() {
    const chart = state.charts.map;
    if (!chart) return;

    const points = state.devices.map(d => ({
        name: d.name,
        value: [d.longitude, d.latitude, d.depth || 0],
        device_type: d.device_type,
        device_id: d.device_id
    }));

    const rovPoints = points.filter(p => p.device_type === 'rov');
    const buoyPoints = points.filter(p => p.device_type === 'buoy');
    const shorePoints = points.filter(p => p.device_type === 'shore');

    let minLon = 121.8, maxLon = 122.3;
    let minLat = 29.7, maxLat = 30.4;

    if (points.length > 0) {
        minLon = Math.min(...points.map(p => p.value[0])) - 0.05;
        maxLon = Math.max(...points.map(p => p.value[0])) + 0.05;
        minLat = Math.min(...points.map(p => p.value[1])) - 0.05;
        maxLat = Math.max(...points.map(p => p.value[1])) + 0.05;
    }

    const option = {
        tooltip: {
            trigger: 'item',
            formatter: params => {
                return `<strong>${params.name}</strong><br/>
                        类型: ${typeNames[params.data.device_type] || params.data.device_type}<br/>
                        经度: ${params.value[0]?.toFixed(4)}<br/>
                        纬度: ${params.value[1]?.toFixed(4)}<br/>
                        深度: ${params.value[2]?.toFixed(1)} m`;
            }
        },
        xAxis: {
            type: 'value',
            name: '经度',
            min: minLon,
            max: maxLon,
            axisLabel: { formatter: v => v.toFixed(2) }
        },
        yAxis: {
            type: 'value',
            name: '纬度',
            min: minLat,
            max: maxLat,
            axisLabel: { formatter: v => v.toFixed(2) }
        },
        series: [
            {
                name: '水下机器人',
                type: 'scatter',
                data: rovPoints,
                symbolSize: 15,
                itemStyle: { color: '#3b82f6' },
                emphasis: { scale: 1.5 }
            },
            {
                name: '浮标',
                type: 'scatter',
                data: buoyPoints,
                symbolSize: 18,
                symbol: 'diamond',
                itemStyle: { color: '#10b981' },
                emphasis: { scale: 1.5 }
            },
            {
                name: '岸基监测站',
                type: 'scatter',
                data: shorePoints,
                symbolSize: 20,
                symbol: 'triangle',
                itemStyle: { color: '#f59e0b' },
                emphasis: { scale: 1.5 }
            }
        ],
        legend: {
            data: ['水下机器人', '浮标', '岸基监测站'],
            bottom: 10,
            textStyle: { color: '#94a3b8' }
        },
        grid: {
            left: 60,
            right: 30,
            top: 30,
            bottom: 50
        }
    };

    chart.setOption(option);
}

async function updateQualityChart() {
    const metric = document.getElementById('qualityMetric')?.value || 'temperature';
    const data = await apiGet(`/api/water-quality?hours=6&limit=100`);
    const chart = state.charts.quality;

    if (!chart || !data || data.length === 0) {
        if (chart) {
            chart.setOption({
                title: { text: '暂无数据', left: 'center', top: 'center', textStyle: { color: '#64748b' } }
            });
        }
        return;
    }

    const byDevice = {};
    data.forEach(item => {
        if (!byDevice[item.device_id]) byDevice[item.device_id] = [];
        byDevice[item.device_id].push(item);
    });

    const series = Object.entries(byDevice).map(([deviceId, items]) => {
        items.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        return {
            name: deviceId,
            type: 'line',
            smooth: true,
            data: items.map(item => [item.timestamp, item[metric]]),
            showSymbol: false,
            lineStyle: { width: 2 }
        };
    });

    const option = {
        tooltip: {
            trigger: 'axis',
            formatter: params => {
                if (!params.length) return '';
                let html = `${formatTime(params[0].axisValue)}<br/>`;
                params.forEach(p => {
                    html += `${p.marker} ${p.seriesName}: ${p.value[1]?.toFixed(2)}<br/>`;
                });
                return html;
            }
        },
        xAxis: {
            type: 'time',
            axisLabel: { color: '#64748b' }
        },
        yAxis: {
            type: 'value',
            name: metricLabels[metric] || metric,
            axisLabel: { color: '#64748b' },
            nameTextStyle: { color: '#64748b' }
        },
        series: series,
        legend: {
            data: Object.keys(byDevice),
            bottom: 0,
            textStyle: { color: '#94a3b8' },
            type: 'scroll'
        },
        grid: {
            left: 60,
            right: 30,
            top: 20,
            bottom: 50
        }
    };

    chart.setOption(option, true);
}

async function loadRecentAlerts() {
    const alerts = await apiGet('/api/alerts?limit=5&acknowledged=false');
    const container = document.getElementById('alertsList');
    if (!container) return;

    if (!alerts || alerts.length === 0) {
        container.innerHTML = '<div style="text-align:center; color:#64748b; padding:20px;">暂无报警信息</div>';
        return;
    }

    container.innerHTML = alerts.map(alert => `
        <div class="alert-item ${alert.severity || 'info'}">
            <div class="alert-header">
                <span class="alert-title">${escapeHtml(alert.title)}</span>
                <span class="alert-severity ${alert.severity || 'info'}">${getSeverityLabel(alert.severity)}</span>
            </div>
            <div class="alert-message">${escapeHtml(alert.message || '')}</div>
            <div class="alert-time">${formatTime(alert.timestamp)}</div>
        </div>
    `).join('');
}

async function loadWaterQualityData() {
    const deviceId = document.getElementById('waterDeviceSelect')?.value || '';
    const hours = document.getElementById('waterTimeRange')?.value || 24;
    
    let url = `/api/water-quality?hours=${hours}&limit=500`;
    if (deviceId) url += `&device_id=${deviceId}`;
    
    const data = await apiGet(url);
    
    if (!data || data.length === 0) return;

    data.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    renderWaterQualityCharts(data);
    renderWaterQualityTable(data.slice(-100).reverse());
}

function renderWaterQualityCharts(data) {
    const timestamps = data.map(d => d.timestamp);

    const chartConfigs = [
        { id: 'temp', field: 'temperature', name: '水温', unit: '°C', color: '#ef4444' },
        { id: 'ph', field: 'ph', name: 'pH值', unit: '', color: '#8b5cf6' },
        { id: 'do', field: 'dissolved_oxygen', name: '溶解氧', unit: 'mg/L', color: '#3b82f6' },
        { id: 'chl', field: 'chlorophyll', name: '叶绿素', unit: 'μg/L', color: '#10b981' }
    ];

    chartConfigs.forEach(config => {
        const chart = state.charts[config.id];
        if (!chart) return;

        const byDevice = {};
        data.forEach(item => {
            if (!byDevice[item.device_id]) byDevice[item.device_id] = [];
            byDevice[item.device_id].push(item[config.field]);
        });

        const series = Object.entries(byDevice).map(([deviceId, values]) => ({
            name: deviceId,
            type: 'line',
            smooth: true,
            showSymbol: false,
            data: data.filter(d => d.device_id === deviceId).map(d => d[config.field])
        }));

        const option = {
            tooltip: { trigger: 'axis' },
            xAxis: {
                type: 'category',
                data: timestamps.map(t => formatTime(t, true)),
                axisLabel: { color: '#64748b', fontSize: 10, rotate: 45 }
            },
            yAxis: {
                type: 'value',
                name: `${config.name}(${config.unit})`,
                axisLabel: { color: '#64748b' },
                nameTextStyle: { color: '#64748b', fontSize: 12 }
            },
            series: series,
            legend: {
                data: Object.keys(byDevice),
                bottom: 0,
                textStyle: { color: '#94a3b8', fontSize: 11 },
                type: 'scroll'
            },
            grid: { left: 50, right: 20, top: 10, bottom: 40 }
        };

        chart.setOption(option, true);
    });

    const nutrientChart = state.charts.nutrient;
    if (nutrientChart) {
        const option = {
            tooltip: { trigger: 'axis' },
            legend: {
                data: ['磷酸盐', '硝酸盐'],
                textStyle: { color: '#94a3b8' },
                bottom: 0
            },
            xAxis: {
                type: 'category',
                data: timestamps.map(t => formatTime(t, true)),
                axisLabel: { color: '#64748b', fontSize: 10, rotate: 45 }
            },
            yAxis: {
                type: 'value',
                name: '浓度 (mg/L)',
                axisLabel: { color: '#64748b' },
                nameTextStyle: { color: '#64748b' }
            },
            series: [
                {
                    name: '磷酸盐',
                    type: 'line',
                    smooth: true,
                    showSymbol: false,
                    data: data.map(d => d.phosphate),
                    itemStyle: { color: '#f59e0b' }
                },
                {
                    name: '硝酸盐',
                    type: 'line',
                    smooth: true,
                    showSymbol: false,
                    data: data.map(d => d.nitrate),
                    itemStyle: { color: '#06b6d4' }
                }
            ],
            grid: { left: 60, right: 20, top: 20, bottom: 40 }
        };
        nutrientChart.setOption(option, true);
    }
}

function renderWaterQualityTable(data) {
    const tbody = document.querySelector('#waterQualityTable tbody');
    if (!tbody) return;

    tbody.innerHTML = data.map(item => `
        <tr>
            <td>${escapeHtml(item.device_id)}</td>
            <td>${formatTime(item.timestamp)}</td>
            <td>${item.temperature?.toFixed(2) || '-'}</td>
            <td>${item.ph?.toFixed(2) || '-'}</td>
            <td>${item.dissolved_oxygen?.toFixed(2) || '-'}</td>
            <td>${item.salinity?.toFixed(2) || '-'}</td>
            <td>${item.chlorophyll?.toFixed(2) || '-'}</td>
            <td><span class="status-badge-sm ${item.is_abnormal ? 'abnormal' : 'normal'}">${item.is_abnormal ? '异常' : '正常'}</span></td>
        </tr>
    `).join('');
}

async function loadCurrentData() {
    const data = await apiGet('/api/current?hours=24&limit=200');
    if (!data || data.length === 0) return;

    data.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    const speedChart = state.charts.currentSpeed;
    if (speedChart) {
        const byDevice = {};
        data.forEach(item => {
            if (!byDevice[item.device_id]) byDevice[item.device_id] = [];
        });

        const series = Object.keys(byDevice).map(deviceId => ({
            name: deviceId,
            type: 'line',
            smooth: true,
            showSymbol: false,
            data: data.filter(d => d.device_id === deviceId).map(d => d.current_speed)
        }));

        const option = {
            tooltip: { trigger: 'axis' },
            legend: { data: Object.keys(byDevice), textStyle: { color: '#94a3b8' }, bottom: 0, type: 'scroll' },
            xAxis: {
                type: 'category',
                data: data.map(d => formatTime(d.timestamp, true)),
                axisLabel: { color: '#64748b', fontSize: 10, rotate: 45 }
            },
            yAxis: { type: 'value', name: '流速 (m/s)', axisLabel: { color: '#64748b' }, nameTextStyle: { color: '#64748b' } },
            series: series,
            grid: { left: 60, right: 20, top: 20, bottom: 40 }
        };
        speedChart.setOption(option, true);
    }

    const dirChart = state.charts.currentDir;
    if (dirChart && data.length > 0) {
        const latestByDevice = {};
        [...data].reverse().forEach(item => {
            if (!latestByDevice[item.device_id]) {
                latestByDevice[item.device_id] = item;
            }
        });

        const dirData = Object.entries(latestByDevice).map(([id, item]) => ({
            name: id,
            value: item.current_direction
        }));

        const option = {
            tooltip: {
                formatter: params => `${params.name}: ${params.value}°`
            },
            series: [{
                type: 'pie',
                radius: ['40%', '70%'],
                data: dirData.map(d => ({
                    name: d.name,
                    value: d.value,
                    itemStyle: { color: getColorByName(d.name) }
                })),
                label: { color: '#94a3b8', formatter: '{b}: {c}°' }
            }]
        };
        dirChart.setOption(option, true);
    }

    const waveChart = state.charts.wave;
    if (waveChart) {
        const byDevice = {};
        data.forEach(item => {
            if (!byDevice[item.device_id]) byDevice[item.device_id] = [];
        });

        const series = Object.keys(byDevice).map(deviceId => ({
            name: deviceId,
            type: 'line',
            smooth: true,
            showSymbol: false,
            data: data.filter(d => d.device_id === deviceId).map(d => d.wave_height)
        }));

        const option = {
            tooltip: { trigger: 'axis' },
            legend: { data: Object.keys(byDevice), textStyle: { color: '#94a3b8' }, bottom: 0, type: 'scroll' },
            xAxis: {
                type: 'category',
                data: data.map(d => formatTime(d.timestamp, true)),
                axisLabel: { color: '#64748b', fontSize: 10, rotate: 45 }
            },
            yAxis: { type: 'value', name: '浪高 (m)', axisLabel: { color: '#64748b' }, nameTextStyle: { color: '#64748b' } },
            series: series,
            grid: { left: 60, right: 20, top: 20, bottom: 40 }
        };
        waveChart.setOption(option, true);
    }

    const windChart = state.charts.wind;
    if (windChart && data.length > 0) {
        const latestByDevice = {};
        [...data].reverse().forEach(item => {
            if (!latestByDevice[item.device_id]) {
                latestByDevice[item.device_id] = item;
            }
        });

        const windData = Object.entries(latestByDevice).map(([id, item]) => ({
            name: id,
            speed: item.wind_speed,
            direction: item.wind_direction
        }));

        const option = {
            tooltip: {
                formatter: params => {
                    const d = windData.find(w => w.name === params.name);
                    return `${params.name}<br/>风速: ${d?.speed?.toFixed(1)} m/s<br/>风向: ${d?.direction?.toFixed(0)}°`;
                }
            },
            polar: { radius: '70%' },
            radiusAxis: {
                type: 'value',
                max: 20,
                axisLabel: { color: '#64748b' }
            },
            angleAxis: {
                type: 'value',
                startAngle: 90,
                clockwise: false,
                axisLabel: { color: '#64748b', formatter: '{value}°' }
            },
            series: [{
                type: 'scatter',
                coordinateSystem: 'polar',
                data: windData.map(w => ({
                    name: w.name,
                    value: [w.direction, w.speed]
                })),
                symbolSize: 12,
                itemStyle: { color: '#3b82f6' }
            }]
        };
        windChart.setOption(option, true);
    }
}

async function loadTrajectoryDevices() {
    const devices = state.devices.filter(d => d.device_type === 'rov');
    const select = document.getElementById('trajDeviceSelect');
    if (!select) return;

    const currentValue = select.value;
    select.innerHTML = '<option value="">选择设备</option>';
    devices.forEach(d => {
        select.innerHTML += `<option value="${d.device_id}">${d.name} (${d.device_id})</option>`;
    });

    if (currentValue && devices.some(d => d.device_id === currentValue)) {
        select.value = currentValue;
    } else if (devices.length > 0) {
        select.value = devices[0].device_id;
    }
}

async function loadTrajectoryData() {
    const deviceId = document.getElementById('trajDeviceSelect')?.value;
    const hours = document.getElementById('trajTimeRange')?.value || 6;

    if (!deviceId) return;

    const data = await apiGet(`/api/trajectory?device_id=${deviceId}&hours=${hours}&limit=500`);
    if (!data || data.length === 0) return;

    renderTrajectoryChart(data);
    renderDepthChart(data);
    renderSpeedChart(data);
}

function renderTrajectoryChart(data) {
    const chart = state.charts.trajectory;
    if (!chart) return;

    const points = data.map(d => [d.longitude, d.latitude, d.depth]);

    let minLon = Math.min(...points.map(p => p[0])) - 0.01;
    let maxLon = Math.max(...points.map(p => p[0])) + 0.01;
    let minLat = Math.min(...points.map(p => p[1])) - 0.01;
    let maxLat = Math.max(...points.map(p => p[1])) + 0.01;

    const option = {
        tooltip: {
            formatter: params => {
                return `经度: ${params.value[0]?.toFixed(5)}<br/>
                        纬度: ${params.value[1]?.toFixed(5)}<br/>
                        深度: ${params.value[2]?.toFixed(2)} m`;
            }
        },
        xAxis: {
            type: 'value',
            name: '经度',
            min: minLon,
            max: maxLon,
            axisLabel: { color: '#64748b', formatter: v => v.toFixed(3) },
            nameTextStyle: { color: '#64748b' }
        },
        yAxis: {
            type: 'value',
            name: '纬度',
            min: minLat,
            max: maxLat,
            axisLabel: { color: '#64748b', formatter: v => v.toFixed(3) },
            nameTextStyle: { color: '#64748b' }
        },
        series: [
            {
                name: '轨迹',
                type: 'line',
                data: points,
                smooth: false,
                showSymbol: false,
                lineStyle: { color: '#3b82f6', width: 2 },
                areaStyle: { color: 'rgba(59, 130, 246, 0.1)' }
            },
            {
                name: '起点',
                type: 'scatter',
                data: [points[0]],
                symbolSize: 12,
                itemStyle: { color: '#10b981' }
            },
            {
                name: '终点',
                type: 'scatter',
                data: [points[points.length - 1]],
                symbolSize: 12,
                itemStyle: { color: '#ef4444' }
            }
        ],
        legend: {
            data: ['轨迹', '起点', '终点'],
            bottom: 0,
            textStyle: { color: '#94a3b8' }
        },
        grid: {
            left: 60,
            right: 30,
            top: 20,
            bottom: 50
        }
    };

    chart.setOption(option, true);
}

function renderDepthChart(data) {
    const chart = state.charts.depth;
    if (!chart) return;

    const option = {
        tooltip: { trigger: 'axis' },
        xAxis: {
            type: 'category',
            data: data.map(d => formatTime(d.timestamp, true)),
            axisLabel: { color: '#64748b', fontSize: 10, rotate: 45 }
        },
        yAxis: {
            type: 'value',
            name: '深度 (m)',
            inverse: true,
            axisLabel: { color: '#64748b' },
            nameTextStyle: { color: '#64748b' }
        },
        series: [{
            type: 'line',
            data: data.map(d => d.depth),
            smooth: true,
            showSymbol: false,
            areaStyle: { color: 'rgba(59, 130, 246, 0.3)' },
            lineStyle: { color: '#3b82f6' }
        }],
        grid: { left: 50, right: 20, top: 10, bottom: 40 }
    };

    chart.setOption(option, true);
}

function renderSpeedChart(data) {
    const chart = state.charts.speed;
    if (!chart) return;

    const option = {
        tooltip: { trigger: 'axis' },
        xAxis: {
            type: 'category',
            data: data.map(d => formatTime(d.timestamp, true)),
            axisLabel: { color: '#64748b', fontSize: 10, rotate: 45 }
        },
        yAxis: {
            type: 'value',
            name: '速度 (节)',
            axisLabel: { color: '#64748b' },
            nameTextStyle: { color: '#64748b' }
        },
        series: [{
            type: 'line',
            data: data.map(d => d.speed),
            smooth: true,
            showSymbol: false,
            lineStyle: { color: '#10b981' },
            areaStyle: { color: 'rgba(16, 185, 129, 0.3)' }
        }],
        grid: { left: 50, right: 20, top: 10, bottom: 40 }
    };

    chart.setOption(option, true);
}

async function loadAlerts() {
    const filter = document.getElementById('alertFilter')?.value;
    let url = '/api/alerts?limit=100';
    if (filter !== undefined && filter !== '') {
        url += `&acknowledged=${filter}`;
    }

    const alerts = await apiGet(url);
    const container = document.getElementById('alertListFull');
    if (!container) return;

    if (!alerts || alerts.length === 0) {
        container.innerHTML = '<div style="text-align:center; color:#64748b; padding:40px;">暂无报警记录</div>';
        return;
    }

    container.innerHTML = alerts.map(alert => `
        <div class="alert-item ${alert.severity || 'info'}">
            <div class="alert-header">
                <span class="alert-title">${escapeHtml(alert.title)}</span>
                <span class="alert-severity ${alert.severity || 'info'}">${getSeverityLabel(alert.severity)}</span>
            </div>
            <div class="alert-message">${escapeHtml(alert.message || '')}</div>
            <div class="alert-time">
                ${formatTime(alert.timestamp)}
                ${alert.device_id ? ` | 设备: ${escapeHtml(alert.device_id)}` : ''}
            </div>
            ${!alert.is_acknowledged ? `
                <button class="alert-ack-btn" onclick="acknowledgeAlert(${alert.id})">确认处理</button>
            ` : `
                <button class="alert-ack-btn acknowledged" disabled>已确认</button>
            `}
        </div>
    `).join('');
}

async function acknowledgeAlert(alertId) {
    const result = await apiPost(`/api/alerts/${alertId}/acknowledge`);
    if (result) {
        loadAlerts();
        loadDashboard();
    }
}

async function loadPredictions() {
    const predictions = await apiGet('/api/predictions?limit=20&type=red_tide');
    const grid = document.getElementById('predictionsGrid');
    if (!grid) return;

    if (!predictions || predictions.length === 0) {
        grid.innerHTML = '<div style="text-align:center; color:#64748b; padding:40px; grid-column: 1/-1;">暂无预测数据</div>';
        return;
    }

    grid.innerHTML = predictions.map(pred => `
        <div class="prediction-card">
            <div class="prediction-header">
                <span class="prediction-type">${getPredictionTypeName(pred.prediction_type)}</span>
                <span class="prediction-probability ${pred.severity || 'low'}">${(pred.probability * 100).toFixed(1)}%</span>
            </div>
            <span class="prediction-severity ${pred.severity || 'low'}">${getSeverityLabel(pred.severity)}</span>
            <div class="prediction-desc">${escapeHtml(pred.description || '')}</div>
            <div class="prediction-meta">
                <span>预测时间: ${formatTime(pred.predicted_time)}</span>
                <span>置信度: ${(pred.confidence * 100).toFixed(0)}%</span>
            </div>
            <div class="prediction-meta">
                <span>位置: ${pred.latitude?.toFixed(4)}, ${pred.longitude?.toFixed(4)}</span>
                <span>影响范围: ${pred.radius_km?.toFixed(2)} km</span>
            </div>
        </div>
    `).join('');

    updateRedTideChart(predictions);
}

function updateRedTideChart(predictions) {
    const chart = state.charts.redTide;
    if (!chart || !predictions || predictions.length === 0) return;

    const sorted = [...predictions].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    const option = {
        tooltip: {
            trigger: 'axis',
            formatter: params => {
                if (!params.length) return '';
                return `${formatTime(params[0].axisValue)}<br/>概率: ${params[0].value?.toFixed(1)}%`;
            }
        },
        xAxis: {
            type: 'category',
            data: sorted.map(p => formatTime(p.timestamp, true)),
            axisLabel: { color: '#64748b', fontSize: 10, rotate: 45 }
        },
        yAxis: {
            type: 'value',
            name: '赤潮概率 (%)',
            max: 100,
            axisLabel: { color: '#64748b' },
            nameTextStyle: { color: '#64748b' }
        },
        series: [{
            type: 'line',
            data: sorted.map(p => p.probability * 100),
            smooth: true,
            showSymbol: true,
            symbolSize: 8,
            lineStyle: { color: '#ef4444', width: 2 },
            itemStyle: { color: '#ef4444' },
            areaStyle: {
                color: {
                    type: 'linear',
                    x: 0, y: 0, x2: 0, y2: 1,
                    colorStops: [
                        { offset: 0, color: 'rgba(239, 68, 68, 0.5)' },
                        { offset: 1, color: 'rgba(239, 68, 68, 0.05)' }
                    ]
                }
            },
            markLine: {
                data: [{ yAxis: 60, name: '警戒线', lineStyle: { color: '#f59e0b', type: 'dashed' } }],
                label: { color: '#f59e0b', formatter: '警戒线' }
            }
        }],
        grid: { left: 60, right: 20, top: 30, bottom: 40 }
    };

    chart.setOption(option, true);
}

function startAutoRefresh() {
    if (state.refreshInterval) clearInterval(state.refreshInterval);
    state.refreshInterval = setInterval(() => {
        const activeTab = document.querySelector('.nav-tab.active')?.dataset.tab;
        if (activeTab === 'dashboard') {
            loadDashboard();
        } else if (activeTab === 'alerts') {
            loadAlerts();
        } else if (activeTab === 'devices') {
            loadDevices();
        }
    }, 10000);
}

function formatTime(timestamp, short = false) {
    if (!timestamp) return '-';
    try {
        const date = new Date(timestamp);
        if (short) {
            return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
        }
        return date.toLocaleString('zh-CN', {
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    } catch {
        return '-';
    }
}

function getSeverityLabel(severity) {
    const labels = {
        critical: '严重',
        high: '高',
        medium: '中等',
        warning: '警告',
        low: '低',
        info: '信息',
        normal: '正常'
    };
    return labels[severity] || severity || '-';
}

function getPredictionTypeName(type) {
    const names = {
        red_tide: '赤潮预警',
        oil_spill: '溢油预警',
        storm_surge: '风暴潮预警'
    };
    return names[type] || type;
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getColorByName(name) {
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
}
