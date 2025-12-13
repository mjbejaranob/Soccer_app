from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas, db
from ..auth import require_roles

router = APIRouter(prefix="/clubs", tags=["clubs"])

@router.post("/", response_model=schemas.ClubCreate, dependencies=[Depends(require_roles("admin"))])
def create_club(payload: schemas.ClubCreate, db: Session = Depends(db.SessionLocal)):
    existing = db.query(models.Club).filter(models.Club.name==payload.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Club exists")
    club = models.Club(name=payload.name, logo_url=payload.logo_url, is_active=payload.is_active)
    db.add(club)
    db.commit()
    db.refresh(club)
    return payload

@router.get("/", dependencies=[Depends(require_roles("admin"))])
def list_clubs(db: Session = Depends(db.SessionLocal)):
    return db.query(models.Club).all()