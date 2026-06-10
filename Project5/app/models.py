from sqlalchemy import Column, Integer, String, DateTime, Float, Boolean, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class Hospital(Base):
    __tablename__ = "hospitals"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, comment="医院名称")
    code = Column(String(50), unique=True, nullable=False, comment="医院编码")
    address = Column(String(500), comment="地址")
    contact_person = Column(String(100), comment="联系人")
    contact_phone = Column(String(50), comment="联系电话")
    is_active = Column(Boolean, default=True, comment="是否启用")
    public_key = Column(Text, comment="公钥（用于加密通信）")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    images = relationship("MedicalImage", back_populates="hospital")
    reports = relationship("DiagnosisReport", back_populates="hospital")
    training_tasks = relationship("TrainingTask", back_populates="hospital")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, nullable=False, comment="用户名")
    password_hash = Column(String(255), nullable=False, comment="密码哈希")
    real_name = Column(String(100), comment="真实姓名")
    role = Column(String(50), default="doctor", comment="角色: admin/doctor/reviewer/auditor")
    hospital_id = Column(Integer, ForeignKey("hospitals.id"), comment="所属医院")
    email = Column(String(200), comment="邮箱")
    phone = Column(String(50), comment="电话")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class MedicalImage(Base):
    __tablename__ = "medical_images"

    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"), nullable=False)
    patient_id = Column(String(100), comment="患者编号")
    patient_name = Column(String(100), comment="患者姓名（加密存储）")
    study_instance_uid = Column(String(200), comment="DICOM Study UID")
    series_instance_uid = Column(String(200), comment="DICOM Series UID")
    image_type = Column(String(50), comment="影像类型: CT/MRI/X-Ray")
    body_part = Column(String(100), comment="检查部位")
    minio_bucket = Column(String(200), comment="MinIO存储桶")
    minio_object_key = Column(String(500), comment="MinIO对象路径")
    file_name = Column(String(500), comment="原始文件名")
    file_size = Column(Integer, comment="文件大小（字节）")
    has_segmentation = Column(Boolean, default=False, comment="是否已分割")
    has_lesion_detection = Column(Boolean, default=False, comment="是否已检测病灶")
    segmentation_result = Column(JSON, comment="分割结果")
    lesion_detection_result = Column(JSON, comment="病灶检测结果")
    uploaded_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)

    hospital = relationship("Hospital", back_populates="images")
    reports = relationship("DiagnosisReport", back_populates="image")


class DiagnosisReport(Base):
    __tablename__ = "diagnosis_reports"

    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"), nullable=False)
    image_id = Column(Integer, ForeignKey("medical_images.id"), nullable=False)
    patient_id = Column(String(100), comment="患者编号")
    title = Column(String(500), comment="报告标题")
    content = Column(Text, comment="诊断内容")
    ai_diagnosis = Column(Text, comment="AI辅助诊断结果")
    ai_confidence = Column(Float, comment="AI诊断置信度")
    doctor_diagnosis = Column(Text, comment="医生诊断")
    status = Column(String(50), default="draft", comment="状态: draft/submitted/reviewed/approved/rejected")
    review_level = Column(Integer, default=0, comment="审核级别: 0-待审核,1-初级审核,2-高级审核,3-已终审")
    created_by = Column(Integer, ForeignKey("users.id"))
    reviewer_1_id = Column(Integer, ForeignKey("users.id"), comment="一审医生")
    reviewer_2_id = Column(Integer, ForeignKey("users.id"), comment="二审医生")
    reviewer_3_id = Column(Integer, ForeignKey("users.id"), comment="终审医生")
    review_1_comment = Column(Text, comment="一审意见")
    review_2_comment = Column(Text, comment="二审意见")
    review_3_comment = Column(Text, comment="终审意见")
    submitted_at = Column(DateTime, comment="提交时间")
    reviewed_at = Column(DateTime, comment="审核完成时间")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    hospital = relationship("Hospital", back_populates="reports")
    image = relationship("MedicalImage", back_populates="reports")


class FLModel(Base):
    __tablename__ = "fl_models"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, comment="模型名称")
    version = Column(String(50), default="1.0.0", comment="版本号")
    model_type = Column(String(50), comment="模型类型: segmentation/detection/classification")
    description = Column(Text, comment="模型描述")
    architecture = Column(String(200), comment="网络架构: UNet/ResNet/DenseNet")
    input_shape = Column(String(100), comment="输入形状")
    num_classes = Column(Integer, default=2, comment="分类数量")
    current_round = Column(Integer, default=0, comment="当前训练轮次")
    total_rounds = Column(Integer, default=10, comment="总训练轮次")
    accuracy = Column(Float, comment="准确率")
    loss = Column(Float, comment="损失值")
    is_active = Column(Boolean, default=False, comment="是否为当前使用的模型")
    minio_bucket = Column(String(200))
    minio_object_key = Column(String(500))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    tasks = relationship("TrainingTask", back_populates="model")


class TrainingTask(Base):
    __tablename__ = "training_tasks"

    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(String(200), unique=True, nullable=False, comment="任务唯一ID")
    hospital_id = Column(Integer, ForeignKey("hospitals.id"), nullable=False)
    model_id = Column(Integer, ForeignKey("fl_models.id"), nullable=False)
    round_number = Column(Integer, default=0, comment="训练轮次")
    status = Column(String(50), default="pending", comment="状态: pending/training/completed/failed")
    num_samples = Column(Integer, default=0, comment="样本数量")
    local_accuracy = Column(Float, comment="本地准确率")
    local_loss = Column(Float, comment="本地损失值")
    epochs = Column(Integer, default=5, comment="本地训练轮数")
    batch_size = Column(Integer, default=32)
    learning_rate = Column(Float, default=0.001)
    params_checksum = Column(String(200), comment="参数校验和")
    error_message = Column(Text, comment="错误信息")
    started_at = Column(DateTime)
    completed_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)

    hospital = relationship("Hospital", back_populates="training_tasks")
    model = relationship("FLModel", back_populates="tasks")


class AggregationRecord(Base):
    __tablename__ = "aggregation_records"

    id = Column(Integer, primary_key=True, index=True)
    model_id = Column(Integer, ForeignKey("fl_models.id"), nullable=False)
    round_number = Column(Integer, default=0, comment="聚合轮次")
    num_clients = Column(Integer, default=0, comment="参与客户端数量")
    aggregation_method = Column(String(50), default="fedavg", comment="聚合方法: fedavg/fedprox")
    global_accuracy = Column(Float, comment="聚合后全局准确率")
    global_loss = Column(Float, comment="聚合后全局损失值")
    client_weights = Column(JSON, comment="各客户端权重")
    is_encrypted = Column(Boolean, default=True, comment="是否加密聚合")
    created_at = Column(DateTime, default=datetime.utcnow)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    hospital_id = Column(Integer, ForeignKey("hospitals.id"))
    action = Column(String(200), comment="操作类型")
    target_type = Column(String(100), comment="目标类型: image/report/model")
    target_id = Column(String(100), comment="目标ID")
    ip_address = Column(String(50), comment="IP地址")
    details = Column(JSON, comment="操作详情")
    created_at = Column(DateTime, default=datetime.utcnow)
