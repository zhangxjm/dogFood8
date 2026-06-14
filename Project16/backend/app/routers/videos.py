from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from .. import schemas, crud

router = APIRouter(prefix="/api/videos", tags=["现场视频"])


@router.get("", response_model=List[schemas.Video])
def list_videos(incident_id: Optional[int] = None, is_active: Optional[bool] = None,
                db: Session = Depends(get_db)):
    return crud.get_videos(db, incident_id=incident_id, is_active=is_active)


@router.post("", response_model=schemas.Video, status_code=201)
def create_video(video: schemas.VideoCreate, db: Session = Depends(get_db)):
    return crud.create_video(db, video)
