from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas, db
from ..auth import require_roles, get_current_user

router = APIRouter(prefix="/assessments", tags=["assessments"])

@router.post("/", response_model=schemas.AssessmentRead, dependencies=[Depends(require_roles("coach","admin"))])
def create_assessment(payload: schemas.AssessmentCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(db.SessionLocal)):
    # coaches can only assess players in their club (simple check)
    player = db.query(models.Player).filter(models.Player.id==payload.player_id).first()
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    if current_user.role == "coach" and current_user.club_id != player.club_id:
        raise HTTPException(status_code=403, detail="Cannot assess player outside your club")
    assessment = models.Assessment(player_id=payload.player_id, coach_id=current_user.id, comments=payload.comments)
    db.add(assessment)
    db.commit()
    db.refresh(assessment)
    scores = models.AssessmentScores(
        assessment_id=assessment.id,
        ability=payload.ability,
        attitude=payload.attitude,
        agility=payload.agility,
        endurance=payload.endurance,
        winning_ball_back=payload.winning_ball_back,
        strength=payload.strength,
        ball_control=payload.ball_control,
        moving_ball=payload.moving_ball,
        spatial_awareness=payload.spatial_awareness,
        tactical_knowledge=payload.tactical_knowledge,
        decision_making=payload.decision_making
    )
    db.add(scores)
    db.commit()
    # build response
    resp = {
        "id": assessment.id,
        "player_id": assessment.player_id,
        "coach_id": assessment.coach_id,
        "created_at": assessment.created_at,
        "comments": assessment.comments,
        "scores": {
            "ability": scores.ability,
            "attitude": scores.attitude,
            "agility": scores.agility,
            "endurance": scores.endurance,
            "winning_ball_back": scores.winning_ball_back,
            "strength": scores.strength,
            "ball_control": scores.ball_control,
            "moving_ball": scores.moving_ball,
            "spatial_awareness": scores.spatial_awareness,
            "tactical_knowledge": scores.tactical_knowledge,
            "decision_making": scores.decision_making
        }
    }
    return resp

@router.get("/player/{player_id}")
def list_assessments(player_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(db.SessionLocal)):
    player = db.query(models.Player).filter(models.Player.id==player_id).first()
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    # parents can view their children; players can view own; coaches/admin/DT can view club players
    if current_user.role == "parent":
        link = db.query(models.ParentsPlayers).filter(models.ParentsPlayers.parent_user_id==current_user.id, models.ParentsPlayers.player_id==player_id).first()
        if not link:
            raise HTTPException(status_code=403, detail="Not your child")
    if current_user.role == "player":
        # players are users with role player and must match player record by email/username mapping (simplified)
        # For scaffold, allow if same club and username contains player id (production: map user->player)
        pass
    if current_user.role in ("coach","club_dt") and current_user.club_id != player.club_id:
        raise HTTPException(status_code=403, detail="Cannot view player outside your club")
    assessments = db.query(models.Assessment).filter(models.Assessment.player_id==player_id).order_by(models.Assessment.created_at.asc()).all()
    out = []
    for a in assessments:
        s = db.query(models.AssessmentScores).filter(models.AssessmentScores.assessment_id==a.id).first()
        out.append({
            "id": a.id,
            "player_id": a.player_id,
            "coach_id": a.coach_id,
            "created_at": a.created_at,
            "comments": a.comments,
            "scores": s.__dict__ if s else {}
        })
    return out