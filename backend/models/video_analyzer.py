import os
import random

def analyze_video_file(video_path: str) -> dict:
    """
    Extracts simulated frame details and conducts audio-visual lip-sync matching,
    face swap verification, and temporal continuity analysis.
    """
    filename = os.path.basename(video_path).lower() if video_path else ""
    
    # Defaults
    deepfake_prob = 0.08
    face_swap_detected = False
    lip_sync_inconsistent = False
    temporal_jitter = 0.05
    
    hash_seed = sum(ord(c) for c in filename)
    random.seed(hash_seed)
    
    # Set mock labels based on file names
    if any(term in filename for term in ["fake", "deepfake", "swap", "tampered"]):
        deepfake_prob = round(random.uniform(0.78, 0.99), 2)
        face_swap_detected = True
        lip_sync_inconsistent = random.choice([True, False])
        temporal_jitter = round(random.uniform(0.35, 0.85), 2)
    else:
        deepfake_prob = round(random.uniform(0.01, 0.14), 2)
        temporal_jitter = round(random.uniform(0.01, 0.12), 2)

    # Generate frame timeline (e.g. 10 frames/steps representing time intervals in seconds)
    timeline = []
    duration_seconds = 10
    suspicious_segments = []
    
    current_suspicious_start = None
    
    for sec in range(duration_seconds):
        # Base probability for normal vs fake video
        if deepfake_prob > 0.5:
            # Let's make it vary across the duration
            prob = round(random.uniform(0.65, 0.98), 2)
            is_suspicious = prob > 0.6
        else:
            prob = round(random.uniform(0.01, 0.15), 2)
            is_suspicious = False
            
        timeline.append({
            "timestamp_sec": sec,
            "deepfake_probability": prob,
            "face_swap_probability": round(prob * 0.95, 2) if face_swap_detected else round(prob * 0.2, 2),
            "lip_sync_error": round(random.uniform(0.1, 0.3), 2) if not lip_sync_inconsistent else round(random.uniform(0.55, 0.95), 2)
        })
        
        # Track contiguous suspicious ranges
        if is_suspicious:
            if current_suspicious_start is None:
                current_suspicious_start = sec
        else:
            if current_suspicious_start is not None:
                suspicious_segments.append({
                    "start_time_sec": current_suspicious_start,
                    "end_time_sec": sec - 1,
                    "description": "High probability frame-level deepfake artifacts detected"
                })
                current_suspicious_start = None
                
    if current_suspicious_start is not None:
        suspicious_segments.append({
            "start_time_sec": current_suspicious_start,
            "end_time_sec": duration_seconds - 1,
            "description": "High probability frame-level deepfake artifacts detected"
        })
        
    return {
        "deepfake_probability": deepfake_prob,
        "face_swap_detected": face_swap_detected,
        "lip_sync_inconsistent": lip_sync_inconsistent,
        "temporal_jitter_score": temporal_jitter,
        "duration_seconds": duration_seconds,
        "timeline": timeline,
        "suspicious_segments": suspicious_segments,
        "frame_count_analyzed": duration_seconds * 30  # Assume 30 fps
    }
