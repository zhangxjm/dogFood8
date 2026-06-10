from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
import numpy as np
from datetime import datetime

from app.database import get_db
from app.models import MedicalImage, User, Hospital
from app.schemas import MedicalImageResponse, ApiResponse
from app.routers.auth import get_current_user, require_role
from app.services.dicom_service import dicom_processor
from app.services.minio_service import minio_storage
from app.config import settings

router = APIRouter(prefix="/api/images", tags=["医学影像"])


@router.get("", response_model=ApiResponse)
def list_images(
    skip: int = 0,
    limit: int = 50,
    hospital_id: Optional[int] = None,
    image_type: Optional[str] = None,
    patient_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(MedicalImage)

    if current_user.role != "admin" and current_user.hospital_id:
        query = query.filter(MedicalImage.hospital_id == current_user.hospital_id)

    if hospital_id:
        query = query.filter(MedicalImage.hospital_id == hospital_id)
    if image_type:
        query = query.filter(MedicalImage.image_type == image_type)
    if patient_id:
        query = query.filter(MedicalImage.patient_id.contains(patient_id))

    total = query.count()
    images = query.order_by(MedicalImage.created_at.desc()).offset(skip).limit(limit).all()

    result = []
    for img in images:
        resp = MedicalImageResponse.model_validate(img).model_dump()
        result.append(resp)

    return ApiResponse(success=True, data={
        "items": result,
        "total": total,
        "skip": skip,
        "limit": limit
    })


@router.get("/{image_id}", response_model=ApiResponse)
def get_image(
    image_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    image = db.query(MedicalImage).filter(MedicalImage.id == image_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="影像不存在")

    if current_user.role != "admin" and image.hospital_id != current_user.hospital_id:
        raise HTTPException(status_code=403, detail="无权访问该影像")

    resp = MedicalImageResponse.model_validate(image).model_dump()

    if minio_storage.is_available() and image.minio_bucket and image.minio_object_key:
        preview_url = minio_storage.get_presigned_url(image.minio_bucket, image.minio_object_key)
        if preview_url:
            resp["preview_url"] = preview_url

    return ApiResponse(success=True, data=resp)


@router.post("/upload", response_model=ApiResponse)
async def upload_image(
    file: UploadFile = File(...),
    patient_id: str = Form(...),
    patient_name: Optional[str] = Form(None),
    image_type: str = Form("CT"),
    body_part: str = Form(""),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        file_bytes = await file.read()
        filename = file.filename or f"image_{uuid.uuid4()}.dcm"

        hospital = db.query(Hospital).filter(Hospital.id == current_user.hospital_id).first()
        hospital_code = hospital.code if hospital else f"HOSP{current_user.hospital_id or 0}"

        process_result = dicom_processor.process_upload(
            file_bytes, filename, hospital_code, patient_id
        )

        if not process_result.get("success"):
            return ApiResponse(success=False, message=f"文件处理失败: {process_result.get('error')}")

        metadata = process_result.get("metadata", {})

        minio_object_key = f"{hospital_code}/{image_type.lower()}/{patient_id}_{filename}"
        minio_bucket = settings.MINIO_BUCKET_IMAGES

        if minio_storage.is_available():
            minio_storage.upload_file(minio_bucket, minio_object_key, file_bytes,
                                     "application/dicom")

        image = MedicalImage(
            hospital_id=current_user.hospital_id or 1,
            patient_id=patient_id,
            patient_name=patient_name,
            study_instance_uid=metadata.get("StudyInstanceUID", str(uuid.uuid4())),
            series_instance_uid=metadata.get("SeriesInstanceUID", str(uuid.uuid4())),
            image_type=image_type,
            body_part=body_part or metadata.get("BodyPartExamined", ""),
            minio_bucket=minio_bucket,
            minio_object_key=minio_object_key,
            file_name=filename,
            file_size=len(file_bytes),
            has_segmentation=False,
            has_lesion_detection=False,
            uploaded_by=current_user.id
        )
        db.add(image)
        db.commit()
        db.refresh(image)

        resp = MedicalImageResponse.model_validate(image).model_dump()
        resp["preview_base64"] = process_result.get("preview_base64")
        resp["metadata"] = metadata
        resp["is_dicom"] = process_result.get("is_dicom")

        return ApiResponse(success=True, message="影像上传成功", data=resp)

    except Exception as e:
        db.rollback()
        return ApiResponse(success=False, message=f"上传失败: {str(e)}")


@router.get("/{image_id}/preview", response_model=ApiResponse)
def get_image_preview(
    image_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    image = db.query(MedicalImage).filter(MedicalImage.id == image_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="影像不存在")

    if current_user.role != "admin" and image.hospital_id != current_user.hospital_id:
        raise HTTPException(status_code=403, detail="无权访问该影像")

    file_bytes = None
    if minio_storage.is_available() and image.minio_bucket and image.minio_object_key:
        file_bytes = minio_storage.download_file(image.minio_bucket, image.minio_object_key)

    if file_bytes is None:
        import os
        from pathlib import Path
        local_path = Path(settings.DICOM_STORAGE_PATH)
        if image.hospital_id:
            hospital = db.query(Hospital).filter(Hospital.id == image.hospital_id).first()
            h_code = hospital.code if hospital else f"HOSP{image.hospital_id}"
            possible_path = local_path / h_code / image.patient_id / image.file_name
            if possible_path.exists():
                with open(possible_path, "rb") as f:
                    file_bytes = f.read()

    if file_bytes is None:
        return ApiResponse(success=False, message="无法获取影像数据")

    result = dicom_processor.read_dicom(file_bytes)
    if not result.get("success"):
        return ApiResponse(success=False, message=result.get("error", "无法读取影像"))

    pixel_array = result.get("pixel_array")
    preview_base64 = dicom_processor.generate_dicom_preview(pixel_array) if pixel_array is not None else None

    return ApiResponse(success=True, data={
        "preview_base64": preview_base64,
        "metadata": result.get("metadata", {}),
        "window_presets": dicom_processor.get_ct_window_presets()
    })


@router.delete("/{image_id}", response_model=ApiResponse)
def delete_image(
    image_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin", "doctor"))
):
    image = db.query(MedicalImage).filter(MedicalImage.id == image_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="影像不存在")

    if current_user.role != "admin" and image.hospital_id != current_user.hospital_id:
        raise HTTPException(status_code=403, detail="无权删除该影像")

    if minio_storage.is_available() and image.minio_bucket and image.minio_object_key:
        minio_storage.delete_file(image.minio_bucket, image.minio_object_key)

    db.delete(image)
    db.commit()

    return ApiResponse(success=True, message="影像删除成功")
