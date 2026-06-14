from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from datetime import datetime
import pandas as pd
import json

from ..database import get_db
from .. import models
from ..data_lake import get_iceberg_lake, get_dask_engine

router = APIRouter(prefix="/api/data-lake", tags=["湖仓一体(Iceberg)"])


@router.get("/tables")
def list_tables():
    lake = get_iceberg_lake()
    return {"tables": lake.list_tables(), "warehouse": lake.warehouse_dir}


@router.post("/sync-incidents")
def sync_incidents_to_lake(db: Session = Depends(get_db)):
    lake = get_iceberg_lake()
    incidents = db.query(models.Incident).all()

    rows = []
    for inc in incidents:
        rows.append({
            "id": inc.id,
            "title": inc.title,
            "type": inc.type,
            "level": inc.level,
            "description": inc.description or "",
            "longitude": inc.longitude,
            "latitude": inc.latitude,
            "address": inc.address or "",
            "reporter": inc.reporter or "",
            "reporter_phone": inc.reporter_phone or "",
            "status": inc.status,
            "casualties": inc.casualties or 0,
            "created_at": inc.created_at.isoformat() if inc.created_at else None,
            "updated_at": inc.updated_at.isoformat() if inc.updated_at else None,
            "closed_at": inc.closed_at.isoformat() if inc.closed_at else None,
        })

    df = pd.DataFrame(rows)
    now = datetime.now()
    partition = {
        "year": now.year,
        "month": f"{now.month:02d}",
        "day": f"{now.day:02d}",
    }
    result = lake.write_data("incidents", df, partition_values=partition)
    return result


@router.post("/sync-dispatches")
def sync_dispatches_to_lake(db: Session = Depends(get_db)):
    lake = get_iceberg_lake()
    dispatches = db.query(models.DispatchRecord).all()

    rows = []
    for d in dispatches:
        rows.append({
            "id": d.id,
            "incident_id": d.incident_id,
            "resource_id": d.resource_id,
            "status": d.status,
            "route_info": d.route_info or "",
            "estimated_arrival": d.estimated_arrival.isoformat() if d.estimated_arrival else None,
            "actual_arrival": d.actual_arrival.isoformat() if d.actual_arrival else None,
            "completed_at": d.completed_at.isoformat() if d.completed_at else None,
            "notes": d.notes or "",
            "created_at": d.created_at.isoformat() if d.created_at else None,
        })

    df = pd.DataFrame(rows)
    now = datetime.now()
    partition = {
        "year": now.year,
        "month": f"{now.month:02d}",
    }
    result = lake.write_data("dispatch_records", df, partition_values=partition)
    return result


@router.post("/sync-resources")
def sync_resources_to_lake(db: Session = Depends(get_db)):
    lake = get_iceberg_lake()
    resources = db.query(models.EmergencyResource).all()

    rows = []
    for r in resources:
        rows.append({
            "id": r.id,
            "name": r.name,
            "type": r.type,
            "status": r.status,
            "department_id": r.department_id or 0,
            "quantity": r.quantity or 1,
            "longitude": r.longitude,
            "latitude": r.latitude,
            "capacity": r.capacity or 0,
            "equipment": r.equipment or "",
            "created_at": r.created_at.isoformat() if r.created_at else None,
        })

    df = pd.DataFrame(rows)
    result = lake.write_data("emergency_resources", df)
    return result


@router.get("/tables/{table_name}/data")
def query_table_data(
    table_name: str,
    limit: int = Query(default=100, ge=1, le=10000),
    type_filter: Optional[str] = None,
):
    lake = get_iceberg_lake()
    filters = {}
    if type_filter:
        filters["type"] = type_filter
    df = lake.query_table(table_name, filters=filters if filters else None)
    if df is None:
        raise HTTPException(status_code=404, detail=f"表 {table_name} 不存在")

    if limit:
        df = df.head(limit)

    return {
        "table": table_name,
        "count": len(df),
        "columns": list(df.columns),
        "data": df.where(pd.notnull(df), None).to_dict(orient="records"),
    }


@router.post("/dask/process-incidents")
def dask_process_incidents(db: Session = Depends(get_db)):
    dask_engine = get_dask_engine()

    incidents = db.query(models.Incident).all()
    rows = []
    for inc in incidents:
        rows.append({
            "id": inc.id,
            "type": inc.type,
            "level": inc.level,
            "status": inc.status,
            "casualties": inc.casualties or 0,
            "longitude": inc.longitude,
            "latitude": inc.latitude,
            "created_at": inc.created_at,
        })
    df = pd.DataFrame(rows)

    analysis = dask_engine.compute_incident_analysis(df)
    prediction = dask_engine.predictive_analysis(df)

    return {
        "dask_analysis": analysis,
        "prediction": prediction,
        "timestamp": datetime.now().isoformat(),
    }


@router.get("/health")
def health_check():
    try:
        dask = get_dask_engine()
        lake = get_iceberg_lake()
        tables = lake.list_tables()
        return {
            "status": "healthy",
            "timestamp": datetime.now().isoformat(),
            "dask_available": dask.client is not None,
            "iceberg_warehouse": lake.warehouse_dir,
            "table_count": len(tables),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"健康检查失败: {str(e)}")
