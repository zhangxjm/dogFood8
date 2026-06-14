from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from .. import schemas, crud

router = APIRouter(prefix="/api/incidents", tags=["突发事件"])


@router.get("", response_model=List[schemas.Incident])
def list_incidents(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    type: Optional[str] = None,
    level: Optional[str] = None,
    db: Session = Depends(get_db),
):
    return crud.get_incidents(db, skip=skip, limit=limit, status_filter=status,
                              type_filter=type, level_filter=level)


@router.get("/{incident_id}", response_model=schemas.Incident)
def get_incident(incident_id: int, db: Session = Depends(get_db)):
    incident = crud.get_incident(db, incident_id)
    if not incident:
        raise HTTPException(status_code=404, detail="事件不存在")
    return incident


@router.post("", response_model=schemas.Incident, status_code=201)
def create_incident(incident: schemas.IncidentCreate, db: Session = Depends(get_db)):
    return crud.create_incident(db, incident)


@router.put("/{incident_id}", response_model=schemas.Incident)
def update_incident(incident_id: int, incident_update: schemas.IncidentUpdate,
                    db: Session = Depends(get_db)):
    updated = crud.update_incident(db, incident_id, incident_update)
    if not updated:
        raise HTTPException(status_code=404, detail="事件不存在")
    return updated


@router.post("/{incident_id}/one-click-dispatch", response_model=schemas.OneClickDispatchResponse)
def one_click_dispatch(incident_id: int, db: Session = Depends(get_db)):
    return crud.one_click_dispatch(db, incident_id)
