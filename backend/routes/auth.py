from flask import Blueprint, request, jsonify, g
from database.db import get_db
from middleware.auth import require_auth

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/sync', methods=['POST'])
@require_auth
def sync_user():
    """Create or update user record in SQLite after Firebase login."""
    db = get_db()
    data = request.get_json() or {}
    
    existing_by_id = db.execute('SELECT * FROM users WHERE id = ?', [g.user_id]).fetchone()
    
    is_hardcoded_admin = (g.user_email == 'superadmin@docuguard.local')

    if existing_by_id:
        db.execute(
            'UPDATE users SET last_seen = datetime("now"), email = ?, display_name = ?, photo_url = ?, is_admin = max(is_admin, ?) WHERE id = ?',
            [g.user_email, data.get('display_name'), data.get('photo_url'), 1 if is_hardcoded_admin else 0, g.user_id]
        )
    else:
        existing_by_email = db.execute('SELECT * FROM users WHERE email = ?', [g.user_email]).fetchone()
        if existing_by_email:
            db.execute(
                'UPDATE users SET id = ?, last_seen = datetime("now"), display_name = ?, photo_url = ?, is_admin = max(is_admin, ?) WHERE email = ?',
                [g.user_id, data.get('display_name'), data.get('photo_url'), 1 if is_hardcoded_admin else 0, g.user_email]
            )
        else:
            db.execute(
                'INSERT INTO users (id, email, display_name, photo_url, is_admin) VALUES (?, ?, ?, ?, ?)',
                [g.user_id, g.user_email, data.get('display_name'), data.get('photo_url'), 1 if is_hardcoded_admin else 0]
            )
    db.commit()
    
    user = db.execute('SELECT * FROM users WHERE id = ?', [g.user_id]).fetchone()
    return jsonify({
        'uid': g.user_id,
        'email': g.user_email,
        'display_name': user['display_name'],
        'photo_url': user['photo_url'],
        'is_admin': bool(user['is_admin']),
        'total_scans': user['total_scans']
    })
