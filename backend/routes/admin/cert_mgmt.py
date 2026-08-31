import os
import uuid
from pathlib import Path
from flask import Blueprint, request, jsonify, g, send_from_directory
from PIL import Image
from database.db import get_db
from middleware.admin_auth import require_admin
from config import CERTIFICATES_ORIGINALS_DIR, CERTIFICATES_THUMBNAILS_DIR

admin_cert_bp = Blueprint('admin_cert', __name__)

ALLOWED = {'jpg', 'jpeg', 'png'}

def allowed(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED

@admin_cert_bp.route('', methods=['GET'])
@require_admin
def list_all_certificates():
    db = get_db()
    certs = db.execute('SELECT * FROM certificates ORDER BY uploaded_at DESC').fetchall()
    result = []
    for c in certs:
        d = dict(c)
        d['thumbnail_url'] = (
            f'/api/uploads/thumbnails/{os.path.basename(c["thumbnail_path"])}'
            if c['thumbnail_path'] else None
        )
        result.append(d)
    return jsonify({'certificates': result, 'total': len(result)})

@admin_cert_bp.route('', methods=['POST'])
@require_admin
def upload_certificate():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    file = request.files['file']
    if not allowed(file.filename):
        return jsonify({'error': 'Invalid file type'}), 400
    
    name = request.form.get('name', '').strip()
    category = request.form.get('category', '').strip()
    issuer = request.form.get('issuer', '').strip()
    description = request.form.get('description', '').strip()
    
    if not name or not category:
        return jsonify({'error': 'Name and category are required'}), 400
    
    cert_id = str(uuid.uuid4())
    ext = file.filename.rsplit('.', 1)[1].lower()
    
    # Save original
    CERTIFICATES_ORIGINALS_DIR.mkdir(parents=True, exist_ok=True)
    CERTIFICATES_THUMBNAILS_DIR.mkdir(parents=True, exist_ok=True)
    
    orig_filename = f'{cert_id}.{ext}'
    orig_path = CERTIFICATES_ORIGINALS_DIR / orig_filename
    image = Image.open(file.stream).convert('RGB')
    image.save(str(orig_path))
    
    # Generate thumbnail
    thumb_filename = f'thumb_{cert_id}.jpg'
    thumb_path = CERTIFICATES_THUMBNAILS_DIR / thumb_filename
    thumb = image.copy()
    thumb.thumbnail((300, 300))
    thumb.save(str(thumb_path), 'JPEG', quality=85)
    
    db = get_db()
    db.execute(
        '''INSERT INTO certificates (id, name, category, issuer, description, image_path, thumbnail_path, uploaded_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)''',
        [cert_id, name, category, issuer, description, str(orig_path), str(thumb_path), g.user_id]
    )
    db.commit()
    
    return jsonify({
        'id': cert_id,
        'name': name,
        'category': category,
        'message': 'Certificate uploaded successfully'
    }), 201

@admin_cert_bp.route('/<cert_id>', methods=['PUT'])
@require_admin
def update_certificate(cert_id):
    db = get_db()
    cert = db.execute('SELECT * FROM certificates WHERE id = ?', [cert_id]).fetchone()
    if not cert:
        return jsonify({'error': 'Certificate not found'}), 404
    
    data = request.get_json() or {}
    db.execute(
        '''UPDATE certificates SET name=?, category=?, issuer=?, description=?, is_active=?, last_updated=datetime("now")
           WHERE id=?''',
        [
            data.get('name', cert['name']),
            data.get('category', cert['category']),
            data.get('issuer', cert['issuer']),
            data.get('description', cert['description']),
            int(data.get('is_active', cert['is_active'])),
            cert_id
        ]
    )
    db.commit()
    return jsonify({'message': 'Certificate updated successfully'})

@admin_cert_bp.route('/<cert_id>', methods=['DELETE'])
@require_admin
def delete_certificate(cert_id):
    db = get_db()
    cert = db.execute('SELECT * FROM certificates WHERE id = ?', [cert_id]).fetchone()
    if not cert:
        return jsonify({'error': 'Certificate not found'}), 404
    
    # Delete files
    for path_field in ['image_path', 'thumbnail_path']:
        p = cert[path_field]
        if p and os.path.exists(p):
            os.remove(p)
    
    db.execute('DELETE FROM certificates WHERE id = ?', [cert_id])
    db.commit()
    return jsonify({'message': 'Certificate deleted successfully'})
