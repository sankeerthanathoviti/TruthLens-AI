from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app import models, schemas, auth

router = APIRouter(prefix="/admin", tags=["Admin Operations"])

@router.get("/users", response_model=list[schemas.UserResponse])
def get_users_list(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.RoleChecker(["Admin"]))
):
    return db.query(models.User).all()

@router.put("/users/{user_id}/role")
def update_user_role(
    user_id: int,
    new_role: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.RoleChecker(["Admin"]))
):
    if new_role not in ["Admin", "Analyst", "Viewer"]:
        raise HTTPException(status_code=400, detail="Invalid role type specified")
        
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.role = new_role
    db.commit()
    
    # Audit log
    audit = models.AuditLog(
        user_id=current_user.id,
        action=f"Changed role of user {user.email} to {new_role}",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    
    return {"message": f"Successfully updated user role to {new_role}."}

@router.get("/settings", response_model=list[schemas.SystemSettingSchema])
def get_settings(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    # Set default settings if table empty
    default_settings = {
        "alert_threshold": "70.0",
        "liveness_strictness": "high",
        "mismatch_tolerance": "0.75",
        "slack_webhook_placeholder": "https://hooks.slack.com/services/T00/B00/X00",
        "email_recipient_placeholder": "security-ops@truthlens.ai"
    }
    
    for key, val in default_settings.items():
        exists = db.query(models.SystemSetting).filter(models.SystemSetting.key == key).first()
        if not exists:
            db.add(models.SystemSetting(key=key, value=val))
    db.commit()
    
    return db.query(models.SystemSetting).all()

@router.put("/settings/{key}")
def update_setting(
    key: str,
    body: schemas.SystemSettingUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.RoleChecker(["Admin"]))
):
    setting = db.query(models.SystemSetting).filter(models.SystemSetting.key == key).first()
    if not setting:
        # Create it if it doesn't exist
        setting = models.SystemSetting(key=key, value=body.value)
        db.add(setting)
    else:
        setting.value = body.value
        
    db.commit()
    
    # Audit log
    audit = models.AuditLog(
        user_id=current_user.id,
        action=f"Updated setting key '{key}' to '{body.value}'",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    
    return {"message": f"Successfully updated setting {key}."}

@router.get("/logs", response_model=list[schemas.AuditLogResponse])
def get_audit_logs(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.RoleChecker(["Admin"]))
):
    logs = db.query(models.AuditLog).order_by(models.AuditLog.created_at.desc()).limit(100).all()
    
    # Bind email
    response_logs = []
    for log in logs:
        response_logs.append({
            "id": log.id,
            "user_id": log.user_id,
            "user_email": log.user.email if log.user else "Anonymous/Guest",
            "action": log.action,
            "ip_address": log.ip_address,
            "created_at": log.created_at
        })
    return response_logs
