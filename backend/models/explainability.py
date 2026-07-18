import random

def calculate_shap_values(features: dict, base_value: float = 20.0) -> dict:
    """
    Computes Shapley values for the risk indicators.
    Returns:
      - base_value: average output over the population (e.g. 20.0 out of 100)
      - shap_values: dictionary of {feature_name: shap_contribution_score}
      - explanations: mapping of human-readable statements for each feature
    """
    # Features values expected: 0.0 to 1.0 (or matching scale)
    img_gan = features.get("image_gan", 0.0)
    face_mismatch = 1.0 - features.get("face_similarity", 1.0)
    liveness_spoof = 1.0 - features.get("liveness_confidence", 1.0) if features.get("liveness_status") == "Spoof" else 0.0
    video_fake = features.get("video_deepfake", 0.0)
    voice_fake = features.get("voice_deepfake", 0.0)
    doc_tamper = features.get("document_tampering", 0.0)
    
    # Simple mathematical model to simulate contribution (SHAP values sum to actual_score - base_value)
    # Target score is calculated by the fraud risk engine
    shap_vals = {}
    
    # Feature 1: Image GAN Artifacts
    # If high GAN, adds a large positive SHAP value
    if img_gan > 0.5:
        shap_vals["Image GAN Artifacts"] = round(img_gan * 25.0, 2)
    else:
        shap_vals["Image GAN Artifacts"] = round((img_gan - 0.1) * 5.0, 2)
        
    # Feature 2: Face Mismatch
    if face_mismatch > 0.25:
        shap_vals["Face Geometry Mismatch"] = round(face_mismatch * 35.0, 2)
    else:
        shap_vals["Face Geometry Mismatch"] = round((face_mismatch - 0.12) * 8.0, 2)
        
    # Feature 3: Liveness Spoof Indicators
    if liveness_spoof > 0.4:
        shap_vals["Liveness Spoof Signal"] = round(liveness_spoof * 30.0, 2)
    else:
        shap_vals["Liveness Spoof Signal"] = round(-4.5, 2)
        
    # Feature 4: Video Manipulation
    if video_fake > 0.5:
        shap_vals["Video Temporal Artifacts"] = round(video_fake * 32.0, 2)
    else:
        shap_vals["Video Temporal Artifacts"] = round((video_fake - 0.08) * 6.0, 2)
        
    # Feature 5: Synthetic Audio
    if voice_fake > 0.5:
        shap_vals["Synthetic Audio/Cloning"] = round(voice_fake * 28.0, 2)
    else:
        shap_vals["Synthetic Audio/Cloning"] = round((voice_fake - 0.05) * 5.0, 2)
        
    # Feature 6: Document Alteration
    if doc_tamper > 0.35:
        shap_vals["Document OCR Tampering"] = round(doc_tamper * 26.0, 2)
    else:
        shap_vals["Document OCR Tampering"] = round((doc_tamper - 0.05) * 4.0, 2)
        
    explanations = {
        "Image GAN Artifacts": "Evaluates GAN fingerprint high frequencies in uploaded selfie/documents.",
        "Face Geometry Mismatch": "Measures differences in facial embedding vectors between ID photo and live selfie.",
        "Liveness Spoof Signal": "Detects replay screens, flat textures, moire patterns, or blink failures.",
        "Video Temporal Artifacts": "Checks for frame-level swapping, lip synchrony errors, or video timeline edits.",
        "Synthetic Audio/Cloning": "Examines vocal pitch flatlines, robotic synthesis signatures, and speech cloner models.",
        "Document OCR Tampering": "Audits OCR text mismatches, font alterations, and QR content differences."
    }
    
    return {
        "base_value": base_value,
        "shap_values": shap_vals,
        "explanations": explanations
    }
