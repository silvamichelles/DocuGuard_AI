from flask import Blueprint, jsonify, g
from database.db import get_db
from middleware.auth import require_auth

stats_bp = Blueprint('stats', __name__)

@stats_bp.route('', methods=['GET'])
@require_auth
def get_stats():
    db = get_db()
    total = db.execute('SELECT COUNT(*) FROM scans WHERE user_id = ?', [g.user_id]).fetchone()[0]
    forged = db.execute('SELECT COUNT(*) FROM scans WHERE user_id = ? AND final_verdict = "Forged"', [g.user_id]).fetchone()[0]
    authentic = db.execute('SELECT COUNT(*) FROM scans WHERE user_id = ? AND final_verdict = "Authentic"', [g.user_id]).fetchone()[0]
    uncertain = db.execute('SELECT COUNT(*) FROM scans WHERE user_id = ? AND final_verdict = "Uncertain"', [g.user_id]).fetchone()[0]
    
    return jsonify({
        'total_scans': total,
        'forged_count': forged,
        'authentic_count': authentic,
        'uncertain_count': uncertain,
        'forgery_rate': f'{(forged / total * 100):.1f}%' if total > 0 else '0.0%'
    })
