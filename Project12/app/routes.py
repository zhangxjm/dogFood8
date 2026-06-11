import json
from datetime import datetime, timedelta
from flask import Blueprint, render_template, request, jsonify
from sqlalchemy import desc, func

from app.models import (
    db, SensorDevice, WaterQualityData, CurrentData,
    TrajectoryData, AlertRecord, DisasterPrediction, SystemStatus
)

main_bp = Blueprint('main', __name__)
api_bp = Blueprint('api', __name__)


@main_bp.route('/')
def index():
    return render_template('index.html')


@api_bp.route('/overview')
def overview():
    device_count = SensorDevice.query.filter_by(status='active').count()
    active_alerts = AlertRecord.query.filter_by(is_acknowledged=False).count()
    predictions = DisasterPrediction.query.order_by(desc(DisasterPrediction.timestamp)).limit(5).all()
    
    latest_water = WaterQualityData.query.order_by(desc(WaterQualityData.timestamp)).first()
    avg_quality_score = None
    if latest_water:
        recent = WaterQualityData.query.order_by(desc(WaterQualityData.timestamp)).limit(20).all()
        if recent:
            scores = []
            for r in recent:
                score = _calculate_quick_score(r)
                if score is not None:
                    scores.append(score)
            if scores:
                avg_quality_score = sum(scores) / len(scores)
    
    return jsonify({
        'device_count': device_count,
        'active_alerts': active_alerts,
        'avg_quality_score': round(avg_quality_score, 2) if avg_quality_score else None,
        'prediction_count': len(predictions),
        'predictions': [p.to_dict() for p in predictions]
    })


def _calculate_quick_score(record):
    score = 100
    if record.temperature is not None:
        if record.temperature < 5 or record.temperature > 30:
            score -= 20
    if record.dissolved_oxygen is not None:
        if record.dissolved_oxygen < 5:
            score -= 30
        elif record.dissolved_oxygen < 6:
            score -= 15
    return max(0, score)


@api_bp.route('/devices')
def get_devices():
    devices = SensorDevice.query.all()
    return jsonify([d.to_dict() for d in devices])


@api_bp.route('/devices/<device_id>')
def get_device(device_id):
    device = SensorDevice.query.filter_by(device_id=device_id).first()
    if not device:
        return jsonify({'error': 'Device not found'}), 404
    return jsonify(device.to_dict())


@api_bp.route('/water-quality')
def get_water_quality():
    device_id = request.args.get('device_id')
    limit = request.args.get('limit', 100, type=int)
    hours = request.args.get('hours', type=int)
    
    query = WaterQualityData.query
    
    if device_id:
        query = query.filter_by(device_id=device_id)
    
    if hours:
        since = datetime.utcnow() - timedelta(hours=hours)
        query = query.filter(WaterQualityData.timestamp >= since)
    
    query = query.order_by(desc(WaterQualityData.timestamp)).limit(limit)
    data = query.all()
    
    return jsonify([d.to_dict() for d in data])


@api_bp.route('/water-quality/latest')
def get_latest_water_quality():
    device_id = request.args.get('device_id')
    
    if device_id:
        data = WaterQualityData.query.filter_by(device_id=device_id).order_by(desc(WaterQualityData.timestamp)).first()
        if data:
            return jsonify(data.to_dict())
        return jsonify({}), 404
    
    devices = SensorDevice.query.all()
    result = {}
    for device in devices:
        latest = WaterQualityData.query.filter_by(device_id=device.device_id).order_by(desc(WaterQualityData.timestamp)).first()
        if latest:
            result[device.device_id] = latest.to_dict()
    
    return jsonify(result)


@api_bp.route('/current')
def get_current_data():
    device_id = request.args.get('device_id')
    limit = request.args.get('limit', 100, type=int)
    hours = request.args.get('hours', type=int)
    
    query = CurrentData.query
    
    if device_id:
        query = query.filter_by(device_id=device_id)
    
    if hours:
        since = datetime.utcnow() - timedelta(hours=hours)
        query = query.filter(CurrentData.timestamp >= since)
    
    query = query.order_by(desc(CurrentData.timestamp)).limit(limit)
    data = query.all()
    
    return jsonify([d.to_dict() for d in data])


@api_bp.route('/current/latest')
def get_latest_current_data():
    devices = SensorDevice.query.filter(SensorDevice.device_type.in_(['buoy', 'shore'])).all()
    result = {}
    for device in devices:
        latest = CurrentData.query.filter_by(device_id=device.device_id).order_by(desc(CurrentData.timestamp)).first()
        if latest:
            result[device.device_id] = latest.to_dict()
    return jsonify(result)


