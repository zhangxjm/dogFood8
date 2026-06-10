from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app.database import get_db
from app.models import FLModel, TrainingTask, AggregationRecord, Hospital, User
from app.schemas import (FLModelCreate, FLModelResponse, TrainingStartRequest,
                         ClientUpdateRequest, TrainingTaskResponse,
                         AggregationRecordResponse, ApiResponse)
from app.routers.auth import get_current_user, require_role
from app.fl.orchestrator import fl_orchestrator

router = APIRouter(prefix="/api/fl", tags=["联邦学习"])


@router.get("/models", response_model=ApiResponse)
def list_models(
    skip: int = 0,
    limit: int = 50,
    model_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(FLModel)
    if model_type:
        query = query.filter(FLModel.model_type == model_type)
    total = query.count()
    models = query.order_by(FLModel.created_at.desc()).offset(skip).limit(limit).all()
    return ApiResponse(success=True, data={
        "items": [FLModelResponse.model_validate(m).model_dump() for m in models],
        "total": total
    })


@router.get("/models/{model_id}", response_model=ApiResponse)
def get_model(
    model_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    model = db.query(FLModel).filter(FLModel.id == model_id).first()
    if not model:
        raise HTTPException(status_code=404, detail="模型不存在")
    return ApiResponse(success=True, data=FLModelResponse.model_validate(model).model_dump())


@router.post("/models", response_model=ApiResponse)
def create_model(
    request: FLModelCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin"))
):
    model = FLModel(**request.model_dump())
    db.add(model)
    db.commit()
    db.refresh(model)

    fl_orchestrator._init_model_in_memory(model)

    return ApiResponse(success=True, message="模型创建成功",
                       data=FLModelResponse.model_validate(model).model_dump())


@router.post("/training/start", response_model=ApiResponse)
def start_training(
    request: TrainingStartRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin", "reviewer"))
):
    result = fl_orchestrator.start_training_round(
        model_id=request.model_id,
        hospital_ids=request.hospital_ids,
        num_rounds=request.num_rounds
    )

    if result.get("success"):
        def run_simulated_training():
            import time
            time.sleep(2)
            training_id = result["training_id"]
            hospital_ids = result["hospitals"]
            model = db.query(FLModel).filter(FLModel.id == request.model_id).first()
            if not model:
                return

            training_round = result["round"]
            for hid in hospital_ids:
                task = db.query(TrainingTask).filter(
                    TrainingTask.model_id == request.model_id,
                    TrainingTask.hospital_id == hid,
                    TrainingTask.round_number == training_round
                ).first()
                if task:
                    fl_orchestrator.simulate_client_training(
                        training_id=training_id,
                        task_id=task.task_id,
                        hospital_id=hid,
                        model_id=request.model_id,
                        model_type=model.model_type,
                        num_classes=model.num_classes,
                        epochs=5,
                        batch_size=32,
                        learning_rate=0.001
                    )
                time.sleep(1)

        background_tasks.add_task(run_simulated_training)

    return ApiResponse(success=result.get("success", False),
                       message=result.get("message", ""),
                       data=result)


@router.post("/training/update", response_model=ApiResponse)
def submit_training_update(
    request: ClientUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = fl_orchestrator.submit_client_update(
        training_id=request.training_id,
        task_id=request.task_id,
        client_weights_data=request.client_weights,
        metrics=request.metrics,
        num_samples=request.num_samples,
        hospital_id=request.hospital_id
    )
    return ApiResponse(success=result.get("success", False),
                       message=result.get("message", ""),
                       data=result)


@router.get("/training/{training_id}/status", response_model=ApiResponse)
def get_training_status(
    training_id: str,
    current_user: User = Depends(get_current_user)
):
    result = fl_orchestrator.get_training_status(training_id)
    return ApiResponse(success=result.get("success", False),
                       message=result.get("message", ""),
                       data=result)


@router.get("/training/active", response_model=ApiResponse)
def get_active_trainings(
    current_user: User = Depends(get_current_user)
):
    result = fl_orchestrator.get_active_trainings()
    return ApiResponse(success=True, data=result)


@router.get("/models/{model_id}/tasks", response_model=ApiResponse)
def list_model_tasks(
    model_id: int,
    round_number: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(TrainingTask).filter(TrainingTask.model_id == model_id)
    if round_number:
        query = query.filter(TrainingTask.round_number == round_number)
    tasks = query.order_by(TrainingTask.created_at.desc()).all()
    return ApiResponse(success=True, data=[
        TrainingTaskResponse.model_validate(t).model_dump() for t in tasks
    ])


@router.get("/models/{model_id}/aggregations", response_model=ApiResponse)
def list_aggregations(
    model_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    records = db.query(AggregationRecord).filter(
        AggregationRecord.model_id == model_id
    ).order_by(AggregationRecord.created_at.desc()).all()
    return ApiResponse(success=True, data=[
        AggregationRecordResponse.model_validate(r).model_dump() for r in records
    ])


@router.get("/stats", response_model=ApiResponse)
def get_fl_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    total_models = db.query(FLModel).count()
    active_models = db.query(FLModel).filter(FLModel.is_active == True).count()
    total_tasks = db.query(TrainingTask).count()
    completed_tasks = db.query(TrainingTask).filter(TrainingTask.status == "completed").count()
    failed_tasks = db.query(TrainingTask).filter(TrainingTask.status == "failed").count()
    total_aggregations = db.query(AggregationRecord).count()

    recent_aggregations = db.query(AggregationRecord).order_by(
        AggregationRecord.created_at.desc()
    ).limit(5).all()

    active_trainings = fl_orchestrator.get_active_trainings()

    return ApiResponse(success=True, data={
        "total_models": total_models,
        "active_models": active_models,
        "total_training_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "failed_tasks": failed_tasks,
        "total_aggregations": total_aggregations,
        "active_trainings_count": len(active_trainings),
        "recent_aggregations": [
            AggregationRecordResponse.model_validate(a).model_dump()
            for a in recent_aggregations
        ]
    })
