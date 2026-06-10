from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
import numpy as np
from datetime import datetime

from app.database import get_db
from app.models import MedicalImage, User, AuditLog, DiagnosisReport
from app.schemas import SegmentationRequest, DetectionRequest, ApiResponse
from app.routers.auth import get_current_user
from app.fl.orchestrator import fl_orchestrator
from app.services.dicom_service import dicom_processor
from app.services.minio_service import minio_storage
from app.config import settings

router = APIRouter(prefix="/api/ai", tags=["AI诊断"])


def _load_image_array(db: Session, image: MedicalImage) -> Optional[np.ndarray]:
    file_bytes = None

    if minio_storage.is_available() and image.minio_bucket and image.minio_object_key:
        file_bytes = minio_storage.download_file(image.minio_bucket, image.minio_object_key)

    if file_bytes is None:
        from pathlib import Path
        local_path = Path(settings.DICOM_STORAGE_PATH)
        from app.models import Hospital
        hospital = db.query(Hospital).filter(Hospital.id == image.hospital_id).first()
        h_code = hospital.code if hospital else f"HOSP{image.hospital_id}"
        possible_path = local_path / h_code / image.patient_id / image.file_name
        if possible_path.exists():
            with open(possible_path, "rb") as f:
                file_bytes = f.read()

    if file_bytes is None:
        return None

    result = dicom_processor.read_dicom(file_bytes)
    if not result.get("success"):
        return None

    return result.get("pixel_array")


