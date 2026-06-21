let map = null;
let pipelineLayers = {};
let sensorMarkers = {};
let alarmMarkers = {};
let settlementMarkers = {};
let robotMarkers = {};
let pipelinesVisible = true;

function initMap() {
    map = L.map('map', {
        center: [39.912, 116.403],
        zoom: 14,
        zoomControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);

    initMapLayer();
}

function initMapLayer() {
    if (typeof pipelines !== 'undefined' && pipelines.length > 0) {
        updateMapPipelines();
    }

    if (typeof sensors !== 'undefined' && sensors.length > 0) {
        updateMapSensors();
    }

    if (typeof alarms !== 'undefined' && alarms.length > 0) {
        updateMapAlarms();
    }

    if (typeof settlementPoints !== 'undefined' && settlementPoints.length > 0) {
        updateMapSettlement();
    }

    if (typeof robots !== 'undefined' && robots.length > 0) {
        updateMapRobots();
    }
}

function getPipelineColor(type) {
    const colors = {
        gas: '#ff6b35',
        water: '#00b4d8',
        communication: '#9d4edd',
        power: '#ffd60a'
    };
    return colors[type] || '#666';
}

function updateMapPipelines() {
    if (!map) return;

    for (const id in pipelineLayers) {
        map.removeLayer(pipelineLayers[id]);
    }
    pipelineLayers = {};

    pipelines.forEach(pipeline => {
        try {
            const coords = JSON.parse(pipeline.coordinates);
            const latlngs = coords.map(coord => [coord[1], coord[0]]);

            const color = getPipelineColor(pipeline.type);

            const polyline = L.polyline(latlngs, {
                color: color,
                weight: 5,
                opacity: 0.8,
                smoothFactor: 1
            }).addTo(map);

            polyline.bindPopup(`
                <div style="color: #333;">
                    <h4 style="margin: 0 0 8px 0;">${pipeline.name}</h4>
                    <p style="margin: 4px 0;">类型: ${getPipelineTypeName(pipeline.type)}</p>
                    <p style="margin: 4px 0;">长度: ${pipeline.length} 米</p>
                    <p style="margin: 4px 0;">深度: ${pipeline.depth} 米</p>
                    <p style="margin: 4px 0;">直径: ${pipeline.diameter} 米</p>
                    <p style="margin: 4px 0;">状态: ${pipeline.status === 'normal' ? '正常' : '异常'}</p>
                </div>
            `);

            pipelineLayers[pipeline.id] = polyline;
        } catch (e) {
            console.error('解析管线坐标失败:', e);
        }
    });
}

function getPipelineTypeName(type) {
    const names = {
        gas: '燃气',
        water: '供水',
        communication: '通信',
        power: '电力'
    };
    return names[type] || type;
}

function updateMapSensors() {
    if (!map) return;

    for (const id in sensorMarkers) {
        map.removeLayer(sensorMarkers[id]);
    }
    sensorMarkers = {};

    sensors.forEach(sensor => {
        if (!sensor.latitude || !sensor.longitude) return;

        const sensorIcon = L.divIcon({
            className: 'sensor-marker',
            html: `<div style="
                width: 12px;
                height: 12px;
                background: #00ff88;
                border-radius: 50%;
                border: 2px solid #fff;
                box-shadow: 0 0 8px rgba(0, 255, 136, 0.8);
            "></div>`,
            iconSize: [12, 12],
            iconAnchor: [6, 6]
        });

        const marker = L.marker([sensor.latitude, sensor.longitude], { icon: sensorIcon })
            .addTo(map);

        marker.bindPopup(`
            <div style="color: #333;">
                <h4 style="margin: 0 0 8px 0;">${sensor.name}</h4>
                <p style="margin: 4px 0;">类型: ${getSensorTypeName(sensor.type)}</p>
                <p style="margin: 4px 0;">数值: ${sensor.last_reading ? sensor.last_reading.toFixed(2) : '--'} ${getSensorUnit(sensor.type)}</p>
                <p style="margin: 4px 0;">状态: ${sensor.status === 'online' ? '在线' : '离线'}</p>
            </div>
        `);

        sensorMarkers[sensor.id] = marker;
    });
}

function updateMapAlarms() {
    if (!map) return;

    for (const id in alarmMarkers) {
        map.removeLayer(alarmMarkers[id]);
    }
    alarmMarkers = {};

    const activeAlarms = alarms.filter(a => a.status === 'active');

    activeAlarms.forEach(alarm => {
        if (!alarm.latitude || !alarm.longitude) return;

        const color = alarm.level === 'critical' ? '#ff4d4f' : '#ffc107';

        const alarmIcon = L.divIcon({
            className: 'alarm-marker',
            html: `<div style="
                width: 20px;
                height: 20px;
                background: ${color};
                border-radius: 50%;
                border: 3px solid #fff;
                box-shadow: 0 0 15px ${color};
                animation: alarm-pulse 1.5s infinite;
            "></div>
            <style>
                @keyframes alarm-pulse {
                    0% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.3); opacity: 0.7; }
                    100% { transform: scale(1); opacity: 1; }
                }
            </style>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        const marker = L.marker([alarm.latitude, alarm.longitude], { icon: alarmIcon })
            .addTo(map);

        marker.bindPopup(`
            <div style="color: #333;">
                <h4 style="margin: 0 0 8px 0; color: ${color};">${alarm.title}</h4>
                <p style="margin: 4px 0;">级别: ${getAlarmLevelText(alarm.level)}</p>
                <p style="margin: 4px 0;">位置: ${alarm.location || '未知'}</p>
                <p style="margin: 4px 0;">时间: ${formatTime(alarm.created_at)}</p>
                <button onclick="showAlarmDetail('${alarm.id}')" style="
                    margin-top: 8px;
                    padding: 4px 12px;
                    background: ${color};
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                ">查看详情</button>
            </div>
        `);

        alarmMarkers[alarm.id] = marker;
    });
}

function addAlarmMarker(alarm) {
    if (!map || !alarm.latitude || !alarm.longitude) return;

    const color = alarm.level === 'critical' ? '#ff4d4f' : '#ffc107';

    const alarmIcon = L.divIcon({
        className: 'alarm-marker',
        html: `<div style="
            width: 20px;
            height: 20px;
            background: ${color};
            border-radius: 50%;
            border: 3px solid #fff;
            box-shadow: 0 0 15px ${color};
            animation: alarm-pulse 1.5s infinite;
        "></div>
        <style>
            @keyframes alarm-pulse {
                0% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.3); opacity: 0.7; }
                100% { transform: scale(1); opacity: 1; }
            }
        </style>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });

    const marker = L.marker([alarm.latitude, alarm.longitude], { icon: alarmIcon })
        .addTo(map);

    marker.bindPopup(`
        <div style="color: #333;">
            <h4 style="margin: 0 0 8px 0; color: ${color};">${alarm.title}</h4>
            <p style="margin: 4px 0;">级别: ${getAlarmLevelText(alarm.level)}</p>
            <p style="margin: 4px 0;">位置: ${alarm.location || '未知'}</p>
            <p style="margin: 4px 0;">时间: ${formatTime(alarm.created_at)}</p>
        </div>
    `);

    alarmMarkers[alarm.id] = marker;
}

function updateMapSettlement() {
    if (!map) return;

    for (const id in settlementMarkers) {
        map.removeLayer(settlementMarkers[id]);
    }
    settlementMarkers = {};

    settlementPoints.forEach(point => {
        if (!point.latitude || !point.longitude) return;

        const color = point.current_value > 50 ? '#ff4d4f' :
                      point.current_value > 30 ? '#ffc107' : '#00d4ff';

        const settlementIcon = L.divIcon({
            className: 'settlement-marker',
            html: `<div style="
                width: 14px;
                height: 14px;
                background: ${color};
                border: 2px solid #fff;
                transform: rotate(45deg);
                box-shadow: 0 0 6px ${color};
            "></div>`,
            iconSize: [14, 14],
            iconAnchor: [7, 7]
        });

        const marker = L.marker([point.latitude, point.longitude], { icon: settlementIcon })
            .addTo(map);

        marker.bindPopup(`
            <div style="color: #333;">
                <h4 style="margin: 0 0 8px 0;">${point.name}</h4>
                <p style="margin: 4px 0;">位置: ${point.location || '未知'}</p>
                <p style="margin: 4px 0;">沉降值: ${point.current_value.toFixed(1)} mm</p>
                <p style="margin: 4px 0;">趋势: ${getTrendText(point.trend)}</p>
            </div>
        `);

        settlementMarkers[point.id] = marker;
    });
}

function updateMapRobots() {
    if (!map) return;

    for (const id in robotMarkers) {
        map.removeLayer(robotMarkers[id]);
    }
    robotMarkers = {};

    robots.forEach(robot => {
        if (!robot.latitude || !robot.longitude) return;

        const robotIcon = L.divIcon({
            className: 'robot-marker',
            html: `<div style="
                width: 24px;
                height: 24px;
                background: #ffd60a;
                border-radius: 50%;
                border: 3px solid #fff;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                box-shadow: 0 0 10px rgba(255, 214, 10, 0.8);
            ">🤖</div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });

        const marker = L.marker([robot.latitude, robot.longitude], { icon: robotIcon })
            .addTo(map);

        marker.bindPopup(`
            <div style="color: #333;">
                <h4 style="margin: 0 0 8px 0;">${robot.name}</h4>
                <p style="margin: 4px 0;">状态: ${getRobotStatusText(robot.status)}</p>
                <p style="margin: 4px 0;">电量: ${robot.battery.toFixed(0)}%</p>
                <p style="margin: 4px 0;">速度: ${robot.speed ? robot.speed.toFixed(1) : '0'} m/s</p>
                <p style="margin: 4px 0;">位置: ${robot.current_location || '--'}</p>
            </div>
        `);

        robotMarkers[robot.id] = marker;
    });
}

function togglePipelines() {
    if (!map) return;

    pipelinesVisible = !pipelinesVisible;

    for (const id in pipelineLayers) {
        if (pipelinesVisible) {
            pipelineLayers[id].addTo(map);
        } else {
            map.removeLayer(pipelineLayers[id]);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (typeof L !== 'undefined') {
        initMap();
    }
});
