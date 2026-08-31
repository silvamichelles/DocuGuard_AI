import os
import certifi
# Fix TLS CA bundle path (PostgreSQL installs can corrupt REQUESTS_CA_BUNDLE)
os.environ['REQUESTS_CA_BUNDLE'] = certifi.where()
os.environ['SSL_CERT_FILE'] = certifi.where()

from functools import wraps
from flask import request, jsonify, g
from database.db import get_db
from firebase.admin_init import verify_token

def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization', '')
        if not auth_header.startswith('Bearer '):
            return jsonify({'error': 'No token provided', 'code': 'NO_TOKEN'}), 401
        token = auth_header.replace('Bearer ', '', 1)
        try:
            decoded = verify_token(token)
            g.user_id = decoded['uid']
            g.user_email = decoded.get('email', '')
            # Check admin status from local SQLite
            db = get_db()
            user = db.execute('SELECT is_admin FROM users WHERE id = ?', [g.user_id]).fetchone()
            g.is_admin = bool(user and user['is_admin'])
        except Exception as e:
            import traceback
            traceback.print_exc()
            print(f"Auth error details: {str(e)}")
            return jsonify({'error': 'Invalid or expired token', 'code': 'INVALID_TOKEN', 'details': str(e)}), 401
        return f(*args, **kwargs)
    return decorated