@router.post("/segment", response_model=ApiResponse)
def run_segmentation(
    request: SegmentationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    image = db.query(MedicalImage).filter(MedicalImage.id == request.image_id).first()
    if not image:
        return ApiResponse(success=False, message="影像不存在")

    if current_user.role != "admin" and image.hospital_id != current_user.hospital_id:
        raise HTTPException(status_code=403, detail="无权处理该影像")

    image_array = _load_image_array(db, image)
    if image_array is None:
        return ApiResponse(success=False, message="无法加载影像数据")

    result = fl_orchestrator.run_segmentation(request.model_id, image_array)

    if result.get("success"):
        image.has_segmentation = True
        image.segmentation_result = {
            "model_id": request.model_id,
            "confidence": result.get("confidence"),
            "lesion_detected": result.get("lesion_detected"),
            "detected_regions": result.get("detected_regions", []),
            "processed_at": datetime.utcnow().isoformat()
        }
        db.commit()

        audit = AuditLog(
            user_id=current_user.id,
            hospital_id=image.hospital_id,
            action="ai_segmentation",
            target_type="image",
            target_id=str(image.id),
            details={"model_id": request.model_id,
                     "confidence": result.get("confidence"),
                     "lesion_detected": result.get("lesion_detected")}
        )
        db.add(audit)
        db.commit()

    return ApiResponse(
        success=result.get("success", False),
        message=result.get("message", ""),
        data={
            "image_id": request.image_id,
            "segmentation_map": result.get("segmentation_map"),
            "lesion_detected": result.get("lesion_detected"),
            "confidence": result.get("confidence"),
            "detected_regions": result.get("detected_regions", [])
        } if result.get("success") else None
    )


@router.post("/detect", response_model=ApiResponse)
def run_detection(
    request: DetectionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    image = db.query(MedicalImage).filter(MedicalImage.id == request.image_id).first()
    if not image:
        return ApiResponse(success=False, message="影像不存在")

    if current_user.role != "admin" and image.hospital_id != current_user.hospital_id:
        raise HTTPException(status_code=403, detail="无权处理该影像")

    image_array = _load_image_array(db, image)
    if image_array is None:
        return ApiResponse(success=False, message="无法加载影像数据")

    result = fl_orchestrator.run_detection(request.model_id, image_array)

    if result.get("success"):
        image.has_lesion_detection = True
        image.lesion_detection_result = {
            "model_id": request.model_id,
            "detected_class": result.get("detected_class"),
            "class_id": result.get("class_id"),
            "confidence": result.get("confidence"),
            "is_abnormal": result.get("is_abnormal"),
            "all_probabilities": result.get("all_probabilities"),
            "processed_at": datetime.utcnow().isoformat()
        }
        db.commit()

        audit = AuditLog(
            user_id=current_user.id,
            hospital_id=image.hospital_id,
            action="ai_detection",
            target_type="image",
            target_id=str(image.id),
            details={"model_id": request.model_id,
                     "detected_class": result.get("detected_class"),
                     "confidence": result.get("confidence"),
                     "is_abnormal": result.get("is_abnormal")}
        )
        db.add(audit)
        db.commit()

    return ApiResponse(
        success=result.get("success", False),
        message=result.get("message", ""),
        data={
            "image_id": request.image_id,
            "detected_class": result.get("detected_class"),
            "class_id": result.get("class_id"),
            "confidence": result.get("confidence"),
            "is_abnormal": result.get("is_abnormal"),
            "all_probabilities": result.get("all_probabilities")
        } if result.get("success") else None
    )


@router.post("/full-analysis/{image_id}", response_model=ApiResponse)
def run_full_analysis(
    image_id: int,
    segmentation_model_id: Optional[int] = 1,
    detection_model_id: Optional[int] = 2,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    image = db.query(MedicalImage).filter(MedicalImage.id == image_id).first()
    if not image:
        return ApiResponse(success=False, message="影像不存在")

    if current_user.role != "admin" and image.hospital_id != current_user.hospital_id:
        raise HTTPException(status_code=403, detail="无权处理该影像")

    image_array = _load_image_array(db, image)
    if image_array is None:
        return ApiResponse(success=False, message="无法加载影像数据")

    seg_result = fl_orchestrator.run_segmentation(segmentation_model_id, image_array)
    det_result = fl_orchestrator.run_detection(detection_model_id, image_array)

    ai_diagnosis_parts = []
    if det_result.get("success"):
        cls = det_result.get("detected_class", "未知")
        conf = det_result.get("confidence", 0)
        abn = det_result.get("is_abnormal", False)
        status_text = "检测到异常" if abn else "未检测到明显异常"
        ai_diagnosis_parts.append(f"AI病灶识别结果：{status_text}。识别类别：{cls}，置信度：{conf:.2%}。")

    if seg_result.get("success"):
        regions = seg_result.get("detected_regions", [])
        if regions:
            region_names = [r.get("class_name", "") for r in regions]
            ai_diagnosis_parts.append(f"AI影像分割结果：检测到{len(regions)}个区域，包括：{', '.join(region_names)}。")
        else:
            ai_diagnosis_parts.append("AI影像分割结果：未检测到明显分割区域。")

        ai_diagnosis_parts.append(f"整体分割置信度：{seg_result.get('confidence', 0):.2%}。")

    ai_diagnosis = "\n".join(ai_diagnosis_parts)
    ai_confidence = (det_result.get("confidence", 0) + seg_result.get("confidence", 0)) / 2

    image.has_segmentation = seg_result.get("success", False)
    image.has_lesion_detection = det_result.get("success", False)
    if seg_result.get("success"):
        image.segmentation_result = {
            "model_id": segmentation_model_id,
            "confidence": seg_result.get("confidence"),
            "lesion_detected": seg_result.get("lesion_detected"),
            "detected_regions": seg_result.get("detected_regions", [])
        }
    if det_result.get("success"):
        image.lesion_detection_result = {
            "model_id": detection_model_id,
            "detected_class": det_result.get("detected_class"),
            "confidence": det_result.get("confidence"),
            "is_abnormal": det_result.get("is_abnormal")
        }
    db.commit()

    existing_report = db.query(DiagnosisReport).filter(
        DiagnosisReport.image_id == image_id
    ).first()

    if existing_report:
        existing_report.ai_diagnosis = ai_diagnosis
        existing_report.ai_confidence = ai_confidence
    else:
        new_report = DiagnosisReport(
            hospital_id=image.hospital_id,
            image_id=image.id,
            patient_id=image.patient_id,
            title=f"{image.body_part or ''}{image.image_type}AI诊断报告".strip(),
            ai_diagnosis=ai_diagnosis,
            ai_confidence=ai_confidence,
            status="draft",
            review_level=0,
            created_by=current_user.id
        )
        db.add(new_report)
    db.commit()

    audit = AuditLog(
        user_id=current_user.id,
        hospital_id=image.hospital_id,
        action="ai_full_analysis",
        target_type="image",
        target_id=str(image.id),
        details={"ai_confidence": ai_confidence}
    )
    db.add(audit)
    db.commit()

    return ApiResponse(success=True, message="AI综合分析完成", data={
        "segmentation": {
            "success": seg_result.get("success"),
            "detected_regions": seg_result.get("detected_regions", []),
            "confidence": seg_result.get("confidence")
        },
        "detection": {
            "success": det_result.get("success"),
            "detected_class": det_result.get("detected_class"),
            "is_abnormal": det_result.get("is_abnormal"),
            "confidence": det_result.get("confidence"),
            "all_probabilities": det_result.get("all_probabilities")
        },
        "ai_diagnosis": ai_diagnosis,
        "ai_confidence": ai_confidence,
        "report_created": not existing_report
    })
