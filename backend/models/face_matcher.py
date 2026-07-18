import os
import random

def match_faces(id_photo_path: str, selfie_photo_path: str) -> dict:
    """
    Simulates face embedding matching (Cosine Similarity / Euclidean Distance)
    between the face extracted from ID card and the Live Selfie.
    """
    id_name = os.path.basename(id_photo_path).lower() if id_photo_path else ""
    selfie_name = os.path.basename(selfie_photo_path).lower() if selfie_photo_path else ""
    
    # Defaults
    similarity = 0.88
    distance = 0.16
    match_percentage = 88.0
    mismatch_alerts = []
    
    # Deterministic simulation based on filenames
    hash_seed = sum(ord(c) for c in id_name) + sum(ord(c) for c in selfie_name)
    random.seed(hash_seed)
    
    # Check if mismatch terms exist in the filename
    if "mismatch" in id_name or "mismatch" in selfie_name or "different" in id_name or "different" in selfie_name:
        similarity = round(random.uniform(0.28, 0.45), 3)
        distance = round(random.uniform(0.75, 1.25), 3)
        match_percentage = round(similarity * 100, 1)
        mismatch_alerts.append("Facial geometry features differ significantly. Face mismatch detected.")
        mismatch_alerts.append("Calculated confidence falls below security verification threshold (75%).")
    else:
        similarity = round(random.uniform(0.76, 0.96), 3)
        distance = round(random.uniform(0.08, 0.22), 3)
        match_percentage = round(similarity * 100, 1)
        
    return {
        "cosine_similarity": similarity,
        "face_distance": distance,
        "match_percentage": match_percentage,
        "mismatch_alerts": mismatch_alerts,
        "verification_status": "PASSED" if match_percentage >= 75.0 else "FAILED",
        "embeddings_compared": {
            "id_photo_vector_length": 512,
            "selfie_vector_length": 512
        }
    }
