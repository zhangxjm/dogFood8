import sys
import os
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.database import Base, engine, SessionLocal
from app.models import (
    Hospital, User, MedicalImage, DiagnosisReport,
    FLModel, TrainingTask, AggregationRecord, AuditLog
)
import hashlib


def init_database():
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully")

    db = SessionLocal()

    try:
        if db.query(Hospital).count() == 0:
            hospitals = [
                Hospital(
                    name="北京协和医院",
                    code="BJXH001",
                    address="北京市东城区帅府园1号",
                    contact_person="张主任",
                    contact_phone="010-69156114",
                    is_active=True,
                    public_key="MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAz..."
                ),
                Hospital(
                    name="上海瑞金医院",
                    code="SHRJ002",
                    address="上海市黄浦区瑞金二路197号",
                    contact_person="李主任",
                    contact_phone="021-64370045",
                    is_active=True,
                    public_key="MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA..."
                ),
                Hospital(
                    name="广州中山医院",
                    code="GZZS003",
                    address="广州市越秀区中山二路58号",
                    contact_person="王主任",
                    contact_phone="020-87755766",
                    is_active=True,
                    public_key="MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA..."
                )
            ]
            db.add_all(hospitals)
            db.flush()
            print(f"Added {len(hospitals)} hospitals")

        if db.query(User).count() == 0:
            def hash_password(pwd):
                return hashlib.sha256(pwd.encode()).hexdigest()

            users = [
                User(
                    username="admin",
                    password_hash=hash_password("admin123"),
                    real_name="系统管理员",
                    role="admin",
                    hospital_id=1,
                    email="admin@hospital.com",
                    phone="13800138000",
                    is_active=True
                ),
                User(
                    username="doctor1",
                    password_hash=hash_password("doctor123"),
                    real_name="张医生",
                    role="doctor",
                    hospital_id=1,
                    email="zhang@hospital.com",
                    phone="13800138001",
                    is_active=True
                ),
                User(
                    username="reviewer1",
                    password_hash=hash_password("review123"),
                    real_name="李主任",
                    role="reviewer",
                    hospital_id=1,
                    email="li@hospital.com",
                    phone="13800138002",
                    is_active=True
                ),
                User(
                    username="auditor1",
                    password_hash=hash_password("audit123"),
                    real_name="王院长",
                    role="auditor",
                    hospital_id=1,
                    email="wang@hospital.com",
                    phone="13800138003",
                    is_active=True
                ),
                User(
                    username="doctor2",
                    password_hash=hash_password("doctor123"),
                    real_name="陈医生",
                    role="doctor",
                    hospital_id=2,
                    email="chen@hospital2.com",
                    phone="13800138004",
                    is_active=True
                ),
                User(
                    username="doctor3",
                    password_hash=hash_password("doctor123"),
                    real_name="刘医生",
                    role="doctor",
                    hospital_id=3,
                    email="liu@hospital3.com",
                    phone="13800138005",
                    is_active=True
                )
            ]
            db.add_all(users)
            db.flush()
            print(f"Added {len(users)} users")

        if db.query(FLModel).count() == 0:
            models = [
                FLModel(
                    name="CT影像智能分割模型",
                    version="1.0.0",
                    model_type="segmentation",
                    description="基于UNet架构的CT影像多器官分割模型，支持肝脏、肺部、脑部等部位的精准分割",
                    architecture="UNet",
                    input_shape="(256, 256, 3)",
                    num_classes=5,
                    current_round=0,
                    total_rounds=10,
                    accuracy=0.0,
                    loss=0.0,
                    is_active=True,
                    minio_bucket="federated-models",
                    minio_object_key="models/segmentation/unet_v1.h5"
                ),
                FLModel(
                    name="病灶识别检测模型",
                    version="1.0.0",
                    model_type="detection",
                    description="基于ResNet的病灶检测模型，用于识别肿瘤、结节等异常区域",
                    architecture="ResNet50",
                    input_shape="(224, 224, 3)",
                    num_classes=10,
                    current_round=0,
                    total_rounds=10,
                    accuracy=0.0,
                    loss=0.0,
                    is_active=False,
                    minio_bucket="federated-models",
                    minio_object_key="models/detection/resnet_v1.h5"
                ),
                FLModel(
                    name="影像分类诊断模型",
                    version="1.0.0",
                    model_type="classification",
                    description="DenseNet影像分类模型，用于CT/MRI影像的疾病分类诊断",
                    architecture="DenseNet121",
                    input_shape="(224, 224, 3)",
                    num_classes=14,
                    current_round=0,
                    total_rounds=10,
                    accuracy=0.0,
                    loss=0.0,
                    is_active=False,
                    minio_bucket="federated-models",
                    minio_object_key="models/classification/densenet_v1.h5"
                )
            ]
            db.add_all(models)
            db.flush()
            print(f"Added {len(models)} federated learning models")

        if db.query(MedicalImage).count() == 0:
            images = [
                MedicalImage(
                    hospital_id=1,
                    patient_id="P20240001",
                    patient_name="张三",
                    study_instance_uid="1.2.840.10008.5.1.4.1.2.1.1",
                    series_instance_uid="1.2.840.10008.5.1.4.1.2.1.1.1",
                    image_type="CT",
                    body_part="胸部",
                    minio_bucket="medical-images",
                    minio_object_key="hospital1/ct/chest/P20240001_001.dcm",
                    file_name="P20240001_胸部CT_001.dcm",
                    file_size=5242880,
                    has_segmentation=False,
                    has_lesion_detection=False,
                    uploaded_by=2
                ),
                MedicalImage(
                    hospital_id=1,
                    patient_id="P20240002",
                    patient_name="李四",
                    study_instance_uid="1.2.840.10008.5.1.4.1.2.1.2",
                    series_instance_uid="1.2.840.10008.5.1.4.1.2.1.2.1",
                    image_type="MRI",
                    body_part="头部",
                    minio_bucket="medical-images",
                    minio_object_key="hospital1/mri/brain/P20240002_001.dcm",
                    file_name="P20240002_头部MRI_001.dcm",
                    file_size=10485760,
                    has_segmentation=False,
                    has_lesion_detection=False,
                    uploaded_by=2
                ),
                MedicalImage(
                    hospital_id=2,
                    patient_id="P20240003",
                    patient_name="王五",
                    study_instance_uid="1.2.840.10008.5.1.4.1.2.1.3",
                    series_instance_uid="1.2.840.10008.5.1.4.1.2.1.3.1",
                    image_type="CT",
                    body_part="腹部",
                    minio_bucket="medical-images",
                    minio_object_key="hospital2/ct/abdomen/P20240003_001.dcm",
                    file_name="P20240003_腹部CT_001.dcm",
                    file_size=6291456,
                    has_segmentation=False,
                    has_lesion_detection=False,
                    uploaded_by=5
                ),
                MedicalImage(
                    hospital_id=3,
                    patient_id="P20240004",
                    patient_name="赵六",
                    study_instance_uid="1.2.840.10008.5.1.4.1.2.1.4",
                    series_instance_uid="1.2.840.10008.5.1.4.1.2.1.4.1",
                    image_type="CT",
                    body_part="肺部",
                    minio_bucket="medical-images",
                    minio_object_key="hospital3/ct/lung/P20240004_001.dcm",
                    file_name="P20240004_肺部CT_001.dcm",
                    file_size=4194304,
                    has_segmentation=False,
                    has_lesion_detection=False,
                    uploaded_by=6
                )
            ]
            db.add_all(images)
            db.flush()
            print(f"Added {len(images)} sample medical images")

        if db.query(DiagnosisReport).count() == 0:
            reports = [
                DiagnosisReport(
                    hospital_id=1,
                    image_id=1,
                    patient_id="P20240001",
                    title="胸部CT影像诊断报告",
                    content="患者胸部CT平扫示：双肺纹理清晰，未见明显异常密度影。",
                    ai_diagnosis="AI分析结果：双肺未见明显异常，建议定期复查。",
                    ai_confidence=0.95,
                    doctor_diagnosis="",
                    status="draft",
                    review_level=0,
                    created_by=2
                ),
                DiagnosisReport(
                    hospital_id=1,
                    image_id=2,
                    patient_id="P20240002",
                    title="头部MRI影像诊断报告",
                    content="患者头部MRI平扫示：脑实质内未见明显异常信号影，脑室系统大小形态正常。",
                    ai_diagnosis="AI分析结果：脑部结构正常，未见明显病变。",
                    ai_confidence=0.92,
                    doctor_diagnosis="头部MRI未见明显异常，结合临床症状。",
                    status="submitted",
                    review_level=0,
                    created_by=2,
                    submitted_at=datetime.utcnow()
                )
            ]
            db.add_all(reports)
            db.flush()
            print(f"Added {len(reports)} sample diagnosis reports")

        db.commit()
        print("Database initialization completed successfully!")

    except Exception as e:
        db.rollback()
        print(f"Error initializing database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    os.makedirs("./storage/dicom", exist_ok=True)
    os.makedirs("./storage/models", exist_ok=True)
    init_database()
