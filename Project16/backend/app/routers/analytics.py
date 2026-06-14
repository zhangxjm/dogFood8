from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from datetime import datetime
import pandas as pd
import json

from ..database import get_db
from .. import models, schemas, crud
from ..data_lake import get_dask_engine, get_iceberg_lake

router = APIRouter(prefix="/api/analytics", tags=["数据分析"])


@router.get("/statistics", response_model=schemas.StatsResponse)
def get_statistics(db: Session = Depends(get_db)):
    return crud.get_statistics(db)


@router.get("/overview")
def get_overview(db: Session = Depends(get_db)):
    dask = get_dask_engine()

    incidents = db.query(models.Incident).all()
    incident_dicts = []
    for inc in incidents:
        incident_dicts.append({
            "id": inc.id,
            "type": inc.type,
            "level": inc.level,
            "status": inc.status,
            "longitude": inc.longitude,
            "latitude": inc.latitude,
            "casualties": inc.casualties or 0,
            "created_at": inc.created_at.isoformat() if inc.created_at else None,
        })
    incidents_df = pd.DataFrame(incident_dicts)

    resources = db.query(models.EmergencyResource).all()
    resource_dicts = []
    for r in resources:
        resource_dicts.append({
            "id": r.id,
            "type": r.type,
            "status": r.status,
            "department_id": r.department_id,
            "quantity": r.quantity or 1,
            "capacity": r.capacity or 0,
            "longitude": r.longitude,
            "latitude": r.latitude,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        })
    resources_df = pd.DataFrame(resource_dicts)

    resource_stats = dask.compute_resources_aggregation(resources_df)
    incident_stats = dask.compute_incident_analysis(incidents_df)
    prediction = dask.predictive_analysis(incidents_df)

    crud.log_analytics(
        db,
        action="overview_dashboard",
        params="{}",
        result=json.dumps({"resource_engine": resource_stats.get("compute_engine")}, ensure_ascii=False),
        duration_ms=resource_stats.get("compute_ms", 0) + incident_stats.get("compute_ms", 0),
    )

    return {
        "resources_aggregation": resource_stats,
        "incidents_analysis": incident_stats,
        "prediction": prediction,
        "timestamp": datetime.now().isoformat(),
    }


@router.get("/heatmap-data")
def get_heatmap_data(db: Session = Depends(get_db), type_filter: str = None,
                     days: int = 30):
    from datetime import timedelta
    cutoff = datetime.now() - timedelta(days=days)
    query = db.query(models.Incident).filter(models.Incident.created_at >= cutoff)
    if type_filter:
        query = query.filter(models.Incident.type == type_filter)
    incidents = query.all()

    heatmap = []
    for inc in incidents:
        weight = 1
        if inc.level == schemas.IncidentLevel.important.value:
            weight = 2
        elif inc.level == schemas.IncidentLevel.major.value:
            weight = 4
        elif inc.level == schemas.IncidentLevel.catastrophic.value:
            weight = 8
        heatmap.append({
            "lng": inc.longitude,
            "lat": inc.latitude,
            "weight": weight,
            "type": inc.type,
            "level": inc.level,
        })

    return {"count": len(heatmap), "data": heatmap}


@router.get("/dispatch-efficiency")
def get_dispatch_efficiency(db: Session = Depends(get_db), days: int = 90):
    from datetime import timedelta
    cutoff = datetime.now() - timedelta(days=days)

    dispatches = (
        db.query(models.DispatchRecord)
        .filter(models.DispatchRecord.created_at >= cutoff)
        .all()
    )

    avg_arrival_minutes = []
    on_time_rate = 0
    total_with_actual = 0

    for d in dispatches:
        if d.actual_arrival and d.estimated_arrival:
            total_with_actual += 1
            actual = (d.actual_arrival - d.created_at).total_seconds() / 60
            avg_arrival_minutes.append(actual)
            if d.actual_arrival <= d.estimated_arrival:
                on_time_rate += 1

    return {
        "total_dispatches": len(dispatches),
        "analyzed_period_days": days,
        "avg_arrival_minutes": round(sum(avg_arrival_minutes) / len(avg_arrival_minutes), 1) if avg_arrival_minutes else 0,
        "on_time_rate_percent": round(on_time_rate / total_with_actual * 100, 1) if total_with_actual > 0 else 0,
        "dispatches_with_timing": total_with_actual,
    }
