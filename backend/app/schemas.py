from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import date, datetime

class Token(BaseModel):
    access_token: str
    token_type: str
    force_password_reset: bool = False

class LoginRequest(BaseModel):
    username_or_email: str
    password: str

class ChangePasswordRequest(BaseModel):
    old_password: Optional[str]
    new_password: str

class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str
    role: str
    club_id: Optional[int] = None

class UserRead(BaseModel):
    id: int
    email: EmailStr
    username: str
    role: str
    club_id: Optional[int]
    is_active: bool

    class Config:
        orm_mode = True

class ClubCreate(BaseModel):
    name: str
    logo_url: Optional[str] = None
    is_active: Optional[bool] = True

class AssessmentCreate(BaseModel):
    player_id: int
    comments: Optional[str] = None
    ability: int = Field(..., ge=1, le=5)
    attitude: int = Field(..., ge=1, le=5)
    agility: int = Field(..., ge=1, le=5)
    endurance: int = Field(..., ge=1, le=5)
    winning_ball_back: int = Field(..., ge=1, le=5)
    strength: int = Field(..., ge=1, le=5)
    ball_control: int = Field(..., ge=1, le=5)
    moving_ball: int = Field(..., ge=1, le=5)
    spatial_awareness: int = Field(..., ge=1, le=5)
    tactical_knowledge: int = Field(..., ge=1, le=5)
    decision_making: int = Field(..., ge=1, le=5)

class AssessmentRead(BaseModel):
    id: int
    player_id: int
    coach_id: int
    created_at: datetime
    comments: Optional[str]
    scores: dict

    class Config:
        orm_mode = True

class CSVImportResponse(BaseModel):
    job_id: int
    status: str
    result_file_url: Optional[str] = None