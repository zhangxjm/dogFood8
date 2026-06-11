import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'ocean-monitoring-secret-key')
    
    _db_path = os.path.join(BASE_DIR, 'data', 'ocean_monitor.db')
    if os.name == 'nt':
        _db_path = _db_path.replace('\\', '/')
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        'DATABASE_URL', 
        f'sqlite:////{_db_path}' if os.name == 'nt' and _db_path.startswith('/') else f'sqlite:///{_db_path}'
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    ZMQ_PUBLISHER_PORT = int(os.environ.get('ZMQ_PUB_PORT', 5555))
    ZMQ_SUBSCRIBER_PORT = int(os.environ.get('ZMQ_SUB_PORT', 5556))
    ZMQ_DATA_PROCESSOR_PORT = int(os.environ.get('ZMQ_PROC_PORT', 5557))
    
    ZMQ_PUBLISHER_HOST = os.environ.get('ZMQ_PUB_HOST', '127.0.0.1')
    ZMQ_SUBSCRIBER_HOST = os.environ.get('ZMQ_SUB_HOST', '127.0.0.1')
    ZMQ_DATA_PROCESSOR_HOST = os.environ.get('ZMQ_PROC_HOST', '127.0.0.1')
    
    FLASK_HOST = os.environ.get('FLASK_HOST', '0.0.0.0')
    FLASK_PORT = int(os.environ.get('FLASK_PORT', 5000))
    FLASK_DEBUG = os.environ.get('FLASK_DEBUG', 'True').lower() == 'true'
    
    USE_CUDA = os.environ.get('USE_CUDA', 'False').lower() == 'true'
    
    ABNORMAL_TEMPERATURE_THRESHOLD = float(os.environ.get('TEMP_THRESHOLD', 30.0))
    ABNORMAL_PHOSPHATE_THRESHOLD = float(os.environ.get('PHOS_THRESHOLD', 0.05))
    ABNORMAL_NITRATE_THRESHOLD = float(os.environ.get('NIT_THRESHOLD', 0.5))
    ABNORMAL_CHLOROPHYLL_THRESHOLD = float(os.environ.get('CHL_THRESHOLD', 20.0))
    
    RED_TIDE_CHLOROPHYLL_THRESHOLD = float(os.environ.get('RED_TIDE_CHL', 15.0))
    RED_TIDE_TEMPERATURE_MIN = float(os.environ.get('RED_TIDE_TEMP_MIN', 20.0))
    RED_TIDE_TEMPERATURE_MAX = float(os.environ.get('RED_TIDE_TEMP_MAX', 30.0))
    
    SIMULATOR_INTERVAL = float(os.environ.get('SIM_INTERVAL', 1.0))
    
    DATA_RETENTION_DAYS = int(os.environ.get('DATA_RETENTION', 30))
