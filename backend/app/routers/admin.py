from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import models, db
from ..auth import require_roles
from typing import Dict

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/config", dependencies=[Depends(require_roles("admin"))])
def get_config(db: Session = Depends(db.SessionLocal)):
    rows = db.query(models.GlobalConfig).all()
    return {r.key: r.value for r in rows}

@router.post("/config", dependencies=[Depends(require_roles("admin"))])
def set_config(payload: Dict[str,str], db: Session = Depends(db.SessionLocal)):
    for k,v in payload.items():
        row = db.query(models.GlobalConfig).filter(models.GlobalConfig.key==k).first()
        if row:
            row.value = str(v)
        else:
            row = models.GlobalConfig(key=k, value=str(v))
            db.add(row)
    db.commit()
    return {"status":"ok"}