@api_bp.route('/trajectory')
def get_trajectory():
    device_id = request.args.get('device_id')
    limit = request.args.get('limit', 200, type=int)
    hours = request.args.get('hours', type=int)
    
    if not device_id:
        return jsonify({'error': 'device_id is required'}), 400
    
    query = TrajectoryData.query.filter_by(device_id=device_id)
    
    if hours:
        since = datetime.utcnow() - timedelta(hours=hours)
        query = query.filter(TrajectoryData.timestamp >= since)
    
    query = query.order_by(desc(TrajectoryData.timestamp)).limit(limit)
    data = query.all()
    
    return jsonify([d.to_dict() for d in reversed(data)])


@api_bp.route('/trajectory/all')
def get_all_trajectories():
    hours = request.args.get('hours', 1, type=int)
    limit = request.args.get('limit', 50, type=int)
    
    devices = SensorDevice.query.filter(SensorDevice.device_type == 'rov').all()
    result = {}
    
    for device in devices:
        since = datetime.utcnow() - timedelta(hours=hours)
        data = TrajectoryData.query.filter_by(
            device_id=device.device_id
        ).filter(
            TrajectoryData.timestamp >= since
        ).order_by(desc(TrajectoryData.timestamp)).limit(limit).all()
        
        result[device.device_id] = {
            'device_name': device.name,
            'points': [d.to_dict() for d in reversed(data)]
        }
    
    return jsonify(result)


@api_bp.route('/alerts')
def get_alerts():
    limit = request.args.get('limit', 50, type=int)
    acknowledged = request.args.get('acknowledged')
    
    query = AlertRecord.query
    
    if acknowledged is not None:
        query = query.filter_by(is_acknowledged=acknowledged.lower() == 'true')
    
    query = query.order_by(desc(AlertRecord.timestamp)).limit(limit)
    alerts = query.all()
    
    return jsonify([a.to_dict() for a in alerts])


@api_bp.route('/alerts/<alert_id>/acknowledge', methods=['POST'])
def acknowledge_alert(alert_id):
    alert = AlertRecord.query.get(alert_id)
    if not alert:
        return jsonify({'error': 'Alert not found'}), 404
    
    alert.is_acknowledged = True
    alert.acknowledged_at = datetime.utcnow()
    db.session.commit()
    
    return jsonify(alert.to_dict())


@api_bp.route('/predictions')
def get_predictions():
    limit = request.args.get('limit', 20, type=int)
    prediction_type = request.args.get('type')
    
    query = DisasterPrediction.query
    
    if prediction_type:
        query = query.filter_by(prediction_type=prediction_type)
    
    query = query.order_by(desc(DisasterPrediction.timestamp)).limit(limit)
    predictions = query.all()
    
    return jsonify([p.to_dict() for p in predictions])


@api_bp.route('/statistics/water-quality')
def water_quality_statistics():
    hours = request.args.get('hours', 24, type=int)
    device_id = request.args.get('device_id')
    
    since = datetime.utcnow() - timedelta(hours=hours)
    query = WaterQualityData.query.filter(WaterQualityData.timestamp >= since)
    
    if device_id:
        query = query.filter_by(device_id=device_id)
    
    data = query.all()
    
    if not data:
        return jsonify({'error': 'No data available'}), 404
    
    fields = ['temperature', 'salinity', 'ph', 'dissolved_oxygen', 'turbidity', 
              'conductivity', 'phosphate', 'nitrate', 'chlorophyll']
    
    stats = {}
    for field in fields:
        values = [getattr(d, field) for d in data if getattr(d, field) is not None]
        if values:
            stats[field] = {
                'min': min(values),
                'max': max(values),
                'avg': sum(values) / len(values),
                'count': len(values)
            }
    
    return jsonify({
        'hours': hours,
        'device_id': device_id,
        'data_points': len(data),
        'statistics': stats
    })


@api_bp.route('/heatmap')
def get_heatmap():
    hours = request.args.get('hours', 1, type=int)
    metric = request.args.get('metric', 'chlorophyll')
    
    since = datetime.utcnow() - timedelta(hours=hours)
    
    subq = db.session.query(
        WaterQualityData.device_id,
        func.max(WaterQualityData.timestamp).label('max_ts')
    ).filter(
        WaterQualityData.timestamp >= since
    ).group_by(WaterQualityData.device_id).subquery()
    
    data = WaterQualityData.query.join(
        subq,
        (WaterQualityData.device_id == subq.c.device_id) &
        (WaterQualityData.timestamp == subq.c.max_ts)
    ).all()
    
    heatmap_data = []
    for d in data:
        value = getattr(d, metric, None)
        if value is not None and d.latitude is not None and d.longitude is not None:
            heatmap_data.append({
                'latitude': d.latitude,
                'longitude': d.longitude,
                'value': float(value),
                'device_id': d.device_id
            })
    
    return jsonify({
        'metric': metric,
        'hours': hours,
        'points': heatmap_data
    })


@api_bp.route('/system/status')
def system_status():
    components = SystemStatus.query.all()
    return jsonify({
        'components': [c.to_dict() for c in components]
    })
