from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import models, schemas, auth, db
from datetime import timedelta

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/token", response_model=schemas.Token)
def login_for_access_token(form_data: schemas.LoginRequest, db: Session = Depends(db.SessionLocal)):
    user = db.query(models.User).filter(
        (models.User.username == form_data.username_or_email) |
        (models.User.email == form_data.username_or_email)
    ).first()
    if not user or not auth.verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect credentials")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account deactivated")
    token = auth.create_access_token({"sub": str(user.id), "role": user.role, "club_id": user.club_id})
    return {"access_token": token, "token_type": "bearer", "force_password_reset": user.force_password_reset}

@router.post("/change-password")
def change_password(req: schemas.ChangePasswordRequest, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(db.SessionLocal)):
    if current_user.force_password_reset:
        # allow change without old password
        pass
    else:
        if not req.old_password or not auth.verify_password(req.old_password, current_user.password_hash):
            raise HTTPException(status_code=400, detail="Old password incorrect")
    current_user.password_hash = auth.get_password_hash(req.new_password)
    current_user.force_password_reset = False
    db.add(current_user)
    db.commit()
    return {"status": "ok"}