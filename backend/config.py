import os
from pathlib import Path

BASE_DIR = Path(__file__).parent
MODEL_DIR = BASE_DIR.parent / 'model'

UPLOAD_DIR = BASE_DIR / 'uploads'
CERTIFICATES_ORIGINALS_DIR = UPLOAD_DIR / 'certificates' / 'originals'
CERTIFICATES_THUMBNAILS_DIR = UPLOAD_DIR / 'certificates' / 'thumbnails'
DATABASE_PATH = BASE_DIR / 'database' / 'docuguard.db'
SERVICE_ACCOUNT_PATH = BASE_DIR / 'firebase' / 'service_account.json'

# All 3 model paths for ensemble voting
MODEL_PATHS = [
    MODEL_DIR / 'docuguard_model1.keras',
    MODEL_DIR / 'docuguard_model2.keras',
    MODEL_DIR / 'docuguard_model3.keras',
]
# Keep single MODEL_PATH for backward compat
MODEL_PATH = MODEL_PATHS[0]

THRESHOLD = 0.5  # > 0.5 = Forged, matching original app.py

MAX_FILE_SIZE_MB = 10
ALLOWED_EXTENSIONS = {'jpg', 'jpeg', 'png'}
RATE_LIMIT_PER_HOUR = 20
