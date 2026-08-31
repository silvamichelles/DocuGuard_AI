from flask import Blueprint, jsonify
from database.db import get_db
import os

certificates_bp = Blueprint('certificates', __name__)

@certificates_bp.route('', methods=['GET'])
def list_certificates():
    """List all active certificates — public, no auth required."""
    db = get_db()
    certs = db.execute(
        '''SELECT id, name, category, issuer, description,
                  image_path, thumbnail_path, scan_count, uploaded_at
           FROM certificates WHERE is_active = 1 ORDER BY uploaded_at DESC'''
    ).fetchall()

    result = []
    for c in certs:
        thumb = os.path.basename(c['thumbnail_path']) if c['thumbnail_path'] else None
        orig = os.path.basename(c['image_path']) if c['image_path'] else None
        result.append({
            'id': c['id'],
            'name': c['name'],
            'category': c['category'],
            'issuer': c['issuer'],
            'description': c['description'],
            'thumbnail_url': f'/api/uploads/thumbnails/{thumb}' if thumb else None,
            'original_url': f'/api/uploads/originals/{orig}' if orig else None,
            'scan_count': c['scan_count'],
            'uploaded_at': c['uploaded_at']
        })

    return jsonify({'certificates': result, 'total': len(result)})

