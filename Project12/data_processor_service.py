import os
import sys
import time
import threading
from datetime import datetime

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from config import Config
from app.models import (
    db, SensorDevice, WaterQualityData, CurrentData,
    TrajectoryData, AlertRecord, DisasterPrediction, SystemStatus
)
from core.zmq_handler import ZMQDataProcessor, ZMQSubscriber
from core.gpu_processor import GPUDataProcessor
from core.anomaly_detector import AnomalyDetector
from core.disaster_predictor import DisasterPredictor
from app import create_app


class DataProcessingService:
    def __init__(self):
        self.app = create_app()
        self.gpu_processor = GPUDataProcessor()
        self.anomaly_detector = AnomalyDetector()
        self.disaster_predictor = DisasterPredictor()
        self.data_processor = ZMQDataProcessor()
        self.subscriber = ZMQSubscriber(topics=['water_quality', 'current', 'trajectory'])
        
        self.running = False
        self._thread = None
        self._water_quality_buffer = []
        self._current_buffer = []
        self._last_prediction_time = 0
        self._prediction_interval = 30
    
    def start(self):
        self.running = True
        self.data_processor.set_callback(self._handle_data)
        self.data_processor.start()
        
        self.subscriber.subscribe('water_quality', self._on_water_quality)
        self.subscriber.subscribe('current', self._on_current_data)
        self.subscriber.subscribe('trajectory', self._on_trajectory)
        self.subscriber.start_listening()
        
        self._thread = threading.Thread(target=self._main_loop, daemon=True)
        self._thread.start()
        
        self._update_system_status('data_processor', 'running')
        print("Data processing service started")
    
    def stop(self):
        self.running = False
        self.data_processor.close()
        self.subscriber.close()
        if self._thread:
            self._thread.join(timeout=3)
        self._update_system_status('data_processor', 'stopped')
        print("Data processing service stopped")
    
    def _handle_data(self, message):
        data_type = message.get('type')
        data = message.get('data')
        
        if data_type == 'water_quality':
            self._process_water_quality(data)
        elif data_type == 'current':
            self._process_current_data(data)
        elif data_type == 'trajectory':
            self._process_trajectory(data)
    
    def _on_water_quality(self, data):
        self._water_quality_buffer.append(data)
        if len(self._water_quality_buffer) > 1000:
            self._water_quality_buffer = self._water_quality_buffer[-500:]
    
    def _on_current_data(self, data):
        self._current_buffer.append(data)
        if len(self._current_buffer) > 1000:
            self._current_buffer = self._current_buffer[-500:]
    
    def _on_trajectory(self, data):
        self._save_trajectory(data)
    
    def _main_loop(self):
        while self.running:
            try:
                now = time.time()
                
                if now - self._last_prediction_time > self._prediction_interval:
                    self._run_prediction()
                    self._last_prediction_time = now
                
                time.sleep(1)
            except Exception as e:
                print(f"Processing loop error: {e}")
                time.sleep(1)
    
    def _process_water_quality(self, data):
        with self.app.app_context():
            anomaly_result = self.anomaly_detector.detect_water_quality_anomalies(data)
            
            processed_data_list = self.gpu_processor.process_water_quality_data([data])
            if processed_data_list:
                processed = processed_data_list[0]
            else:
                processed = data
            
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
                    title=f"水质异常 - {data.get('device_id')}",
                    message=anomaly_result.get('abnormal_reason', ''),
                    latitude=data.get('latitude'),
                    longitude=data.get('longitude')
                )
                db.session.add(alert)
            
            device = SensorDevice.query.filter_by(device_id=data.get('device_id')).first()
            if device:
                device.last_update = datetime.utcnow()
                device.latitude = data.get('latitude', device.latitude)
                device.longitude = data.get('longitude', device.longitude)
            
            db.session.commit()
    
    def _process_current_data(self, data):
        with self.app.app_context():
            anomaly_result = self.anomaly_detector.detect_current_anomalies(data)
            
            processed_list = self.gpu_processor.process_current_data([data])
            if processed_list:
                processed = processed_list[0]
            else:
                processed = data
            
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
                    title=f"海流/海浪异常 - {data.get('device_id')}",
                    message=anomaly_result.get('abnormal_reason', ''),
                    latitude=data.get('latitude'),
                    longitude=data.get('longitude')
                )
                db.session.add(alert)
            
            db.session.commit()
    
    def _save_trajectory(self, data):
        with self.app.app_context():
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
    
    def _run_prediction(self):
        if not self._water_quality_buffer:
            return
        
        with self.app.app_context():
            predictions = self.disaster_predictor.predict_red_tide(self._water_quality_buffer)
            
            for pred in predictions:
                prediction_time = datetime.fromisoformat(pred['predicted_time']) if pred.get('predicted_time') else None
                
                existing = DisasterPrediction.query.filter_by(
                    prediction_type=pred['prediction_type'],
                    latitude=pred['latitude'],
                    longitude=pred['longitude']
                ).order_by(desc(DisasterPrediction.timestamp)).first()
                
                if existing:
                    time_diff = datetime.utcnow() - existing.timestamp
                    if time_diff.total_seconds() < self._prediction_interval:
                        continue
                
                record = DisasterPrediction(
                    prediction_type=pred['prediction_type'],
                    predicted_time=prediction_time,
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
                    alert = AlertRecord(
                        alert_type='red_tide_prediction',
                        severity=pred['severity'],
                        title=f"赤潮预警 - {pred['severity'].upper()}",
                        message=pred['description'],
                        latitude=pred['latitude'],
                        longitude=pred['longitude']
                    )
                    db.session.add(alert)
            
            db.session.commit()
    
    def _update_system_status(self, component, status):
        with self.app.app_context():
            record = SystemStatus.query.filter_by(component=component).first()
            if not record:
                record = SystemStatus(component=component)
                db.session.add(record)
            record.status = status
            record.last_heartbeat = datetime.utcnow()
            db.session.commit()
    
    def get_stats(self):
        return {
            'gpu_processor': self.gpu_processor.get_stats(),
            'water_quality_buffer_size': len(self._water_quality_buffer),
            'current_buffer_size': len(self._current_buffer),
            'running': self.running
        }


def main():
    service = DataProcessingService()
    service.start()
    
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("Shutting down...")
        service.stop()


if __name__ == '__main__':
    main()
