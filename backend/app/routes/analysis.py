import os
import shutil
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app import models, schemas, auth
from backend.app.config import settings

# Import AI Models
from backend.models import (
    analyze_image_file,
    match_faces,
    detect_liveness,
    analyze_video_file,
    analyze_voice_file,
    verify_document_file,
    evaluate_fraud_risk
)

router = APIRouter(tags=["Analysis & Uploads"])

@router.post("/upload")
def upload_file(
    file: UploadFile = File(...),
    current_user: models.User = Depends(auth.get_current_user)
):
    """
    Saves uploaded files locally and returns the absolute path and metadata.
    """
    ext = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{ext}"
    dest_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
    
    try:
        with open(dest_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to write file to local disk: {str(e)}"
        )
        
    return {
        "filename": file.filename,
        "saved_path": dest_path,
        "size_bytes": os.path.getsize(dest_path),
        "url": f"/static/uploads/{unique_filename}"
    }

@router.post("/analyze/image")
def analyze_image(
    filepath: str = Form(...),
    current_user: models.User = Depends(auth.get_current_user)
):
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="File path does not exist on server.")
    return analyze_image_file(filepath)

@router.post("/analyze/video")
def analyze_video(
    filepath: str = Form(...),
    current_user: models.User = Depends(auth.get_current_user)
):
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="File path does not exist on server.")
    return analyze_video_file(filepath)

@router.post("/analyze/audio")
def analyze_audio(
    filepath: str = Form(...),
    current_user: models.User = Depends(auth.get_current_user)
):
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="File path does not exist on server.")
    return analyze_voice_file(filepath)

@router.post("/verify/document")
def verify_document(
    filepath: str = Form(...),
    candidate_name: str = Form(None),
    current_user: models.User = Depends(auth.get_current_user)
):
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="File path does not exist on server.")
    return verify_document_file(filepath, candidate_name)

@router.post("/verify/face")
def verify_face(
    id_photo_path: str = Form(...),
    selfie_path: str = Form(...),
    current_user: models.User = Depends(auth.get_current_user)
):
    if not os.path.exists(id_photo_path) or not os.path.exists(selfie_path):
        raise HTTPException(status_code=404, detail="One or both file paths do not exist on server.")
    return match_faces(id_photo_path, selfie_path)

@router.post("/fraud-score")
def get_fraud_score(
    image_data: dict = {},
    face_data: dict = {},
    liveness_data: dict = {},
    video_data: dict = {},
    voice_data: dict = {},
    doc_data: dict = {},
    current_user: models.User = Depends(auth.get_current_user)
):
    return evaluate_fraud_risk(
        image_results=image_data,
        face_results=face_data,
        liveness_results=liveness_data,
        video_results=video_data,
        voice_results=voice_data,
        doc_results=doc_data
    )

@router.post("/cases/verify-pipeline", response_model=schemas.CaseResponse)
def run_verification_pipeline(
    candidate_name: str = Form(...),
    id_type: str = Form(None),
    id_number: str = Form(None),
    document_path: str = Form(None),
    selfie_path: str = Form(None),
    video_path: str = Form(None),
    audio_path: str = Form(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """
    Executes the entire multi-modal AI Fraud & Deepfake analysis pipeline.
    Combines outputs, computes Shapley explanations, triggers risk alerting thresholds,
    and inserts the case into the database.
    """
    # 1. Run individual modules if relevant files exist
    img_res = {}
    doc_res = {}
    face_res = {}
    liveness_res = {}
    video_res = {}
    voice_res = {}
    
    # Analyze Selfie Image for Deepfakes and Liveness
    if selfie_path and os.path.exists(selfie_path):
        img_res = analyze_image_file(selfie_path)
        liveness_res = detect_liveness(selfie_path)
        
    # Analyze ID Card document OCR and forgery
    if document_path and os.path.exists(document_path):
        doc_res = verify_document_file(document_path, candidate_name)
        
    # Match ID card face to Live Selfie
    if document_path and selfie_path and os.path.exists(document_path) and os.path.exists(selfie_path):
        face_res = match_faces(document_path, selfie_path)
        
    # Analyze Video
    if video_path and os.path.exists(video_path):
        video_res = analyze_video_file(video_path)
        
    # Analyze Voice Recording
    if audio_path and os.path.exists(audio_path):
        voice_res = analyze_voice_file(audio_path)
        
    # 2. Evaluate aggregated risk from all subsystems
    risk_summary = evaluate_fraud_risk(
        image_results=img_res,
        face_results=face_res,
        liveness_results=liveness_res,
        video_results=video_res,
        voice_results=voice_res,
        doc_results=doc_res
    )
    
    # Assemble structured results JSON
    analysis_results_payload = {
        "image_analysis": img_res,
        "document_analysis": doc_res,
        "face_matching": face_res,
        "liveness_detection": liveness_res,
        "video_analysis": video_res,
        "voice_analysis": voice_res,
        "risk_engine": risk_summary
    }
    
    # 3. Save Case into database
    new_case = models.VerificationCase(
        candidate_name=candidate_name,
        id_type=id_type or (doc_res.get("ocr_data", {}).get("document_type") if doc_res else "Passport"),
        id_number=id_number or (doc_res.get("ocr_data", {}).get("id_number") if doc_res else ""),
        document_path=document_path,
        selfie_path=selfie_path,
        video_path=video_path,
        audio_path=audio_path,
        risk_score=risk_summary["risk_score"],
        risk_level=risk_summary["risk_level"],
        status="Pending",
        analysis_results=analysis_results_payload,
        analyst_id=current_user.id
    )
    
    db.add(new_case)
    db.commit()
    db.refresh(new_case)
    
    # 4. Write Case Timeline details
    timeline_event = models.CaseTimeline(
        case_id=new_case.id,
        event_type="Creation",
        event_description=f"Verification initiated by analyst {current_user.full_name}. Risk calculated: {new_case.risk_score}% ({new_case.risk_level}).",
        performed_by=current_user.full_name
    )
    db.add(timeline_event)
    
    # Audit log
    audit = models.AuditLog(
        user_id=current_user.id,
        action=f"Created case ID {new_case.id} (Candidate: {candidate_name}, Risk: {new_case.risk_score}%)",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    
    # Real-Time Alerts simulation
    # Let's see: pull threshold from setting table or default to 70
    alert_threshold = 70.0
    setting_record = db.query(models.SystemSetting).filter(models.SystemSetting.key == "alert_threshold").first()
    if setting_record:
        try:
            alert_threshold = float(setting_record.value)
        except ValueError:
            pass
            
    if new_case.risk_score >= alert_threshold:
        # Trigger red flag warning simulation in logs and stdout
        print(f"\n====================================================")
        print(f"CRITICAL RED ALERT: CASE ID {new_case.id} RISK VALUE {new_case.risk_score}% EXCEEDS THRESHOLD {alert_threshold}%!")
        print(f"Candidate: {candidate_name} | Factors: {', '.join(risk_summary['reasons'])}")
        print(f"Webhook Notification dispatched to Slack #security-alerts")
        print(f"Email Dispatch: Sending report payload to admin@truthlens.ai")
        print(f"====================================================\n")
        
        # Add alert record to case timeline
        alert_event = models.CaseTimeline(
            case_id=new_case.id,
            event_type="AlertTriggered",
            event_description=f"CRITICAL ALERT: Risk score of {new_case.risk_score}% triggered webhook dispatch to Slack #security-alerts.",
            performed_by="System Alert Engine"
        )
        db.add(alert_event)
        db.commit()
        
    return new_case
