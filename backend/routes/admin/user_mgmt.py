import uuid
from flask import Blueprint, jsonify, g, request
from database.db import get_db
from middleware.admin_auth import require_admin

admin_user_bp = Blueprint('admin_user', __name__)

@admin_user_bp.route('', methods=['GET'])
@require_admin
def get_all_users():
    db = get_db()
    users = db.execute(
        'SELECT id, email, display_name, is_admin, total_scans, created_at, last_seen FROM users ORDER BY created_at DESC'
    ).fetchall()
    return jsonify({'users': [dict(u) for u in users], 'total': len(users)})

@admin_user_bp.route('/<uid>/toggle-admin', methods=['PUT'])
@require_admin
def toggle_admin(uid):
    if uid == g.user_id:
        return jsonify({'error': 'Cannot change your own admin status'}), 400
    db = get_db()
    user = db.execute('SELECT * FROM users WHERE id = ?', [uid]).fetchone()
    if not user:
        return jsonify({'error': 'User not found'}), 404
    new_status = 0 if user['is_admin'] else 1
    db.execute('UPDATE users SET is_admin = ? WHERE id = ?', [new_status, uid])
    db.commit()
    return jsonify({'uid': uid, 'is_admin': bool(new_status)})

@admin_user_bp.route('/invite', methods=['POST'])
@require_admin
def invite_admin():
    data = request.get_json() or {}
    email = data.get('email')
    if not email:
        return jsonify({'error': 'Email is required'}), 400
        
    db = get_db()
    existing = db.execute('SELECT * FROM users WHERE email = ?', [email]).fetchone()
    if existing:
        if existing['is_admin']:
            return jsonify({'error': 'User is already an admin'}), 400
        db.execute('UPDATE users SET is_admin = 1 WHERE email = ?', [email])
    else:
        temp_id = f"invited_{uuid.uuid4().hex}"
        db.execute('INSERT INTO users (id, email, is_admin) VALUES (?, ?, 1)', [temp_id, email])
        
    db.commit()
    return jsonify({'message': f'Admin privileges granted to {email}. They can now sign in.'})
