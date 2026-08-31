from flask import Blueprint, jsonify, request, g
from database.db import get_db
from middleware.auth import require_auth

history_bp = Blueprint('history', __name__)

@history_bp.route('', methods=['GET'])
@require_auth
def get_history():
    db = get_db()
    page = int(request.args.get('page', 1))
    per_page = int(request.args.get('per_page', 10))
    offset = (page - 1) * per_page
    
    scans = db.execute(
        'SELECT * FROM scans WHERE user_id = ? ORDER BY timestamp DESC LIMIT ? OFFSET ?',
        [g.user_id, per_page, offset]
    ).fetchall()
    
    total = db.execute(
        'SELECT COUNT(*) FROM scans WHERE user_id = ?', [g.user_id]
    ).fetchone()[0]
    
    return jsonify({
        'scans': [dict(s) for s in scans],
        'total': total,
        'page': page,
        'per_page': per_page,
        'total_pages': (total + per_page - 1) // per_page
    })

@history_bp.route('/<scan_id>', methods=['GET'])
@require_auth
def get_scan(scan_id):
    db = get_db()
    scan = db.execute(
        'SELECT * FROM scans WHERE id = ? AND user_id = ?', [scan_id, g.user_id]
    ).fetchone()
    if not scan:
        return jsonify({'error': 'Scan not found'}), 404
    return jsonify(dict(scan))
