# TruthLens AI - AI Powered Deepfake & Identity Fraud Detection Platform

TruthLens AI is an enterprise-grade, multi-modal fraud detection platform designed for banks, fintech platforms, HR verification departments, insurance providers, and government KYC compliance. It processes candidate credentials (documents, selfies, speech recordings, video feeds) to expose deepfakes and identify tampering attempts in milliseconds.

---

## Key Features & Modules

- **Image Analysis**: Blurriness, brightness deviation, JPEG compression alterations, and frequency-domain GAN fingerprint audits with Error Level Analysis (ELA) mapping.
- **Face Matching**: High-precision side-by-side face verification, computing cosine similarity and Euclidean vector distances between ID scans and live verification photos.
- **Liveness Detection**: Presentation Attack Detection (PAD) trackingMoire screen patterns, facial blink counts, eye tracking, and skin micro-textures.
- **Video Temporal Auditor**: Keyframe scanning to expose frame-level face swaps, lip-synchrony errors, and temporal discontinuity alerts.
- **Vocal Clone Auditor**: Signal processing checks auditing pitch stability, speech energy, and MFCC patterns to block simulated speech cloning.
- **ID OCR Validation**: Auto-extraction of name, DOB, ID numbers (Passport, Aadhaar, PAN, DL), cross-checking data fields and verifying digital alterations.
- **SHAP Risk Explainer**: Computes Shapley value contribution bars to show exactly how much individual factors increased or decreased the final threat index.

---

## Folder Structure

```text
truthlens-ai/
├── backend/
│   ├── app/
│   │   ├── routes/           # Auth, Analysis pipeline, Dashboard, Admin logs
│   │   ├── config.py         # App settings & SQLite/PG configuration
│   │   ├── database.py       # SQLAlchemy Session engine
│   │   ├── models.py         # DB models (Users, Cases, Timelines, Audits)
│   │   └── schemas.py        # Pydantic schemas for data validation
│   ├── models/               # Modular AI Model inference pipelines
│   │   ├── image_analyzer.py
│   │   ├── face_matcher.py
│   │   ├── liveness_detector.py
│   │   ├── video_analyzer.py
│   │   ├── voice_analyzer.py
│   │   ├── document_verifier.py
│   │   └── fraud_risk_engine.py
│   ├── uploads/              # Local storage for verification uploads
│   └── requirements.txt      # Python dependencies (FastAPI, SQLAlchemy, PyJWT)
├── frontend/
│   ├── src/
│   │   ├── components/       # Custom Gauge meters, BoundingBox canvas, AskAI chats
│   │   ├── context/          # global AuthContext with dark/light themes
│   │   ├── pages/            # Landing page, Dashboard, Upload center, Case Detail
│   │   └── utils/            # Axios API interceptors
│   ├── tailwind.config.js    # Glassmorphic UI colors configuration
│   └── index.html
└── README.md
```

---

## Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js v18+ & npm

### 1. Start the FastAPI Backend
From the project root directory, navigate to `backend/` and set up the Python environment:

```bash
cd backend
python -m venv venv
# On Windows PowerShell:
.\venv\Scripts\Activate.ps1
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start local server on Port 8000
uvicorn app.main:app --reload
```
*Note: The server automatically seeds the local database (`truthlens.db`) with mock sandbox credentials and verifications on startup.*

### 2. Start the React Frontend
Open a separate terminal window and navigate to `frontend/`:

```bash
cd frontend

# Install package dependencies
npm install

# Start Vite development server on Port 5173
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## User Roles & Sandbox Logins

The application mounts a custom user directory seeder. Use these logins to test role-based privileges:

| Role | Username | Password | Actions Allowed |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@truthlens.ai` | `password123` | Global settings, risk threshold slider adjustments, system log access, user roles updates |
| **KYC Analyst** | `analyst@truthlens.ai` | `password123` | Upload profiles, review queues, approve/reject/escalate case statuses, write timeline comments |
| **Compliance Viewer**| `viewer@truthlens.ai` | `password123` | Read-only access to dashboard statistics, case detail files, and PDF generation |

---

## Future Scope
1. **AWS S3 / Azure Blob Storage**: Transition local folder uploads to secure cloud object storage folders with auto-expiration retention schedules.
2. **GPU Inference Clusters**: Integrate heavy OpenCV / Face Recognition / PyTorch models inside dedicated Celery task workers to handle high-concurrency enterprise volumes.
3. **Advanced Biometrics**: Expand lip sync metrics with continuous landmarks correlation to block generative AI audio-driven video overlays.
