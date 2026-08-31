import os
import certifi
os.environ['REQUESTS_CA_BUNDLE'] = certifi.where()
os.environ['SSL_CERT_FILE'] = certifi.where()

from pathlib import Path
from firebase_admin import credentials, initialize_app, auth

BASE_DIR = Path("C:/Users/LENOVO/OneDrive/Desktop/Assigment/michell/backend")
service_account_path = BASE_DIR / "firebase" / "service_account.json"

try:
    cred = credentials.Certificate(str(service_account_path))
    initialize_app(cred)
    print("App initialized")
    try:
        user = auth.get_user_by_email("superadmin@docuguard.local")
        print(f"User exists: {user.uid}")
        auth.update_user(user.uid, password="admin123")
        print("Password updated")
    except auth.UserNotFoundError:
        user = auth.create_user(
            email="superadmin@docuguard.local",
            password="admin123",
            display_name="Master Admin"
        )
        print(f"Created user: {user.uid}")
except Exception as e:
    print(f"Error: {e}")