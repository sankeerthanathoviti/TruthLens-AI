import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from backend.app.config import settings
from backend.app.database import engine, Base, SessionLocal
from backend.app.routes import auth, analysis, dashboard, cases, admin
from backend.app import models, auth as auth_helper

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="TruthLens AI - Deepfake & Identity Fraud Detection Platform Backend API",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure folders exist
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.REPORT_DIR, exist_ok=True)

# Mount upload directory as static files for browser preview
app.mount("/static/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")
app.mount("/static/reports", StaticFiles(directory=settings.REPORT_DIR), name="reports")

# Include Routers
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(analysis.router, prefix=settings.API_V1_STR)
app.include_router(dashboard.router, prefix=settings.API_V1_STR)
app.include_router(cases.router, prefix=settings.API_V1_STR)
app.include_router(admin.router, prefix=settings.API_V1_STR)

# --- Expose the GET /report/{id} endpoint exactly as specified ---
@app.get("/report/{case_id}")
def direct_report_download(case_id: int):
    """
    Direct alias endpoint to download reports.
    """
    db = SessionLocal()
    try:
        case = db.query(models.VerificationCase).filter(models.VerificationCase.id == case_id).first()
        if not case:
            from fastapi import HTTPException
            raise HTTPException(status_code=404, detail="Case not found")
        pdf_file = cases.compile_case_pdf(case)
        return FileResponse(
            pdf_file,
            media_type="application/pdf",
            filename=f"TruthLens_Report_{case.candidate_name.replace(' ', '_')}_{case.id}.pdf"
        )
    finally:
        db.close()

from fastapi.responses import FileResponse

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "TruthLens AI API Gateway",
        "docs": "/docs"
    }

