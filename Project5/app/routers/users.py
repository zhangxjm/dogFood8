from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
import hashlib

from app.database import get_db
from app.models import User, Hospital
from app.schemas import UserCreate, UserResponse, ApiResponse
from app.routers.auth import get_current_user, require_role, hash_password

router = APIRouter(prefix="/api/users", tags=["用户管理"])


@router.get("", response_model=ApiResponse)
def list_users(
    skip: int = 0,
    limit: int = 100,
    role: Optional[str] = None,
    hospital_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(User)
    if role:
        query = query.filter(User.role == role)
    if hospital_id:
        query = query.filter(User.hospital_id == hospital_id)
    if current_user.role != "admin" and current_user.hospital_id:
        query = query.filter(User.hospital_id == current_user.hospital_id)

    total = query.count()
    users = query.offset(skip).limit(limit).all()
    return ApiResponse(success=True, data={
        "items": [UserResponse.model_validate(u).model_dump() for u in users],
        "total": total
    })


@router.get("/{user_id}", response_model=ApiResponse)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")

    if current_user.role != "admin" and user.hospital_id != current_user.hospital_id:
        raise HTTPException(status_code=403, detail="无权访问该用户")

    return ApiResponse(success=True, data=UserResponse.model_validate(user).model_dump())


@router.post("", response_model=ApiResponse)
def create_user(
    request: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    existing = db.query(User).filter(User.username == request.username).first()
    if existing:
        return ApiResponse(success=False, message="用户名已存在")

    user = User(
        username=request.username,
        password_hash=hash_password(request.password),
        real_name=request.real_name,
        role=request.role,
        hospital_id=request.hospital_id,
        email=request.email,
        phone=request.phone,
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return ApiResponse(success=True, message="用户创建成功",
                       data=UserResponse.model_validate(user).model_dump())


@router.put("/{user_id}", response_model=ApiResponse)
def update_user(
    user_id: int,
    request: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")

    user.username = request.username
    if request.password:
        user.password_hash = hash_password(request.password)
    user.real_name = request.real_name
    user.role = request.role
    user.hospital_id = request.hospital_id
    user.email = request.email
    user.phone = request.phone

    db.commit()
    db.refresh(user)
    return ApiResponse(success=True, message="用户更新成功",
                       data=UserResponse.model_validate(user).model_dump())


@router.delete("/{user_id}", response_model=ApiResponse)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")

    if user.id == current_user.id:
        return ApiResponse(success=False, message="不能删除自己")

    user.is_active = False
    db.commit()
    return ApiResponse(success=True, message="用户已禁用")
