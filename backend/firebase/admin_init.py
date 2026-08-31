import firebase_admin
from firebase_admin import credentials, auth as fb_auth
from pathlib import Path

_initialized = False

def init_firebase(service_account_path: str):
    global _initialized
    if not _initialized and not firebase_admin._apps:
        try:
            cred = credentials.Certificate(service_account_path)
            firebase_admin.initialize_app(cred)
            _initialized = True
            print('Firebase Admin SDK initialized successfully')
        except Exception as e:
            print(f'WARNING: Firebase Admin SDK init failed: {e}')
            print('Token verification will not work until service_account.json is added')

def verify_token(id_token: str) -> dict:
    """Verify Firebase ID token. Returns decoded claims dict."""
    return fb_auth.verify_id_token(id_token)