# --- Database Seeder ---
def seed_database():
    db = SessionLocal()
    try:
        # Check if users already exist
        if db.query(models.User).count() > 0:
            return
            
        print("Seeding database with demo data...")
        
        # 1. Create Users
        admin_user = models.User(
            email="admin@truthlens.ai",
            password_hash=auth_helper.get_password_hash("password123"),
            full_name="Administrator",
            role="Admin"
        )
        analyst_user = models.User(
            email="analyst@truthlens.ai",
            password_hash=auth_helper.get_password_hash("password123"),
            full_name="Alex Mercer",
            role="Analyst"
        )
        viewer_user = models.User(
            email="viewer@truthlens.ai",
            password_hash=auth_helper.get_password_hash("password123"),
            full_name="Sarah Miller",
            role="Viewer"
        )
        db.add_all([admin_user, analyst_user, viewer_user])
        db.commit()
        
        # Refresh to get IDs
        db.refresh(admin_user)
        db.refresh(analyst_user)
        
        # 2. Seed Settings
        db.add(models.SystemSetting(key="alert_threshold", value="70.0"))
        db.add(models.SystemSetting(key="liveness_strictness", value="high"))
        db.add(models.SystemSetting(key="mismatch_tolerance", value="0.75"))
        db.commit()
        
        # 3. Create Case 1: Clean Passport
        case1_results = {
            "image_analysis": {
                "blur_score": 0.94,
                "brightness_score": 0.72,
                "compression_score": 0.12,
                "gan_artifact_probability": 0.04,
                "ai_generated_probability": 0.02,
                "metadata": {"exif": {"Model": "iPhone 15"}, "tampered_indicators": False},
                "faces": [{"box": [0.2, 0.3, 0.7, 0.7]}],
                "ela_heatmap": [{"x": 0.5, "y": 0.5, "intensity": 0.15}]
            },
            "document_analysis": {
                "ocr_data": {
                    "full_name": "Rahul Dravid",
                    "date_of_birth": "11-01-1973",
                    "id_number": "J8291038",
                    "expiry_date": "10-01-2034",
                    "document_type": "Passport"
                },
                "tampering_checks": {
                    "font_inconsistencies": False,
                    "qr_code_validation": "Valid & Matches Text",
                    "copy_reprint_artifact": False,
                    "forgery_indicators": False
                },
                "tampering_probability": 0.04
            },
            "face_matching": {
                "cosine_similarity": 0.92,
                "face_distance": 0.08,
                "match_percentage": 92.0,
                "mismatch_alerts": [],
                "verification_status": "PASSED"
            },
            "liveness_detection": {
                "liveness_status": "Live",
                "confidence_score": 0.98,
                "metrics": {"blink_count": 3, "moire_pattern_detected": False, "skin_texture_score": 0.95}
            },
            "video_analysis": {
                "deepfake_probability": 0.05,
                "face_swap_detected": False,
                "lip_sync_inconsistent": False,
                "timeline": [{"timestamp_sec": i, "deepfake_probability": 0.04} for i in range(10)],
                "suspicious_segments": []
            },
            "voice_analysis": {
                "deepfake_probability": 0.04,
                "voice_cloning_detected": False,
                "speech_to_text": "I authorize this background verification check and submit my identity.",
                "emotion_detected": "Calm",
                "mfcc_coefficients": [[random_amplitude() for _ in range(20)] for _ in range(13)]
            },
            "risk_engine": {
                "risk_score": 7.5,
                "risk_level": "Safe",
                "reasons": ["All media streams match authentic organic indicators."],
                "shap_analysis": {
                    "base_value": 20.0,
                    "shap_values": {
                        "Image GAN Artifacts": -2.5,
                        "Face Geometry Mismatch": -3.2,
                        "Liveness Spoof Signal": -4.5,
                        "Video Temporal Artifacts": -1.2,
                        "Synthetic Audio/Cloning": -1.1,
                        "Document OCR Tampering": -0.0
                    }
                }
            }
        }
        
        case1 = models.VerificationCase(
            candidate_name="Rahul Dravid",
            id_type="Passport",
            id_number="J8291038",
            risk_score=7.5,
            risk_level="Safe",
            status="Approved",
            analysis_results=case1_results,
            analyst_id=analyst_user.id,
            created_at=datetime_days_ago(5)
        )
        db.add(case1)
        db.commit()
        db.refresh(case1)
        
        # Case 1 Timeline
        db.add(models.CaseTimeline(
            case_id=case1.id, event_type="Creation",
            event_description="Case created automatically.", performed_by="System"
        ))
        db.add(models.CaseTimeline(
            case_id=case1.id, event_type="StatusChange",
            event_description="Approved. Checked face embeddings and watermarks - clear pass.", performed_by="Alex Mercer"
        ))
        db.commit()

        # 4. Create Case 2: Deepfake Aadhaar (Critical Alert)
        case2_results = {
            "image_analysis": {
                "blur_score": 0.91,
                "brightness_score": 0.68,
                "compression_score": 0.72,
                "gan_artifact_probability": 0.91,
                "ai_generated_probability": 0.95,
                "metadata": {"exif": {"Software": "Adobe Photoshop 2026"}, "tampered_indicators": True},
                "faces": [{"box": [0.22, 0.35, 0.68, 0.65]}],
                "ela_heatmap": [{"x": 0.42, "y": 0.45, "intensity": 0.9}, {"x": 0.58, "y": 0.54, "intensity": 0.85}]
            },
            "document_analysis": {
                "ocr_data": {
                    "full_name": "Deepak Chahar (Deepfake)",
                    "date_of_birth": "07-08-1992",
                    "id_number": "5432-9876-1234",
                    "expiry_date": "N/A",
                    "document_type": "Aadhaar Card"
                },
                "tampering_checks": {
                    "font_inconsistencies": True,
                    "qr_code_validation": "Invalid or Content Mismatch",
                    "copy_reprint_artifact": True,
                    "forgery_indicators": True
                },
                "tampering_probability": 0.85
            },
            "face_matching": {
                "cosine_similarity": 0.38,
                "face_distance": 0.82,
                "match_percentage": 38.0,
                "mismatch_alerts": ["Facial geometry features differ significantly. Face mismatch detected."]
            },
            "liveness_detection": {
                "liveness_status": "Spoof",
                "confidence_score": 0.92,
                "metrics": {"blink_count": 0, "moire_pattern_detected": True, "skin_texture_score": 0.22}
            },
            "video_analysis": {
                "deepfake_probability": 0.95,
                "face_swap_detected": True,
                "lip_sync_inconsistent": True,
                "timeline": [{"timestamp_sec": i, "deepfake_probability": 0.85 + (i * 0.01)} for i in range(10)],
                "suspicious_segments": [{"start_time_sec": 0, "end_time_sec": 9, "description": "High probability frame-level deepfake artifacts detected"}]
            },
            "voice_analysis": {
                "deepfake_probability": 0.88,
                "voice_cloning_detected": True,
                "speech_to_text": "Attention: Transfer all funds immediately to routing account double zero four seven.",
                "emotion_detected": "Robot/Synthesized",
                "mfcc_coefficients": [[random_amplitude() for _ in range(20)] for _ in range(13)]
            },
            "risk_engine": {
                "risk_score": 96.5,
                "risk_level": "Critical",
                "reasons": [
                    "AI-Generated image patterns or GAN fingerprints detected (95% prob).",
                    "Low match between ID photo and live selfie (38% cosine similarity).",
                    "Liveness presentation attack indicator triggered (92% spoof confidence).",
                    "Frame-level facial manipulation or face swap identified in video timeline.",
                    "Synthesized audio clone pattern detected in voice statement."
                ],
                "shap_analysis": {
                    "base_value": 20.0,
                    "shap_values": {
                        "Image GAN Artifacts": 24.5,
                        "Face Geometry Mismatch": 28.2,
                        "Liveness Spoof Signal": 25.0,
                        "Video Temporal Artifacts": 20.8,
                        "Synthetic Audio/Cloning": 18.0,
                        "Document OCR Tampering": 22.1
                    }
                }
            }
        }
        
        case2 = models.VerificationCase(
            candidate_name="Deepak Chahar (Deepfake)",
            id_type="Aadhaar Card",
            id_number="5432-9876-1234",
            risk_score=96.5,
            risk_level="Critical",
            status="Rejected",
            analysis_results=case2_results,
            analyst_id=analyst_user.id,
            created_at=datetime_days_ago(3)
        )
        db.add(case2)
        db.commit()
        db.refresh(case2)
        
        # Case 2 Timeline
        db.add(models.CaseTimeline(
            case_id=case2.id, event_type="Creation",
            event_description="Case created automatically.", performed_by="System"
        ))
        db.add(models.CaseTimeline(
            case_id=case2.id, event_type="AlertTriggered",
            event_description="CRITICAL ALERT: Risk score of 96.5% triggered webhook dispatch to Slack #security-alerts.", performed_by="System Alert Engine"
        ))
        db.add(models.CaseTimeline(
            case_id=case2.id, event_type="StatusChange",
            event_description="Rejected. Obvious deepfake. Face mismatch + voice cloning detected. Flagged in blacklist database.", performed_by="Alex Mercer"
        ))
        db.commit()

        # 5. Create Case 3: High Risk (Sarah Jenkins)
        case3_results = {
            "image_analysis": {
                "blur_score": 0.82,
                "brightness_score": 0.65,
                "compression_score": 0.58,
                "gan_artifact_probability": 0.78,
                "ai_generated_probability": 0.81,
                "metadata": {"exif": {"Software": "GIMP 2.10"}, "tampered_indicators": True},
                "faces": [{"box": [0.22, 0.35, 0.68, 0.65]}],
                "ela_heatmap": [{"x": 0.45, "y": 0.45, "intensity": 0.68}]
            },
            "document_analysis": {
                "ocr_data": {
                    "full_name": "Sarah Jenkins",
                    "date_of_birth": "24-04-1995",
                    "id_number": "ABCDE1234",
                    "expiry_date": "N/A",
                    "document_type": "PAN Card"
                },
                "tampering_checks": {
                    "font_inconsistencies": True,
                    "qr_code_validation": "Invalid or Content Mismatch",
                    "copy_reprint_artifact": True,
                    "forgery_indicators": True
                },
                "tampering_probability": 0.72
            },
            "face_matching": {
                "cosine_similarity": 0.81,
                "face_distance": 0.19,
                "match_percentage": 81.0,
                "mismatch_alerts": []
            },
            "liveness_detection": {
                "liveness_status": "Live",
                "confidence_score": 0.88,
                "metrics": {"blink_count": 2, "moire_pattern_detected": False, "skin_texture_score": 0.81}
            },
            "video_analysis": {
                "deepfake_probability": 0.12,
                "face_swap_detected": False,
                "lip_sync_inconsistent": False,
                "timeline": [{"timestamp_sec": i, "deepfake_probability": 0.1} for i in range(10)],
                "suspicious_segments": []
            },
            "voice_analysis": {
                "deepfake_probability": 0.08,
                "voice_cloning_detected": False,
                "speech_to_text": "I authorize TruthLens to process this validation.",
                "emotion_detected": "Calm",
                "mfcc_coefficients": [[random_amplitude() for _ in range(20)] for _ in range(13)]
            },
            "risk_engine": {
                "risk_score": 76.2,
                "risk_level": "High",
                "reasons": [
                    "AI-Generated image patterns or GAN fingerprints detected (81% prob).",
                    "Metadata tampering flags or OCR font alignment anomalies detected on ID card."
                ],
                "shap_analysis": {
                    "base_value": 20.0,
                    "shap_values": {
                        "Image GAN Artifacts": 22.0,
                        "Face Geometry Mismatch": -1.2,
                        "Liveness Spoof Signal": -3.5,
                        "Video Temporal Artifacts": 1.2,
                        "Synthetic Audio/Cloning": -0.8,
                        "Document OCR Tampering": 20.5
                    }
                }
            }
        }
        
        case3 = models.VerificationCase(
            candidate_name="Sarah Jenkins",
            id_type="PAN Card",
            id_number="ABCDE1234",
            risk_score=76.2,
            risk_level="High",
            status="Pending",
            analysis_results=case3_results,
            analyst_id=analyst_user.id,
            created_at=datetime_days_ago(1)
        )
        db.add(case3)
        db.commit()
        db.refresh(case3)
        
        # Case 3 Timeline
        db.add(models.CaseTimeline(
            case_id=case3.id, event_type="Creation",
            event_description="Case created automatically.", performed_by="System"
        ))
        db.add(models.CaseTimeline(
            case_id=case3.id, event_type="AlertTriggered",
            event_description="CRITICAL ALERT: Risk score of 76.2% triggered email dispatch to security-ops@truthlens.ai.", performed_by="System Alert Engine"
        ))
        db.commit()
        
    finally:
        db.close()

# Seeder helpers
import random
def random_amplitude() -> float:
    return round(random.uniform(5.0, 45.0), 2)

def datetime_days_ago(days: int) -> models.datetime.datetime:
    return models.datetime.datetime.utcnow() - models.datetime.timedelta(days=days)

seed_database()
