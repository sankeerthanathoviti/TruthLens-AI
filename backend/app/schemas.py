from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# --- Token Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    email: str
    name: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

# --- User Schemas ---
class UserBase(BaseModel):
    email: EmailStr
    full_name: str

class UserCreate(UserBase):
    password: str
    role: Optional[str] = "Analyst"

class UserResponse(UserBase):
    id: int
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# --- Forgot Password Schemas ---
class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    new_password: str

# --- Case Comment Schemas ---
class CommentBase(BaseModel):
    comment_text: str

class CommentCreate(CommentBase):
    pass

class CommentResponse(CommentBase):
    id: int
    case_id: int
    user_id: int
    user_name: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- Case Timeline Schemas ---
class TimelineResponse(BaseModel):
    id: int
    case_id: int
    event_type: str
    event_description: str
    performed_by: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- Verification Case Schemas ---
class CaseCreate(BaseModel):
    candidate_name: str
    id_type: Optional[str] = None
    id_number: Optional[str] = None
    document_path: Optional[str] = None
    selfie_path: Optional[str] = None
    video_path: Optional[str] = None
    audio_path: Optional[str] = None

class CaseAction(BaseModel):
    status: str  # Approved, Rejected, Escalated
    comment: Optional[str] = None

class CaseResponse(BaseModel):
    id: int
    candidate_name: str
    id_type: Optional[str] = None
    id_number: Optional[str] = None
    document_path: Optional[str] = None
    selfie_path: Optional[str] = None
    video_path: Optional[str] = None
    audio_path: Optional[str] = None
    risk_score: float
    risk_level: str
    status: str
    created_at: datetime
    updated_at: datetime
    analyst_id: Optional[int] = None
    analysis_results: Optional[Dict[str, Any]] = None
    comments: List[CommentResponse] = []
    timeline: List[TimelineResponse] = []

    class Config:
        from_attributes = True

# --- Dashboard Schemas ---
class DashboardStats(BaseModel):
    total_verifications: int
    frauds_detected: int
    pending_reviews: int
    average_risk_score: float
    risk_distribution: Dict[str, int]
    status_distribution: Dict[str, int]
    daily_verifications: List[Dict[str, Any]]
    fraud_trends: List[Dict[str, Any]]
    document_type_distribution: Dict[str, int]

# --- Admin Schemas ---
class SystemSettingSchema(BaseModel):
    key: str
    value: str

class SystemSettingUpdate(BaseModel):
    value: str

class AuditLogResponse(BaseModel):
    id: int
    user_id: Optional[int]
    user_email: Optional[str]
    action: str
    ip_address: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
