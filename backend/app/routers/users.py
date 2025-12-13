from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas, auth, db
from ..auth import require_roles

router = APIRouter(prefix="/users", tags=["users"])

@router.post("/", response_model=schemas.UserRead, dependencies=[Depends(require_roles("admin"))])
def create_user(payload: schemas.UserCreate, db: Session = Depends(db.SessionLocal)):
    existing = db.query(models.User).filter((models.User.email==payload.email)|(models.User.username==payload.username)).first()
    if existing:
        raise HTTPException(status_code=400, detail="User exists")
    user = models.User(
        email=payload.email,
        username=payload.username,
        password_hash=auth.get_password_hash(payload.password),
        role=payload.role,
        club_id=payload.club_id
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@router.get("/me", response_model=schemas.UserRead)
def read_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

@router.patch("/{user_id}", dependencies=[Depends(require_roles("admin","club_dt","coach"))])
def update_user(user_id: int, payload: dict, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(db.SessionLocal)):
    user = db.query(models.User).filter(models.User.id==user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    # club_dt can only manage users in their club
    if current_user.role == "club_dt" and user.club_id != current_user.club_id:
        raise HTTPException(status_code=403, detail="Cannot manage users outside your club")
    # apply updates (safe subset)
    for k in ["is_active","force_password_reset","role","club_id"]:
        if k in payload:
            setattr(user, k, payload[k])
    db.add(user)
    db.commit()
    return {"status":"ok"}