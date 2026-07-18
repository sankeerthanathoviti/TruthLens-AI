import os
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app import models, schemas, auth
from backend.app.config import settings

# PDF Generation imports
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

router = APIRouter(prefix="/cases", tags=["Case Management & Reports"])

@router.get("", response_model=list[schemas.CaseResponse])
def get_cases(
    status_filter: str = None,
    risk_filter: str = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    query = db.query(models.VerificationCase)
    if status_filter:
        query = query.filter(models.VerificationCase.status == status_filter)
    if risk_filter:
        query = query.filter(models.VerificationCase.risk_level == risk_filter)
    return query.order_by(models.VerificationCase.created_at.desc()).all()

@router.get("/{case_id}", response_model=schemas.CaseResponse)
def get_case(
    case_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    case = db.query(models.VerificationCase).filter(models.VerificationCase.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    
    # Format and attach comments
    response_comments = []
    for comment in case.comments:
        response_comments.append({
            "id": comment.id,
            "case_id": comment.case_id,
            "user_id": comment.user_id,
            "user_name": comment.user.full_name if comment.user else "System",
            "comment_text": comment.comment_text,
            "created_at": comment.created_at
        })
    
    case.comments_list = response_comments
    return case

@router.post("/{case_id}/action")
def update_case_status(
    case_id: int,
    action: schemas.CaseAction,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.RoleChecker(["Admin", "Analyst"]))
):
    case = db.query(models.VerificationCase).filter(models.VerificationCase.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    old_status = case.status
    case.status = action.status
    case.updated_at = datetime_now = models.datetime.datetime.utcnow()
    
    # Log timeline event
    desc = f"Status modified from {old_status} to {action.status} by {current_user.full_name}."
    if action.comment:
        desc += f" Reason: {action.comment}"
        
    timeline_event = models.CaseTimeline(
        case_id=case.id,
        event_type="StatusChange",
        event_description=desc,
        performed_by=current_user.full_name
    )
    db.add(timeline_event)
    
    # If a comment was supplied, insert it as well
    if action.comment:
        new_comment = models.CaseComment(
            case_id=case.id,
            user_id=current_user.id,
            comment_text=action.comment,
            created_at=datetime_now
        )
        db.add(new_comment)
        
    # Audit logging
    audit = models.AuditLog(
        user_id=current_user.id,
        action=f"Changed case ID {case.id} status to {action.status}",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    
    db.commit()
    db.refresh(case)
    return {"message": "Case updated successfully", "new_status": case.status}

@router.post("/{case_id}/comments", response_model=schemas.CommentResponse)
def add_comment(
    case_id: int,
    comment_in: schemas.CommentCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    case = db.query(models.VerificationCase).filter(models.VerificationCase.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    new_comment = models.CaseComment(
        case_id=case.id,
        user_id=current_user.id,
        comment_text=comment_in.comment_text
    )
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)
    
    # Timeline event
    timeline_event = models.CaseTimeline(
        case_id=case.id,
        event_type="Comment",
        event_description=f"Comment added by {current_user.full_name}: \"{comment_in.comment_text[:60]}...\"",
        performed_by=current_user.full_name
    )
    db.add(timeline_event)
    db.commit()
    
    return {
        "id": new_comment.id,
        "case_id": new_comment.case_id,
        "user_id": new_comment.user_id,
        "user_name": current_user.full_name,
        "comment_text": new_comment.comment_text,
        "created_at": new_comment.created_at
    }

# --- PDF Generator Helper ---
def compile_case_pdf(case: models.VerificationCase) -> str:
    """
    Renders and compiles case details into a professional styling PDF.
    Returns path of generated file.
    """
    filename = f"report_case_{case.id}.pdf"
    pdf_path = os.path.join(settings.REPORT_DIR, filename)
    
    doc = SimpleDocTemplate(
        pdf_path,
        pagesize=letter,
        rightMargin=40, leftMargin=40,
        topMargin=40, bottomMargin=40
    )
    
    styles = getSampleStyleSheet()
    
    # Custom Palette Styling
    primary_color = colors.HexColor("#0F172A")  # Slate 900
    risk_colors = {
        "Safe": colors.HexColor("#10B981"),
        "Low": colors.HexColor("#3B82F6"),
        "Medium": colors.HexColor("#F59E0B"),
        "High": colors.HexColor("#EF4444"),
        "Critical": colors.HexColor("#7F1D1D")
    }
    risk_color = risk_colors.get(case.risk_level, colors.HexColor("#64748B"))
    
    title_style = ParagraphStyle(
        "PDFTitle",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=24,
        leading=28,
        textColor=primary_color,
        spaceAfter=6
    )
    
    h2_style = ParagraphStyle(
        "PDFH2",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=14,
        leading=18,
        textColor=primary_color,
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )
    
    body_style = ParagraphStyle(
        "PDFBody",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#334155")
    )
    
    bold_body = ParagraphStyle(
        "PDFBodyBold",
        parent=body_style,
        fontName="Helvetica-Bold"
    )
    
    risk_style = ParagraphStyle(
        "PDFRisk",
        parent=bold_body,
        fontSize=14,
        leading=16,
        textColor=risk_color
    )

    story = []
    
    # Header Title
    story.append(Paragraph("TRUTHLENS AI - FRAUD REPORT", title_style))
    story.append(Paragraph(f"Generated on: {models.datetime.datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC')}", body_style))
    story.append(Spacer(1, 15))
    
    # Candidate Summary Block
    summary_data = [
        [Paragraph("Candidate Name:", bold_body), Paragraph(case.candidate_name, body_style),
         Paragraph("Case Status:", bold_body), Paragraph(case.status, bold_body)],
        [Paragraph("Document Type:", bold_body), Paragraph(case.id_type or "N/A", body_style),
         Paragraph("Risk Level:", bold_body), Paragraph(f"{case.risk_level} ({case.risk_score}%)", risk_style)],
        [Paragraph("ID Number:", bold_body), Paragraph(case.id_number or "N/A", body_style),
         Paragraph("Case ID Reference:", bold_body), Paragraph(str(case.id), body_style)]
    ]
    
    summary_table = Table(summary_data, colWidths=[120, 150, 110, 150])
    summary_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#F8FAFC")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E2E8F0")),
        ('PADDING', (0,0), (-1,-1), 8),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(summary_table)
    story.append(Spacer(1, 15))
    
    # Analysis Explanations
    story.append(Paragraph("Risk Engine Explanations", h2_style))
    res = case.analysis_results or {}
    risk_details = res.get("risk_engine", {})
    reasons = risk_details.get("reasons", ["All analysis parameters match authentic indicators."])
    
    for r in reasons:
        story.append(Paragraph(f"• {r}", body_style))
    story.append(Spacer(1, 15))
    
    # Detailed Modules Analysis
    story.append(Paragraph("Multi-Modal Analysis Subsystems", h2_style))
    
    # Module details
    # Image
    img_ana = res.get("image_analysis", {})
    img_gan = img_ana.get("gan_artifact_probability", 0.0)
    img_ai = img_ana.get("ai_generated_probability", 0.0)
    
    # Face Match
    face_ana = res.get("face_matching", {})
    match_pct = face_ana.get("match_percentage", 100.0)
    
    # Liveness
    live_ana = res.get("liveness_detection", {})
    liveness = live_ana.get("liveness_status", "N/A")
    liveness_conf = live_ana.get("confidence_score", 1.0)
    
    # Video
    vid_ana = res.get("video_analysis", {})
    vid_fake = vid_ana.get("deepfake_probability", 0.0)
    
    # Voice
    voice_ana = res.get("voice_analysis", {})
    voice_fake = voice_ana.get("deepfake_probability", 0.0)
    
    # Document
    doc_ana = res.get("document_analysis", {})
    doc_tamper = doc_ana.get("tampering_probability", 0.0)
    
    module_data = [
        [Paragraph("Subsystem Module", bold_body), Paragraph("Analyzed Target", bold_body), Paragraph("Result / Confidence", bold_body), Paragraph("Status", bold_body)],
        
        [Paragraph("Image Deepfake Detection", body_style), Paragraph("Selfie Face Pixels", body_style), 
         Paragraph(f"GAN Prob: {int(img_gan*100)}% / AI Generated: {int(img_ai*100)}%", body_style), 
         Paragraph("SUSPICIOUS" if img_gan > 0.4 else "CLEAN", bold_body if img_gan > 0.4 else body_style)],
         
        [Paragraph("Facial Verification", body_style), Paragraph("ID Photo vs Live Selfie", body_style), 
         Paragraph(f"Match: {match_pct}%", body_style), 
         Paragraph("VERIFIED" if match_pct >= 75 else "MISMATCH", bold_body if match_pct < 75 else body_style)],
         
        [Paragraph("Liveness (Anti-Spoof)", body_style), Paragraph("Visual Texture & Blink", body_style), 
         Paragraph(f"{liveness} ({int(liveness_conf*100)}% conf)", body_style), 
         Paragraph("LIVE" if liveness == "Live" else "SPOOF", bold_body if liveness != "Live" else body_style)],
         
        [Paragraph("Video Temporal Auditor", body_style), Paragraph("Replay & Lip Sync", body_style), 
         Paragraph(f"Manipulate Prob: {int(vid_fake*100)}%", body_style), 
         Paragraph("COMPROMISED" if vid_fake > 0.4 else "CLEAN", bold_body if vid_fake > 0.4 else body_style)],
         
        [Paragraph("Vocal Clone Detector", body_style), Paragraph("Audio Waveform Speech", body_style), 
         Paragraph(f"Clone Prob: {int(voice_fake*100)}%", body_style), 
         Paragraph("CLONED" if voice_fake > 0.4 else "CLEAN", bold_body if voice_fake > 0.4 else body_style)],
         
        [Paragraph("ID Tamper Engine", body_style), Paragraph("Document Font & QR", body_style), 
         Paragraph(f"Tamper Prob: {int(doc_tamper*100)}%", body_style), 
         Paragraph("ALTERED" if doc_tamper > 0.35 else "CLEAN", bold_body if doc_tamper > 0.35 else body_style)]
    ]
    
    module_table = Table(module_data, colWidths=[150, 130, 150, 100])
    module_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#F1F5F9")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E2E8F0")),
        ('PADDING', (0,0), (-1,-1), 6),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(module_table)
    story.append(Spacer(1, 15))
    
    # SHAP Explanations
    story.append(Paragraph("Explainable AI (SHAP) Contributions", h2_style))
    story.append(Paragraph("This chart models the contribution offsets shifting the base risk threshold (20.0) up to the final candidate risk rating:", body_style))
    story.append(Spacer(1, 5))
    
    shap_data = [
        [Paragraph("Risk Feature", bold_body), Paragraph("SHAP Contribution Value (Adds to Risk)", bold_body)]
    ]
    shap_vals = risk_details.get("shap_analysis", {}).get("shap_values", {})
    for f_name, f_val in shap_vals.items():
        sign = "+" if f_val >= 0 else ""
        color_hex = "#EF4444" if f_val >= 0 else "#10B981"
        shap_data.append([
            Paragraph(f_name, body_style),
            Paragraph(f"<font color='{color_hex}'><b>{sign}{f_val}</b></font>", body_style)
        ])
        
    shap_table = Table(shap_data, colWidths=[200, 330])
    shap_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#F8FAFC")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E2E8F0")),
        ('PADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(shap_table)
    story.append(Spacer(1, 15))
    
    # Recommendations
    story.append(Paragraph("Compliance & Verification Recommendations", h2_style))
    if case.risk_level in ["High", "Critical"]:
        story.append(Paragraph("<b>WARNING: High Fraud Indication</b>", bold_body))
        story.append(Paragraph("1. Reject candidate onboarding request or freeze pending manual secondary review.", body_style))
        story.append(Paragraph("2. Dispatch a challenge notification to the candidate demanding paper notarized KYC documents.", body_style))
        story.append(Paragraph("3. Investigate the timeline anomalies in video frame swaps and voice MFCC anomalies.", body_style))
    elif case.risk_level == "Medium":
        story.append(Paragraph("<b>NOTICE: Medium Alert Level</b>", bold_body))
        story.append(Paragraph("1. Route case to a Senior KYC Analyst for verification.", body_style))
        story.append(Paragraph("2. Request a live interactive webcam session to test liveness triggers (smiling, eye movements).", body_style))
    else:
        story.append(Paragraph("<b>SUCCESS: Verification Approved</b>", bold_body))
        story.append(Paragraph("1. Safe for database insertion. User identity validated cleanly.", body_style))
        story.append(Paragraph("2. Proceed to core onboarding flow.", body_style))
        
    doc.build(story)
    return pdf_path

@router.get("/{case_id}/report")
def download_pdf_report(
    case_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    case = db.query(models.VerificationCase).filter(models.VerificationCase.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    # Compile report and trigger file response
    try:
        pdf_file = compile_case_pdf(case)
        return FileResponse(
            pdf_file,
            media_type="application/pdf",
            filename=f"TruthLens_Report_{case.candidate_name.replace(' ', '_')}_{case.id}.pdf"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error compiling PDF document report: {str(e)}"
        )
