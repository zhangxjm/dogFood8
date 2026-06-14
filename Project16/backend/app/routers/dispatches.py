from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from .. import schemas, crud

router = APIRouter(prefix="/api/dispatches", tags=["调度记录"])


@router.get("", response_model=List[schemas.Dispatch])
def list_dispatches(
    skip: int = 0,
    limit: int = 100,
    incident_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    return crud.get_dispatches(db, incident_id=incident_id, skip=skip, limit=limit)


@router.post("", response_model=schemas.Dispatch, status_code=201)
def create_dispatch(dispatch: schemas.DispatchCreate, db: Session = Depends(get_db)):
    created = crud.create_dispatch(db, dispatch)
    if not created:
        raise HTTPException(status_code=400, detail="资源或事件不存在")
    return created


@router.put("/{dispatch_id}", response_model=schemas.Dispatch)
def update_dispatch(dispatch_id: int, dispatch_update: schemas.DispatchUpdate,
                    db: Session = Depends(get_db)):
    db_dispatch = crud.update_dispatch(db, dispatch_id, dispatch_update)
    if not db_dispatch:
        raise HTTPException(status_code=404, detail="调度记录不存在")
    return db_dispatch


@router.post("/route-plan", response_model=schemas.RoutePlan)
def plan_route(resource_id: int, incident_id: int, db: Session = Depends(get_db)):
    route = crud.plan_route(db, resource_id, incident_id)
    if not route:
        raise HTTPException(status_code=400, detail="无法规划路线")
    return route
