from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from .. import schemas, crud

router = APIRouter(prefix="/api/resources", tags=["应急资源"])


@router.get("", response_model=List[schemas.Resource])
def list_resources(
    skip: int = 0,
    limit: int = 100,
    type: Optional[str] = None,
    status: Optional[str] = None,
    department_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    return crud.get_resources(db, skip=skip, limit=limit, type_filter=type,
                              status_filter=status, department_id=department_id)


@router.get("/{resource_id}", response_model=schemas.Resource)
def get_resource(resource_id: int, db: Session = Depends(get_db)):
    resource = crud.get_resource(db, resource_id)
    if not resource:
        raise HTTPException(status_code=404, detail="资源不存在")
    return resource


@router.post("", response_model=schemas.Resource, status_code=201)
def create_resource(resource: schemas.ResourceCreate, db: Session = Depends(get_db)):
    return crud.create_resource(db, resource)


@router.put("/{resource_id}", response_model=schemas.Resource)
def update_resource(resource_id: int, resource_update: schemas.ResourceUpdate,
                    db: Session = Depends(get_db)):
    updated = crud.update_resource(db, resource_id, resource_update)
    if not updated:
        raise HTTPException(status_code=404, detail="资源不存在")
    return updated
