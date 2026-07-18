import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Float, JSON
from sqlalchemy.orm import relationship
from backend.app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, default="Analyst")  # Admin, Analyst, Viewer
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    cases = relationship("VerificationCase", back_populates="analyst")
    comments = relationship("CaseComment", back_populates="user")
    logs = relationship("AuditLog", back_populates="user")

class VerificationCase(Base):
    __tablename__ = "verification_cases"

    id = Column(Integer, primary_key=True, index=True)
    candidate_name = Column(String, nullable=False)
    id_type = Column(String, nullable=True)  # Passport, Aadhaar, Driving License, PAN Card
    id_number = Column(String, nullable=True)
    document_path = Column(String, nullable=True)
    selfie_path = Column(String, nullable=True)
    video_path = Column(String, nullable=True)
    audio_path = Column(String, nullable=True)
    risk_score = Column(Float, default=0.0)
    risk_level = Column(String, default="Safe")  # Safe, Low, Medium, High, Critical
    status = Column(String, default="Pending")  # Pending, Approved, Rejected, Escalated
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    analyst_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    analysis_results = Column(JSON, nullable=True)  # Store combined module reports

    analyst = relationship("User", back_populates="cases")
    comments = relationship("CaseComment", back_populates="case", cascade="all, delete-orphan")
    timeline = relationship("CaseTimeline", back_populates="case", cascade="all, delete-orphan")

class CaseComment(Base):
    __tablename__ = "case_comments"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("verification_cases.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    comment_text = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    case = relationship("VerificationCase", back_populates="comments")
    user = relationship("User", back_populates="comments")

class CaseTimeline(Base):
    __tablename__ = "case_timeline"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("verification_cases.id"), nullable=False)
    event_type = Column(String, nullable=False)  # StatusChange, Comment, Creation, Assignment
    event_description = Column(Text, nullable=False)
    performed_by = Column(String, nullable=False)  # User Name or System
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    case = relationship("VerificationCase", back_populates="timeline")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String, nullable=False)  # Login, Upload, Analyze, Export, SettingsUpdate
    ip_address = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="logs")

class SystemSetting(Base):
    __tablename__ = "system_settings"

    key = Column(String, primary_key=True, index=True)
    value = Column(String, nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
