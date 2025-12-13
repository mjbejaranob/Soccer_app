from sqlalchemy import Column, Integer, String, Boolean, Date, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .db import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False)
    club_id = Column(Integer, ForeignKey("clubs.id"), nullable=True)
    is_active = Column(Boolean, default=True)
    force_password_reset = Column(Boolean, default=False)

    club = relationship("Club", back_populates="users")
    parents_players = relationship("ParentsPlayers", back_populates="parent")

class Club(Base):
    __tablename__ = "clubs"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    logo_url = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    users = relationship("User", back_populates="club")

class Season(Base):
    __tablename__ = "seasons"
    id = Column(Integer, primary_key=True, index=True)
    club_id = Column(Integer, ForeignKey("clubs.id"), nullable=False)
    name = Column(String, nullable=False)
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    is_active = Column(Boolean, default=True)

class Team(Base):
    __tablename__ = "teams"
    id = Column(Integer, primary_key=True, index=True)
    club_id = Column(Integer, ForeignKey("clubs.id"), nullable=False)
    season_id = Column(Integer, ForeignKey("seasons.id"), nullable=False)
    name = Column(String, nullable=False)
    age_group = Column(String, nullable=True)
    coach_id = Column(Integer, ForeignKey("users.id"), nullable=True)

class Player(Base):
    __tablename__ = "players"
    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=False)
    dob = Column(Date, nullable=True)
    position = Column(String, nullable=True)
    club_id = Column(Integer, ForeignKey("clubs.id"), nullable=False)
    is_active = Column(Boolean, default=True)

class PlayerTeamHistory(Base):
    __tablename__ = "player_team_history"
    id = Column(Integer, primary_key=True)
    player_id = Column(Integer, ForeignKey("players.id"), nullable=False)
    team_id = Column(Integer, ForeignKey("teams.id"), nullable=False)
    season_id = Column(Integer, ForeignKey("seasons.id"), nullable=False)
    is_active = Column(Boolean, default=True)

class ParentsPlayers(Base):
    __tablename__ = "parents_players"
    id = Column(Integer, primary_key=True)
    parent_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    player_id = Column(Integer, ForeignKey("players.id"), nullable=False)
    parent = relationship("User", back_populates="parents_players")

class Assessment(Base):
    __tablename__ = "assessments"
    id = Column(Integer, primary_key=True)
    player_id = Column(Integer, ForeignKey("players.id"), nullable=False)
    coach_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    comments = Column(Text, nullable=True)

class AssessmentScores(Base):
    __tablename__ = "assessment_scores"
    assessment_id = Column(Integer, ForeignKey("assessments.id"), primary_key=True)
    ability = Column(Integer)
    attitude = Column(Integer)
    agility = Column(Integer)
    endurance = Column(Integer)
    winning_ball_back = Column(Integer)
    strength = Column(Integer)
    ball_control = Column(Integer)
    moving_ball = Column(Integer)
    spatial_awareness = Column(Integer)
    tactical_knowledge = Column(Integer)
    decision_making = Column(Integer)

class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    token = Column(String, unique=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    used = Column(Boolean, default=False)

class CSVImportJob(Base):
    __tablename__ = "csv_import_jobs"
    id = Column(Integer, primary_key=True)
    club_id = Column(Integer, ForeignKey("clubs.id"), nullable=True)
    uploaded_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(String, default="pending")
    result_file_url = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class GlobalConfig(Base):
    __tablename__ = "global_config"
    key = Column(String, primary_key=True)
    value = Column(String)