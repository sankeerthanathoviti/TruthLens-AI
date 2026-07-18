from typing import Dict, Any, List
from backend.models.explainability import calculate_shap_values

def evaluate_fraud_risk(
    image_results: Dict[str, Any] = None,
    face_results: Dict[str, Any] = None,
    liveness_results: Dict[str, Any] = None,
    video_results: Dict[str, Any] = None,
    voice_results: Dict[str, Any] = None,
    doc_results: Dict[str, Any] = None
) -> Dict[str, Any]:
    """
    Integrates results from all analysis modules and feeds them into the Risk Engine.
    Computes overall risk score (0-100), risk level category, primary reasons,
    and returns Shapley explanation vectors.
    """
    # 1. Extract feature values (fallback to 0 if not provided)
    img_gan = image_results.get("gan_artifact_probability", 0.0) if image_results else 0.0
    img_ai = image_results.get("ai_generated_probability", 0.0) if image_results else 0.0
    
    face_sim = face_results.get("cosine_similarity", 1.0) if face_results else 1.0
    
    liveness_status = liveness_results.get("liveness_status", "Live") if liveness_results else "Live"
    liveness_conf = liveness_results.get("confidence_score", 1.0) if liveness_results else 1.0
    
    video_fake = video_results.get("deepfake_probability", 0.0) if video_results else 0.0
    video_swap = video_results.get("face_swap_detected", False) if video_results else False
    
    voice_fake = voice_results.get("deepfake_probability", 0.0) if voice_results else 0.0
    voice_clone = voice_results.get("voice_cloning_detected", False) if voice_results else False
    
    doc_tamper = doc_results.get("tampering_probability", 0.0) if doc_results else 0.0
    
    # 2. Compute Aggregated Risk Score using a simulated classifier logit
    # Weights for risk factors
    base_val = 20.0
    
    # Pack features for SHAP
    shap_features = {
        "image_gan": img_gan,
        "face_similarity": face_sim,
        "liveness_status": liveness_status,
        "liveness_confidence": liveness_conf,
        "video_deepfake": video_fake,
        "voice_deepfake": voice_fake,
        "document_tampering": doc_tamper
    }
    
    # Fetch SHAP contributions
    shap_res = calculate_shap_values(shap_features, base_value=base_val)
    shap_vals = shap_res["shap_values"]
    
    # Risk score is the sum of base value + SHAP contributions
    risk_score = base_val + sum(shap_vals.values())
    risk_score = max(0.0, min(100.0, risk_score))
    risk_score = round(risk_score, 1)
    
    # 3. Categorize Risk Level
    if risk_score <= 15.0:
        risk_level = "Safe"
    elif risk_score <= 35.0:
        risk_level = "Low"
    elif risk_score <= 60.0:
        risk_level = "Medium"
    elif risk_score <= 85.0:
        risk_level = "High"
    else:
        risk_level = "Critical"
        
    # 4. Generate Explainable Reasons
    reasons = []
    if img_gan > 0.5 or img_ai > 0.5:
        reasons.append(f"AI-Generated image patterns or GAN fingerprints detected ({int(max(img_gan, img_ai)*100)}% prob).")
    if face_sim < 0.75:
        reasons.append(f"Low match between ID photo and live selfie ({int(face_sim*100)}% cosine similarity).")
    if liveness_status == "Spoof":
        reasons.append(f"Liveness presentation attack indicator triggered ({int(liveness_conf*100)}% spoof confidence).")
    if video_fake > 0.5 or video_swap:
        reasons.append(f"Frame-level facial manipulation or face swap identified in video timeline.")
    if voice_fake > 0.5 or voice_clone:
        reasons.append("Synthesized audio clone pattern detected in voice statement.")
    if doc_tamper > 0.35:
        reasons.append(f"Metadata tampering flags or OCR font alignment anomalies detected on ID card.")
        
    if not reasons:
        reasons.append("All media streams match authentic organic indicators.")
        
    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "reasons": reasons,
        "shap_analysis": {
            "base_value": base_val,
            "shap_values": shap_vals,
            "explanations": shap_res["explanations"]
        }
    }
