from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    username: str
    role: str
    real_name: str
    hospital_id: Optional[int] = None


class HospitalBase(BaseModel):
    name: str
    code: str
    address: Optional[str] = None
    contact_person: Optional[str] = None
    contact_phone: Optional[str] = None
    is_active: bool = True


class HospitalCreate(HospitalBase):
    pass


class HospitalResponse(HospitalBase):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserBase(BaseModel):
    username: str
    real_name: Optional[str] = None
    role: str = "doctor"
    hospital_id: Optional[int] = None
    email: Optional[str] = None
    phone: Optional[str] = None


class UserCreate(UserBase):
    password: str


class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class MedicalImageBase(BaseModel):
    hospital_id: int
    patient_id: str
    patient_name: Optional[str] = None
    study_instance_uid: Optional[str] = None
    series_instance_uid: Optional[str] = None
    image_type: Optional[str] = "CT"
    body_part: Optional[str] = None


class MedicalImageResponse(MedicalImageBase):
    id: int
    minio_bucket: Optional[str] = None
    minio_object_key: Optional[str] = None
    file_name: Optional[str] = None
    file_size: Optional[int] = None
    has_segmentation: bool = False
    has_lesion_detection: bool = False
    segmentation_result: Optional[Dict] = None
    lesion_detection_result: Optional[Dict] = None
    preview_base64: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class DiagnosisReportBase(BaseModel):
    hospital_id: int
    image_id: int
    patient_id: str
    title: str
    content: Optional[str] = None


class DiagnosisReportCreate(DiagnosisReportBase):
    ai_diagnosis: Optional[str] = None


class DiagnosisReportUpdate(BaseModel):
    content: Optional[str] = None
    doctor_diagnosis: Optional[str] = None
    status: Optional[str] = None
    review_comment: Optional[str] = None


class DiagnosisReportResponse(DiagnosisReportBase):
    id: int
    ai_diagnosis: Optional[str] = None
    ai_confidence: Optional[float] = None
    doctor_diagnosis: Optional[str] = None
    status: str
    review_level: int = 0
    review_1_comment: Optional[str] = None
    review_2_comment: Optional[str] = None
    review_3_comment: Optional[str] = None
    created_by: Optional[int] = None
    submitted_at: Optional[datetime] = None
    reviewed_at: Optional[datetime] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class FLModelBase(BaseModel):
    name: str
    model_type: str
    description: Optional[str] = None
    architecture: Optional[str] = None
    input_shape: Optional[str] = None
    num_classes: int = 2


class FLModelCreate(FLModelBase):
    pass


class FLModelResponse(FLModelBase):
    id: int
    version: str
    current_round: int = 0
    total_rounds: int = 10
    accuracy: Optional[float] = None
    loss: Optional[float] = None
    is_active: bool = False
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class TrainingStartRequest(BaseModel):
    model_id: int
    hospital_ids: Optional[List[int]] = None
    num_rounds: Optional[int] = None


class ClientUpdateRequest(BaseModel):
    training_id: str
    task_id: str
    hospital_id: int
    model_id: int
    client_weights: List[List]
    metrics: Dict[str, float]
    num_samples: int


class TrainingTaskResponse(BaseModel):
    id: int
    task_id: str
    hospital_id: int
    model_id: int
    round_number: int
    status: str
    num_samples: int = 0
    local_accuracy: Optional[float] = None
    local_loss: Optional[float] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AggregationRecordResponse(BaseModel):
    id: int
    model_id: int
    round_number: int
    num_clients: int
    aggregation_method: str
    global_accuracy: Optional[float] = None
    global_loss: Optional[float] = None
    client_weights: Optional[Dict] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class SegmentationRequest(BaseModel):
    image_id: int
    model_id: int


class DetectionRequest(BaseModel):
    image_id: int
    model_id: int


class DashboardStats(BaseModel):
    total_hospitals: int
    total_users: int
    total_images: int
    total_reports: int
    pending_reports: int
    approved_reports: int
    total_models: int
    active_trainings: int
    recent_images: List[MedicalImageResponse] = []
    recent_reports: List[DiagnosisReportResponse] = []


class ApiResponse(BaseModel):
    success: bool
    message: Optional[str] = None
    data: Optional[Any] = None
