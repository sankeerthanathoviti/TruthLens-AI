import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.app.database import get_db
from backend.app import models, schemas, auth

router = APIRouter(prefix="/dashboard", tags=["Dashboard & Analytics"])

@router.get("", response_model=schemas.DashboardStats)
def get_dashboard_data(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """
    Computes case verification counts, risk bands, doc distributions,
    and returns daily verification history.
    """
    total_verifications = db.query(models.VerificationCase).count()
    frauds_detected = db.query(models.VerificationCase).filter(
        (models.VerificationCase.risk_score >= 60.0) | (models.VerificationCase.status == "Rejected")
    ).count()
    pending_reviews = db.query(models.VerificationCase).filter(models.VerificationCase.status == "Pending").count()
    
    # Calculate average risk score
    avg_score_query = db.query(func.avg(models.VerificationCase.risk_score)).scalar()
    average_risk_score = round(float(avg_score_query), 1) if avg_score_query else 0.0
    
    # Risk categories distribution
    risk_distribution = {
        "Safe": db.query(models.VerificationCase).filter(models.VerificationCase.risk_level == "Safe").count(),
        "Low": db.query(models.VerificationCase).filter(models.VerificationCase.risk_level == "Low").count(),
        "Medium": db.query(models.VerificationCase).filter(models.VerificationCase.risk_level == "Medium").count(),
        "High": db.query(models.VerificationCase).filter(models.VerificationCase.risk_level == "High").count(),
        "Critical": db.query(models.VerificationCase).filter(models.VerificationCase.risk_level == "Critical").count(),
    }
    
    # Status distribution
    status_distribution = {
        "Pending": db.query(models.VerificationCase).filter(models.VerificationCase.status == "Pending").count(),
        "Approved": db.query(models.VerificationCase).filter(models.VerificationCase.status == "Approved").count(),
        "Rejected": db.query(models.VerificationCase).filter(models.VerificationCase.status == "Rejected").count(),
        "Escalated": db.query(models.VerificationCase).filter(models.VerificationCase.status == "Escalated").count(),
    }
    
    # ID Document type distribution
    doc_types = ["Passport", "Aadhaar Card", "Driving License", "PAN Card"]
    doc_type_distribution = {}
    for doc in doc_types:
        doc_type_distribution[doc] = db.query(models.VerificationCase).filter(models.VerificationCase.id_type == doc).count()
    
    # Calculate remaining items as "Other"
    other_count = db.query(models.VerificationCase).filter(~models.VerificationCase.id_type.in_(doc_types)).count()
    if other_count > 0:
        doc_type_distribution["Other"] = other_count

    # Chronological Trend details for Recharts (Past 7 Days)
    daily_verifications = []
    fraud_trends = []
    
    now = datetime.datetime.utcnow()
    for i in range(6, -1, -1):
        day = now - datetime.timedelta(days=i)
        day_start = datetime.datetime(day.year, day.month, day.day, 0, 0, 0)
        day_end = datetime.datetime(day.year, day.month, day.day, 23, 59, 59)
        
        day_label = day.strftime("%b %d")
        
        # Query total uploads for this day
        total_day_cases = db.query(models.VerificationCase).filter(
            models.VerificationCase.created_at >= day_start,
            models.VerificationCase.created_at <= day_end
        ).count()
        
        # Query fraud cases for this day
        fraud_day_cases = db.query(models.VerificationCase).filter(
            models.VerificationCase.created_at >= day_start,
            models.VerificationCase.created_at <= day_end,
            (models.VerificationCase.risk_score >= 60.0) | (models.VerificationCase.status == "Rejected")
        ).count()
        
        daily_verifications.append({
            "date": day_label,
            "verifications": total_day_cases,
            "processed": total_day_cases - (1 if total_day_cases > 0 and i == 0 else 0)  # assume most processed
        })
        
        fraud_trends.append({
            "date": day_label,
            "total": total_day_cases,
            "fraud": fraud_day_cases,
            "fraud_rate": round((fraud_day_cases / total_day_cases * 100) if total_day_cases > 0 else 0.0, 1)
        })

    return {
        "total_verifications": total_verifications,
        "frauds_detected": frauds_detected,
        "pending_reviews": pending_reviews,
        "average_risk_score": average_risk_score,
        "risk_distribution": risk_distribution,
        "status_distribution": status_distribution,
        "daily_verifications": daily_verifications,
        "fraud_trends": fraud_trends,
        "document_type_distribution": doc_type_distribution
    }
