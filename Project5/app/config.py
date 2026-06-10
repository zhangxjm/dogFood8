import os
from dotenv import load_dotenv
from pathlib import Path

load_dotenv()


class Settings:
    APP_NAME: str = os.getenv("APP_NAME", "医疗影像联邦学习协同诊断平台")
    APP_VERSION: str = os.getenv("APP_VERSION", "1.0.0")
    DEBUG: bool = os.getenv("DEBUG", "true").lower() == "true"

    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))

    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./hospital_ml.db")

    MINIO_ENDPOINT: str = os.getenv("MINIO_ENDPOINT", "localhost")
    MINIO_PORT: int = int(os.getenv("MINIO_PORT", "9000"))
    MINIO_ACCESS_KEY: str = os.getenv("MINIO_ACCESS_KEY", "minioadmin")
    MINIO_SECRET_KEY: str = os.getenv("MINIO_SECRET_KEY", "minioadmin")
    MINIO_SECURE: bool = os.getenv("MINIO_SECURE", "false").lower() == "true"
    MINIO_BUCKET_IMAGES: str = os.getenv("MINIO_BUCKET_IMAGES", "medical-images")
    MINIO_BUCKET_MODELS: str = os.getenv("MINIO_BUCKET_MODELS", "federated-models")

    KAFKA_BOOTSTRAP_SERVERS: str = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
    KAFKA_TOPIC_TRAINING: str = os.getenv("KAFKA_TOPIC_TRAINING", "fl-training-topic")
    KAFKA_TOPIC_AGGREGATION: str = os.getenv("KAFKA_TOPIC_AGGREGATION", "fl-aggregation-topic")
    KAFKA_TOPIC_DIAGNOSIS: str = os.getenv("KAFKA_TOPIC_DIAGNOSIS", "diagnosis-topic")
    KAFKA_GROUP_ID: str = os.getenv("KAFKA_GROUP_ID", "fl-consumer-group")

    FL_NUM_CLIENTS: int = int(os.getenv("FL_NUM_CLIENTS", "3"))
    FL_NUM_ROUNDS: int = int(os.getenv("FL_NUM_ROUNDS", "10"))
    FL_LEARNING_RATE: float = float(os.getenv("FL_LEARNING_RATE", "0.001"))
    FL_BATCH_SIZE: int = int(os.getenv("FL_BATCH_SIZE", "32"))

    SECRET_KEY: str = os.getenv("SECRET_KEY", "hospital-ml-platform-secret-key-2024")
    ENCRYPTION_KEY: str = os.getenv("ENCRYPTION_KEY", "hospital-encryption-key-2024")

    DICOM_STORAGE_PATH: str = os.getenv("DICOM_STORAGE_PATH", "./storage/dicom")

    BASE_DIR: Path = Path(__file__).resolve().parent.parent


settings = Settings()
