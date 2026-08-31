from flask import Blueprint, jsonify, request
from database.db import get_db
from middleware.admin_auth import require_admin

admin_scan_bp = Blueprint('admin_scan', __name__)

@admin_scan_bp.route('', methods=['GET'])
@require_admin
def get_all_scans():
    db = get_db()
    page = int(request.args.get('page', 1))
    per_page = int(request.args.get('per_page', 20))
    offset = (page - 1) * per_page
    verdict_filter = request.args.get('verdict')
    
    if verdict_filter:
        scans = db.execute(
            'SELECT s.*, u.email, u.display_name FROM scans s JOIN users u ON s.user_id = u.id WHERE s.final_verdict = ? ORDER BY s.timestamp DESC LIMIT ? OFFSET ?',
            [verdict_filter, per_page, offset]
        ).fetchall()
        total = db.execute('SELECT COUNT(*) FROM scans WHERE final_verdict = ?', [verdict_filter]).fetchone()[0]
    else:
        scans = db.execute(
            'SELECT s.*, u.email, u.display_name FROM scans s JOIN users u ON s.user_id = u.id ORDER BY s.timestamp DESC LIMIT ? OFFSET ?',
            [per_page, offset]
        ).fetchall()
        total = db.execute('SELECT COUNT(*) FROM scans').fetchone()[0]
    
    return jsonify({
        'scans': [dict(s) for s in scans],
        'total': total,
        'page': page,
        'per_page': per_page
    })
