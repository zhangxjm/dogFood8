from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app.database import get_db
from app.models import DiagnosisReport, MedicalImage, User, AuditLog
from app.schemas import (DiagnosisReportCreate, DiagnosisReportUpdate,
                         DiagnosisReportResponse, ApiResponse)
from app.routers.auth import get_current_user, require_role
from app.services.kafka_service import kafka_service

router = APIRouter(prefix="/api/reports", tags=["诊断报告"])


@router.get("", response_model=ApiResponse)
def list_reports(
    skip: int = 0,
    limit: int = 50,
    status: Optional[str] = None,
    hospital_id: Optional[int] = None,
    patient_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(DiagnosisReport)

    if current_user.role != "admin" and current_user.hospital_id:
        query = query.filter(DiagnosisReport.hospital_id == current_user.hospital_id)

    if status:
        query = query.filter(DiagnosisReport.status == status)
    if hospital_id:
        query = query.filter(DiagnosisReport.hospital_id == hospital_id)
    if patient_id:
        query = query.filter(DiagnosisReport.patient_id.contains(patient_id))

    total = query.count()
    reports = query.order_by(DiagnosisReport.created_at.desc()).offset(skip).limit(limit).all()

    return ApiResponse(success=True, data={
        "items": [DiagnosisReportResponse.model_validate(r).model_dump() for r in reports],
        "total": total,
        "skip": skip,
        "limit": limit
    })


@router.get("/{report_id}", response_model=ApiResponse)
def get_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    report = db.query(DiagnosisReport).filter(DiagnosisReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="报告不存在")

    if current_user.role != "admin" and report.hospital_id != current_user.hospital_id:
        raise HTTPException(status_code=403, detail="无权访问该报告")

    image = db.query(MedicalImage).filter(MedicalImage.id == report.image_id).first()

    data = DiagnosisReportResponse.model_validate(report).model_dump()
    if image:
        data["image"] = {
            "id": image.id,
            "image_type": image.image_type,
            "body_part": image.body_part,
            "file_name": image.file_name
        }

    return ApiResponse(success=True, data=data)


@router.post("", response_model=ApiResponse)
def create_report(
    request: DiagnosisReportCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    image = db.query(MedicalImage).filter(MedicalImage.id == request.image_id).first()
    if not image:
        return ApiResponse(success=False, message="关联的影像不存在")

    report = DiagnosisReport(
        **request.model_dump(),
        status="draft",
        review_level=0,
        created_by=current_user.id
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    audit = AuditLog(
        user_id=current_user.id,
        hospital_id=report.hospital_id,
        action="create_report",
        target_type="report",
        target_id=str(report.id),
        details={"report_title": request.title}
    )
    db.add(audit)
    db.commit()

    return ApiResponse(success=True, message="报告创建成功",
                       data=DiagnosisReportResponse.model_validate(report).model_dump())


@router.put("/{report_id}", response_model=ApiResponse)
def update_report(
    report_id: int,
    request: DiagnosisReportUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    report = db.query(DiagnosisReport).filter(DiagnosisReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="报告不存在")

    if current_user.role != "admin" and report.hospital_id != current_user.hospital_id:
        raise HTTPException(status_code=403, detail="无权修改该报告")

    if request.content:
        report.content = request.content
    if request.doctor_diagnosis:
        report.doctor_diagnosis = request.doctor_diagnosis
    if request.status and request.status in ["draft", "submitted"]:
        report.status = request.status
        if request.status == "submitted" and not report.submitted_at:
            report.submitted_at = datetime.utcnow()

    db.commit()
    db.refresh(report)

    return ApiResponse(success=True, message="报告更新成功",
                       data=DiagnosisReportResponse.model_validate(report).model_dump())


@router.post("/{report_id}/submit", response_model=ApiResponse)
def submit_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    report = db.query(DiagnosisReport).filter(DiagnosisReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="报告不存在")

    if report.status == "submitted":
        return ApiResponse(success=False, message="报告已提交")

    report.status = "submitted"
    report.submitted_at = datetime.utcnow()
    db.commit()
    db.refresh(report)

    kafka_service.send_diagnosis_notification({
        "event_type": "report_submitted",
        "report_id": report.id,
        "patient_id": report.patient_id,
        "hospital_id": report.hospital_id,
        "submitted_by": current_user.id,
        "submitted_at": report.submitted_at.isoformat()
    })

    return ApiResponse(success=True, message="报告提交成功，等待审核",
                       data=DiagnosisReportResponse.model_validate(report).model_dump())


@router.post("/{report_id}/review", response_model=ApiResponse)
def review_report(
    report_id: int,
    request: DiagnosisReportUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("reviewer", "auditor", "admin"))
):
    report = db.query(DiagnosisReport).filter(DiagnosisReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="报告不存在")

    if report.status != "submitted":
        return ApiResponse(success=False, message="只有已提交的报告可以审核")

    new_level = report.review_level + 1

    if new_level == 1:
        report.reviewer_1_id = current_user.id
        report.review_1_comment = request.review_comment or ""
    elif new_level == 2:
        report.reviewer_2_id = current_user.id
        report.review_2_comment = request.review_comment or ""
    elif new_level >= 3:
        report.reviewer_3_id = current_user.id
        report.review_3_comment = request.review_comment or ""
        report.status = "approved"
        report.reviewed_at = datetime.utcnow()

    report.review_level = new_level
    db.commit()
    db.refresh(report)

    audit = AuditLog(
        user_id=current_user.id,
        hospital_id=report.hospital_id,
        action="review_report",
        target_type="report",
        target_id=str(report.id),
        details={"level": new_level, "comment": request.review_comment}
    )
    db.add(audit)
    db.commit()

    kafka_service.send_diagnosis_notification({
        "event_type": "report_reviewed",
        "report_id": report.id,
        "review_level": new_level,
        "reviewer_id": current_user.id,
        "status": report.status
    })

    return ApiResponse(success=True, message=f"第{new_level}级审核完成",
                       data=DiagnosisReportResponse.model_validate(report).model_dump())


@router.post("/{report_id}/reject", response_model=ApiResponse)
def reject_report(
    report_id: int,
    request: DiagnosisReportUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("reviewer", "auditor", "admin"))
):
    report = db.query(DiagnosisReport).filter(DiagnosisReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="报告不存在")

    report.status = "rejected"
    if report.review_level == 0:
        report.review_1_comment = request.review_comment or "报告被驳回"
    elif report.review_level == 1:
        report.review_2_comment = request.review_comment or "报告被驳回"
    else:
        report.review_3_comment = request.review_comment or "报告被驳回"

    db.commit()
    db.refresh(report)

    return ApiResponse(success=True, message="报告已被驳回",
                       data=DiagnosisReportResponse.model_validate(report).model_dump())


@router.delete("/{report_id}", response_model=ApiResponse)
def delete_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    report = db.query(DiagnosisReport).filter(DiagnosisReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="报告不存在")

    db.delete(report)
    db.commit()

    return ApiResponse(success=True, message="报告删除成功")
