import os
import sys
import time
import threading
import signal

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import Config
from app import create_app
from app.models import db, SystemStatus
from core.gpu_processor import GPUDataProcessor
from core.anomaly_detector import AnomalyDetector
from core.disaster_predictor import DisasterPredictor
from core.zmq_handler import ZMQDataProcessor, ZMQPublisher, ZMQSubscriber
from simulator.data_simulator import DataSimulator

app = create_app()
gpu_processor = GPUDataProcessor()
anomaly_detector = AnomalyDetector()
disaster_predictor = DisasterPredictor()
data_simulator = DataSimulator()
zmq_publisher = None
zmq_processor = None
zmq_subscriber = None

water_quality_buffer = []
current_buffer = []
last_prediction_time = 0
prediction_interval = 30
running = True


def severity_to_chinese(severity):
    labels = {
        'critical': '严重',
        'high': '高',
        'medium': '中等',
        'warning': '警告',
        'low': '低',
        'info': '信息',
        'normal': '正常'
    }
    return labels.get(severity, severity)


def update_system_status(component, status):
    with app.app_context():
        record = SystemStatus.query.filter_by(component=component).first()
        if not record:
            record = SystemStatus(component=component)
            db.session.add(record)
        record.status = status
        record.last_heartbeat = __import__('datetime').datetime.utcnow()
        db.session.commit()


def process_water_quality(data):
    from datetime import datetime
    from app.models import WaterQualityData, AlertRecord, SensorDevice
    
    with app.app_context():
        anomaly_result = anomaly_detector.detect_water_quality_anomalies(data)
        processed_list = gpu_processor.process_water_quality_data([data])
        
        record = WaterQualityData(
            device_id=data.get('device_id'),
            timestamp=datetime.fromisoformat(data['timestamp']) if data.get('timestamp') else datetime.utcnow(),
            temperature=data.get('temperature'),
            salinity=data.get('salinity'),
            ph=data.get('ph'),
            dissolved_oxygen=data.get('dissolved_oxygen'),
            turbidity=data.get('turbidity'),
            conductivity=data.get('conductivity'),
            phosphate=data.get('phosphate'),
            nitrate=data.get('nitrate'),
            chlorophyll=data.get('chlorophyll'),
            depth=data.get('depth', 0.0),
            latitude=data.get('latitude'),
            longitude=data.get('longitude'),
            is_abnormal=anomaly_result['is_abnormal'],
            abnormal_reason=anomaly_result.get('abnormal_reason'),
            processed=True
        )
        db.session.add(record)
        
        if anomaly_result['is_abnormal']:
            alert = AlertRecord(
                alert_type='water_quality_anomaly',
                severity=anomaly_result.get('severity', 'warning'),
                device_id=data.get('device_id'),
                title=f"水质异常报警 - {data.get('device_id')}",
                message=anomaly_result.get('abnormal_reason', ''),
                latitude=data.get('latitude'),
                longitude=data.get('longitude')
            )
            db.session.add(alert)
        
        device = SensorDevice.query.filter_by(device_id=data.get('device_id')).first()
        if device:
            device.last_update = datetime.utcnow()
            if data.get('latitude'):
                device.latitude = data['latitude']
            if data.get('longitude'):
                device.longitude = data['longitude']
        
        db.session.commit()


def process_current_data(data):
    from datetime import datetime
    from app.models import CurrentData, AlertRecord
    
    with app.app_context():
        anomaly_result = anomaly_detector.detect_current_anomalies(data)
        processed_list = gpu_processor.process_current_data([data])
        
        record = CurrentData(
            device_id=data.get('device_id'),
            timestamp=datetime.fromisoformat(data['timestamp']) if data.get('timestamp') else datetime.utcnow(),
            current_speed=data.get('current_speed'),
            current_direction=data.get('current_direction'),
            wave_height=data.get('wave_height'),
            wave_period=data.get('wave_period'),
            wind_speed=data.get('wind_speed'),
            wind_direction=data.get('wind_direction'),
            depth=data.get('depth', 0.0),
            latitude=data.get('latitude'),
            longitude=data.get('longitude'),
            processed=True
        )
        db.session.add(record)
        
        if anomaly_result['is_abnormal']:
            alert = AlertRecord(
                alert_type='ocean_current_anomaly',
                severity=anomaly_result.get('severity', 'warning'),
                device_id=data.get('device_id'),
                title=f"海流/海浪异常报警 - {data.get('device_id')}",
                message=anomaly_result.get('abnormal_reason', ''),
                latitude=data.get('latitude'),
                longitude=data.get('longitude')
            )
            db.session.add(alert)
        
        db.session.commit()


def process_trajectory(data):
    from datetime import datetime
    from app.models import TrajectoryData
    
    with app.app_context():
        record = TrajectoryData(
            device_id=data.get('device_id'),
            timestamp=datetime.fromisoformat(data['timestamp']) if data.get('timestamp') else datetime.utcnow(),
            latitude=data.get('latitude'),
            longitude=data.get('longitude'),
            depth=data.get('depth', 0.0),
            altitude=data.get('altitude', 0.0),
            speed=data.get('speed'),
            heading=data.get('heading')
        )
        db.session.add(record)
        db.session.commit()


