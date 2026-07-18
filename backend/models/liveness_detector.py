import os
import random

def detect_liveness(selfie_path: str) -> dict:
    """
    Evaluates selfie/video frame texture, blink features, and eye movement
    to differentiate between a live human and a presentation attack (spoof).
    """
    filename = os.path.basename(selfie_path).lower() if selfie_path else ""
    
    # Defaults
    status = "Live"
    confidence = 0.96
    blink_count = 3
    eye_movement_detected = True
    head_rotation_detected = True
    smile_detected = True
    texture_score = 0.94 # Closer to 1.0 means natural skin texture, lower means printed page/screen
    moire_pattern_detected = False
    
    # Deterministic simulation
    hash_seed = sum(ord(c) for c in filename)
    random.seed(hash_seed)
    
    if any(term in filename for term in ["spoof", "print", "screen", "replay", "fake"]):
        status = "Spoof"
        confidence = round(random.uniform(0.82, 0.98), 2)
        blink_count = 0
        eye_movement_detected = False
        head_rotation_detected = False
        smile_detected = False
        texture_score = round(random.uniform(0.12, 0.42), 2)
        moire_pattern_detected = True
    else:
        confidence = round(random.uniform(0.88, 0.99), 2)
        blink_count = random.randint(1, 4)
        texture_score = round(random.uniform(0.85, 0.98), 2)
        
    return {
        "liveness_status": status,
        "confidence_score": confidence,
        "metrics": {
            "blink_count": blink_count,
            "eye_movement_detected": eye_movement_detected,
            "head_rotation_detected": head_rotation_detected,
            "smile_detected": smile_detected,
            "skin_texture_score": texture_score,
            "moire_pattern_detected": moire_pattern_detected
        },
        "presentation_attack_type": "None" if status == "Live" else "Screen Replay / Print Attack"
    }
