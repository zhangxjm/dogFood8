from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class SensorDevice(db.Model):
    __tablename__ = 'sensor_devices'
    
    id = db.Column(db.Integer, primary_key=True)
    device_id = db.Column(db.String(50), unique=True, nullable=False)
    device_type = db.Column(db.String(20), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)
    depth = db.Column(db.Float, default=0.0)
    status = db.Column(db.String(20), default='active')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_update = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'device_id': self.device_id,
            'device_type': self.device_type,
            'name': self.name,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'depth': self.depth,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_update': self.last_update.isoformat() if self.last_update else None
        }


class WaterQualityData(db.Model):
    __tablename__ = 'water_quality_data'
    
    id = db.Column(db.Integer, primary_key=True)
    device_id = db.Column(db.String(50), nullable=False, index=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    temperature = db.Column(db.Float)
    salinity = db.Column(db.Float)
    ph = db.Column(db.Float)
    dissolved_oxygen = db.Column(db.Float)
    turbidity = db.Column(db.Float)
    conductivity = db.Column(db.Float)
    phosphate = db.Column(db.Float)
    nitrate = db.Column(db.Float)
    chlorophyll = db.Column(db.Float)
    depth = db.Column(db.Float, default=0.0)
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    is_abnormal = db.Column(db.Boolean, default=False)
    abnormal_reason = db.Column(db.String(500))
    processed = db.Column(db.Boolean, default=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'device_id': self.device_id,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
            'temperature': self.temperature,
            'salinity': self.salinity,
            'ph': self.ph,
            'dissolved_oxygen': self.dissolved_oxygen,
            'turbidity': self.turbidity,
            'conductivity': self.conductivity,
            'phosphate': self.phosphate,
            'nitrate': self.nitrate,
            'chlorophyll': self.chlorophyll,
            'depth': self.depth,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'is_abnormal': self.is_abnormal,
            'abnormal_reason': self.abnormal_reason,
            'processed': self.processed
        }


class CurrentData(db.Model):
    __tablename__ = 'current_data'
    
    id = db.Column(db.Integer, primary_key=True)
    device_id = db.Column(db.String(50), nullable=False, index=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    current_speed = db.Column(db.Float)
    current_direction = db.Column(db.Float)
    wave_height = db.Column(db.Float)
    wave_period = db.Column(db.Float)
    wind_speed = db.Column(db.Float)
    wind_direction = db.Column(db.Float)
    depth = db.Column(db.Float, default=0.0)
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    processed = db.Column(db.Boolean, default=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'device_id': self.device_id,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
            'current_speed': self.current_speed,
            'current_direction': self.current_direction,
            'wave_height': self.wave_height,
            'wave_period': self.wave_period,
            'wind_speed': self.wind_speed,
            'wind_direction': self.wind_direction,
            'depth': self.depth,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'processed': self.processed
        }


class TrajectoryData(db.Model):
    __tablename__ = 'trajectory_data'
    
    id = db.Column(db.Integer, primary_key=True)
    device_id = db.Column(db.String(50), nullable=False, index=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)
    depth = db.Column(db.Float, default=0.0)
    altitude = db.Column(db.Float, default=0.0)
    speed = db.Column(db.Float)
    heading = db.Column(db.Float)
    
    def to_dict(self):
        return {
            'id': self.id,
            'device_id': self.device_id,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'depth': self.depth,
            'altitude': self.altitude,
            'speed': self.speed,
            'heading': self.heading
        }


class AlertRecord(db.Model):
    __tablename__ = 'alert_records'
    
    id = db.Column(db.Integer, primary_key=True)
    alert_type = db.Column(db.String(50), nullable=False, index=True)
    severity = db.Column(db.String(20), default='warning')
    device_id = db.Column(db.String(50))
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    title = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text)
    data_ref_id = db.Column(db.Integer)
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    is_acknowledged = db.Column(db.Boolean, default=False)
    acknowledged_at = db.Column(db.DateTime)
    
    def to_dict(self):
        return {
            'id': self.id,
            'alert_type': self.alert_type,
            'severity': self.severity,
            'device_id': self.device_id,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
            'title': self.title,
            'message': self.message,
            'data_ref_id': self.data_ref_id,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'is_acknowledged': self.is_acknowledged,
            'acknowledged_at': self.acknowledged_at.isoformat() if self.acknowledged_at else None
        }


class DisasterPrediction(db.Model):
    __tablename__ = 'disaster_predictions'
    
    id = db.Column(db.Integer, primary_key=True)
    prediction_type = db.Column(db.String(50), nullable=False, index=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    predicted_time = db.Column(db.DateTime)
    probability = db.Column(db.Float)
    severity = db.Column(db.String(20))
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    radius_km = db.Column(db.Float)
    description = db.Column(db.Text)
    confidence = db.Column(db.Float)
    model_version = db.Column(db.String(20))
    
    def to_dict(self):
        return {
            'id': self.id,
            'prediction_type': self.prediction_type,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
            'predicted_time': self.predicted_time.isoformat() if self.predicted_time else None,
            'probability': self.probability,
            'severity': self.severity,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'radius_km': self.radius_km,
            'description': self.description,
            'confidence': self.confidence,
            'model_version': self.model_version
        }


class SystemStatus(db.Model):
    __tablename__ = 'system_status'
    
    id = db.Column(db.Integer, primary_key=True)
    component = db.Column(db.String(50), unique=True, nullable=False)
    status = db.Column(db.String(20), default='unknown')
    last_heartbeat = db.Column(db.DateTime)
    metrics = db.Column(db.Text)
    
    def to_dict(self):
        return {
            'id': self.id,
            'component': self.component,
            'status': self.status,
            'last_heartbeat': self.last_heartbeat.isoformat() if self.last_heartbeat else None,
            'metrics': self.metrics
        }