def zmq_callback(message):
    data_type = message.get('type')
    data = message.get('data')
    
    if data_type == 'water_quality':
        water_quality_buffer.append(data)
        if len(water_quality_buffer) > 1000:
            water_quality_buffer[:] = water_quality_buffer[-500:]
        process_water_quality(data)
    elif data_type == 'current':
        current_buffer.append(data)
        if len(current_buffer) > 1000:
            current_buffer[:] = current_buffer[-500:]
        process_current_data(data)
    elif data_type == 'trajectory':
        process_trajectory(data)


def subscriber_water_quality(data):
    water_quality_buffer.append(data)
    if len(water_quality_buffer) > 1000:
        water_quality_buffer[:] = water_quality_buffer[-500:]


def subscriber_current_data(data):
    current_buffer.append(data)
    if len(current_buffer) > 1000:
        current_buffer[:] = current_buffer[-500:]


def run_predictions():
    global last_prediction_time
    
    from datetime import datetime, timedelta
    from app.models import DisasterPrediction, AlertRecord
    
    with app.app_context():
        if not water_quality_buffer:
            return
        
        predictions = disaster_predictor.predict_red_tide(water_quality_buffer)
        
        for pred in predictions:
            predicted_time = datetime.fromisoformat(pred['predicted_time']) if pred.get('predicted_time') else None
            
            record = DisasterPrediction(
                prediction_type=pred['prediction_type'],
                predicted_time=predicted_time,
                probability=pred['probability'],
                severity=pred['severity'],
                latitude=pred['latitude'],
                longitude=pred['longitude'],
                radius_km=pred['radius_km'],
                description=pred['description'],
                confidence=pred['confidence'],
                model_version=pred['model_version']
            )
            db.session.add(record)
            
            if pred['probability'] >= 0.6:
                existing = AlertRecord.query.filter_by(
                    alert_type='red_tide_prediction',
                    latitude=pred['latitude'],
                    longitude=pred['longitude'],
                    is_acknowledged=False
                ).first()
                
                if not existing:
                    alert = AlertRecord(
                        alert_type='red_tide_prediction',
                        severity=pred['severity'],
                        title=f"赤潮预警 - {severity_to_chinese(pred['severity'])}",
                        message=pred['description'],
                        latitude=pred['latitude'],
                        longitude=pred['longitude']
                    )
                    db.session.add(alert)
        
        db.session.commit()


def background_worker():
    global last_prediction_time
    
    while running:
        try:
            now = time.time()
            
            if now - last_prediction_time > prediction_interval:
                run_predictions()
                last_prediction_time = now
            
            time.sleep(1)
        except Exception as e:
            print(f"Background worker error: {e}")
            time.sleep(1)


def signal_handler(sig, frame):
    global running
    print("\nShutting down...")
    running = False
    
    if data_simulator:
        data_simulator.stop()
    if zmq_processor:
        zmq_processor.close()
    if zmq_subscriber:
        zmq_subscriber.close()
    
    sys.exit(0)


def main():
    global zmq_publisher, zmq_processor, zmq_subscriber
    
    print("=" * 50)
    print("Ocean Environment Stereo Monitoring System")
    print("=" * 50)
    
    with app.app_context():
        db.create_all()
        
        from init_db import init_devices, init_system_status, generate_historical_data
        init_devices()
        init_system_status()
        
        from app.models import WaterQualityData
        count = WaterQualityData.query.count()
        if count < 100:
            print("Generating historical data...")
            generate_historical_data(hours=24)
    
    print("\nStarting ZMQ services...")
    zmq_processor = ZMQDataProcessor()
    zmq_processor.set_callback(zmq_callback)
    zmq_processor.start()
    update_system_status('zmq_processor', 'running')
    
    zmq_subscriber = ZMQSubscriber(topics=['water_quality', 'current', 'trajectory'])
    zmq_subscriber.subscribe('water_quality', subscriber_water_quality)
    zmq_subscriber.subscribe('current', subscriber_current_data)
    zmq_subscriber.start_listening()
    update_system_status('zmq_subscriber', 'running')
    
    print("Starting data simulator...")
    data_simulator.start()
    update_system_status('data_simulator', 'running')
    
    print("Starting background worker...")
    worker_thread = threading.Thread(target=background_worker, daemon=True)
    worker_thread.start()
    update_system_status('data_processor', 'running')
    
    print("\n" + "=" * 50)
    print("System started successfully!")
    print(f"Web Interface: http://localhost:{Config.FLASK_PORT}")
    print(f"ZMQ Publisher: tcp://{Config.ZMQ_PUBLISHER_HOST}:{Config.ZMQ_PUBLISHER_PORT}")
    print(f"ZMQ Processor: tcp://{Config.ZMQ_DATA_PROCESSOR_HOST}:{Config.ZMQ_DATA_PROCESSOR_PORT}")
    print(f"GPU Acceleration: {'Enabled' if gpu_processor.use_cuda else 'Disabled (CPU mode)'}")
    print("=" * 50)
    print("\nPress Ctrl+C to stop\n")
    
    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)
    
    update_system_status('web_server', 'running')
    
    app.run(host=Config.FLASK_HOST, port=Config.FLASK_PORT, debug=False, use_reloader=False)


if __name__ == '__main__':
    main()
