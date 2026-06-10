from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import Hospital, User
from app.schemas import HospitalCreate, HospitalResponse, ApiResponse, UserCreate, UserResponse
from app.routers.auth import get_current_user, require_role

router = APIRouter(prefix="/api/hospitals", tags=["医院管理"])


@router.get("", response_model=ApiResponse)
def list_hospitals(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    hospitals = db.query(Hospital).offset(skip).limit(limit).all()
    total = db.query(Hospital).count()
    return ApiResponse(success=True, data={
        "items": [HospitalResponse.model_validate(h).model_dump() for h in hospitals],
        "total": total,
        "skip": skip,
        "limit": limit
    })


@router.get("/{hospital_id}", response_model=ApiResponse)
def get_hospital(
    hospital_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    hospital = db.query(Hospital).filter(Hospital.id == hospital_id).first()
    if not hospital:
        raise HTTPException(status_code=404, detail="医院不存在")
    return ApiResponse(success=True, data=HospitalResponse.model_validate(hospital).model_dump())


@router.post("", response_model=ApiResponse)
def create_hospital(
    request: HospitalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    existing = db.query(Hospital).filter(Hospital.code == request.code).first()
    if existing:
        return ApiResponse(success=False, message="医院编码已存在")

    hospital = Hospital(**request.model_dump())
    db.add(hospital)
    db.commit()
    db.refresh(hospital)
    return ApiResponse(success=True, message="医院创建成功",
                       data=HospitalResponse.model_validate(hospital).model_dump())


@router.put("/{hospital_id}", response_model=ApiResponse)
def update_hospital(
    hospital_id: int,
    request: HospitalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    hospital = db.query(Hospital).filter(Hospital.id == hospital_id).first()
    if not hospital:
        raise HTTPException(status_code=404, detail="医院不存在")

    for key, value in request.model_dump().items():
        setattr(hospital, key, value)
    db.commit()
    db.refresh(hospital)
    return ApiResponse(success=True, message="医院更新成功",
                       data=HospitalResponse.model_validate(hospital).model_dump())


@router.get("/{hospital_id}/users", response_model=ApiResponse)
def list_hospital_users(
    hospital_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    users = db.query(User).filter(User.hospital_id == hospital_id).all()
    return ApiResponse(success=True, data=[
        UserResponse.model_validate(u).model_dump() for u in users
    ])
