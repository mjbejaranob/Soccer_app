from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
import pandas as pd
import io, csv, secrets
from .. import models, db, auth
from ..utils.csv_validator import validate_players_parents
from ..schemas import CSVImportResponse
from ..auth import require_roles

router = APIRouter(prefix="/csv-import", tags=["csv-import"])

@router.post("/", response_model=CSVImportResponse, dependencies=[Depends(require_roles("admin","club_dt"))])
def import_players_parents(file: UploadFile = File(...), current_user: models.User = Depends(db.SessionLocal), db: Session = Depends(db.SessionLocal)):
    content = file.file.read()
    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"CSV read error: {e}")
    ok, msg = validate_players_parents(df)
    if not ok:
        raise HTTPException(status_code=400, detail=msg)
    credentials = []
    for _, row in df.iterrows():
        club_name = row["club_name"]
        team_name = row["team_name"]
        first_name = row["first_name"]
        last_name = row["last_name"]
        dob = row.get("dob", None)
        position = row.get("position", None)
        parent_email = row["parent_email"]
        parent_phone = row["parent_phone"]
        parent_username = row.get("parent_username", None) or parent_email.split("@")[0]
        # ensure club
        club = db.query(models.Club).filter(models.Club.name==club_name).first()
        if not club:
            club = models.Club(name=club_name)
            db.add(club)
            db.commit()
            db.refresh(club)
        # ensure player
        player = models.Player(first_name=first_name, last_name=last_name, dob=dob, position=position, club_id=club.id)
        db.add(player)
        db.commit()
        db.refresh(player)
        # ensure parent user
        parent = db.query(models.User).filter(models.User.email==parent_email).first()
        if not parent:
            gen_password = secrets.token_urlsafe(8)
            parent = models.User(email=parent_email, username=parent_username, password_hash=auth.get_password_hash(gen_password), role="parent", club_id=club.id)
            db.add(parent)
            db.commit()
            db.refresh(parent)
            credentials.append({"username": parent.username, "email": parent.email, "password": gen_password, "role": "parent", "club": club.name})
        # link parent-player
        link = db.query(models.ParentsPlayers).filter(models.ParentsPlayers.parent_user_id==parent.id, models.ParentsPlayers.player_id==player.id).first()
        if not link:
            link = models.ParentsPlayers(parent_user_id=parent.id, player_id=player.id)
            db.add(link)
            db.commit()
    # write credentials CSV
    cred_path = f"/backups/credentials_{secrets.token_hex(6)}.csv"
    with open(cred_path, "w", newline='') as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=["username","email","password","role","club"])
        writer.writeheader()
        for r in credentials:
            writer.writerow(r)
    job = models.CSVImportJob(club_id=current_user.club_id if current_user else None, uploaded_by=current_user.id if current_user else None, status="done", result_file_url=cred_path)
    db.add(job)
    db.commit()
    db.refresh(job)
    return {"job_id": job.id, "status": job.status, "result_file_url": job.result_file_url}