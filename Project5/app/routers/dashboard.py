from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

from app.database import get_db
from app.models import Hospital, User, MedicalImage, DiagnosisReport, FLModel, AuditLog
from app.schemas import ApiResponse, DashboardStats
from app.routers.auth import get_current_user
from app.fl.orchestrator import fl_orchestrator

router = APIRouter(prefix="/api/dashboard", tags=["仪表盘"])


@router.get("/stats", response_model=ApiResponse)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    total_hospitals = db.query(Hospital).count()
    total_users = db.query(User).count()
    total_images = db.query(MedicalImage).count()
    total_reports = db.query(DiagnosisReport).count()
    pending_reports = db.query(DiagnosisReport).filter(
        DiagnosisReport.status.in_(["draft", "submitted"])
    ).count()
    approved_reports = db.query(DiagnosisReport).filter(
        DiagnosisReport.status == "approved"
    ).count()
    total_models = db.query(FLModel).count()
    active_trainings = len(fl_orchestrator.get_active_trainings())

    recent_images = db.query(MedicalImage).order_by(
        MedicalImage.created_at.desc()
    ).limit(5).all()

    recent_reports = db.query(DiagnosisReport).order_by(
        DiagnosisReport.created_at.desc()
    ).limit(5).all()

    images_by_type = {}
    for img in db.query(MedicalImage).all():
        itype = img.image_type or "Unknown"
        images_by_type[itype] = images_by_type.get(itype, 0) + 1

    reports_by_status = {}
    for r in db.query(DiagnosisReport).all():
        status = r.status or "unknown"
        reports_by_status[status] = reports_by_status.get(status, 0) + 1

    status_names = {
        "draft": "草稿",
        "submitted": "待审核",
        "reviewed": "已审核",
        "approved": "已批准",
        "rejected": "已驳回"
    }
    reports_by_status_cn = {}
    for k, v in reports_by_status.items():
        reports_by_status_cn[status_names.get(k, k)] = v

    today = datetime.utcnow().date()
    today_images = db.query(MedicalImage).filter(
        MedicalImage.created_at >= datetime(today.year, today.month, today.day)
    ).count()
    today_reports = db.query(DiagnosisReport).filter(
        DiagnosisReport.created_at >= datetime(today.year, today.month, today.day)
    ).count()

    return ApiResponse(success=True, data={
        "total_hospitals": total_hospitals,
        "total_users": total_users,
        "total_images": total_images,
        "total_reports": total_reports,
        "pending_reports": pending_reports,
        "approved_reports": approved_reports,
        "total_models": total_models,
        "active_trainings": active_trainings,
        "today_images": today_images,
        "today_reports": today_reports,
        "images_by_type": images_by_type,
        "reports_by_status": reports_by_status_cn,
        "recent_images": [
            {"id": i.id, "patient_id": i.patient_id, "image_type": i.image_type,
             "body_part": i.body_part, "created_at": i.created_at.isoformat() if i.created_at else None}
            for i in recent_images
        ],
        "recent_reports": [
            {"id": r.id, "patient_id": r.patient_id, "title": r.title,
             "status": r.status, "created_at": r.created_at.isoformat() if r.created_at else None}
            for r in recent_reports
        ]
    })


@router.get("/audit-logs", response_model=ApiResponse)
def get_audit_logs(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        return ApiResponse(success=False, message="仅管理员可查看审计日志")

    logs = db.query(AuditLog).order_by(
        AuditLog.created_at.desc()
    ).offset(skip).limit(limit).all()

    total = db.query(AuditLog).count()

    action_names = {
        "create_report": "创建报告",
        "review_report": "审核报告",
        "ai_segmentation": "AI分割",
        "ai_detection": "AI检测",
        "ai_full_analysis": "AI综合分析"
    }

    return ApiResponse(success=True, data={
        "items": [
            {
                "id": l.id,
                "user_id": l.user_id,
                "hospital_id": l.hospital_id,
                "action": action_names.get(l.action, l.action),
                "target_type": l.target_type,
                "target_id": l.target_id,
                "ip_address": l.ip_address,
                "details": l.details,
                "created_at": l.created_at.isoformat() if l.created_at else None
            }
            for l in logs
        ],
        "total": total
    })
