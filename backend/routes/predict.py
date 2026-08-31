import os
import uuid
import time
from pathlib import Path
from flask import Blueprint, request, jsonify, g
from PIL import Image
from database.db import get_db
from pipelines.ela import generate_ela, preprocess_for_model
from pipelines.predictor import DocuGuardEnsemble
from pipelines.comparator import DocumentComparator
from pipelines.report import build_final_verdict
from config import (
    MODEL_PATHS, ALLOWED_EXTENSIONS, MAX_FILE_SIZE_MB,
    CERTIFICATES_ORIGINALS_DIR
)

predict_bp = Blueprint('predict', __name__)
comparator = DocumentComparator()

def allowed_file(filename: str) -> bool:
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@predict_bp.route('', methods=['POST'])
def predict():
    """
    Public endpoint — no login required.
    certificate_id is REQUIRED (users must pick a cert).
    """
    start_time = time.time()

    # Validate file
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    file = request.files['file']
    if not file.filename or not allowed_file(file.filename):
        return jsonify({'error': 'Invalid file type. Only JPEG and PNG allowed.'}), 400

    file.seek(0, 2)
    size_bytes = file.tell()
    file.seek(0)
    if size_bytes > MAX_FILE_SIZE_MB * 1024 * 1024:
        return jsonify({'error': f'File too large. Max {MAX_FILE_SIZE_MB}MB allowed.'}), 400

    # Certificate is REQUIRED
    certificate_id = request.form.get('certificate_id', '').strip()
    if not certificate_id:
        return jsonify({'error': 'certificate_id is required. Please select a certificate type first.'}), 400

    scan_id = str(uuid.uuid4())
    db = get_db()

    try:
        image = Image.open(file.stream).convert('RGB')

        # Preprocess for model
        image_array = preprocess_for_model(image)

        # Generate ELA heatmap (for visual display only)
        _, ela_b64 = generate_ela(image)

        # Run 3-model ensemble
        ensemble = DocuGuardEnsemble.get_instance(MODEL_PATHS)
        cnn_result = ensemble.predict(image_array)

        # SSIM comparison against original
        similarity_result = None
        certificate_name = None
        cert = db.execute(
            'SELECT * FROM certificates WHERE id = ? AND is_active = 1', [certificate_id]
        ).fetchone()

        if cert:
            certificate_name = cert['name']
            original_path = str(Path(cert['image_path']))
            if os.path.exists(original_path):
                similarity_result = comparator.compare(image, original_path)
                db.execute(
                    'UPDATE certificates SET scan_count = scan_count + 1 WHERE id = ?',
                    [certificate_id]
                )
        else:
            return jsonify({'error': 'Certificate not found or inactive.'}), 404

        # Final verdict: CNN ensemble vote + ALL comparator metrics
        ssim_score = similarity_result['ssim_score'] if similarity_result else None
        final_verdict, verdict_reason = build_final_verdict(
            cnn_result['verdict'], ssim_score, similarity_result
        )

        processing_ms = int((time.time() - start_time) * 1000)

        # Save scan (anonymous if not logged in)
        user_id = getattr(g, 'user_id', 'anonymous')
        db.execute(
            '''INSERT INTO scans (id, user_id, filename, file_size_bytes, certificate_id, certificate_name,
               cnn_confidence, cnn_verdict, ssim_score, ssim_verdict, final_verdict, verdict_reason, processing_time_ms)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)''',
            [
                scan_id, user_id, file.filename, size_bytes,
                certificate_id, certificate_name,
                cnn_result['avg_confidence'], cnn_result['verdict'],
                ssim_score, similarity_result['ssim_verdict'] if similarity_result else None,
                final_verdict, verdict_reason, processing_ms
            ]
        )
        db.commit()

        return jsonify({
            'scan_id': scan_id,
            'filename': file.filename,
            'certificate_checked': certificate_name,
            # Ensemble results — all 3 model votes
            'ensemble': {
                'model_results': cnn_result['model_results'],
                'votes_forged': cnn_result['votes_forged'],
                'votes_authentic': cnn_result['votes_authentic'],
                'vote_summary': cnn_result['vote_summary'],
                'avg_confidence': cnn_result['avg_confidence'],
                'avg_confidence_percent': cnn_result['avg_confidence_percent'],
                'verdict': cnn_result['verdict'],
            },
            # Keep legacy fields for compatibility
            'cnn_verdict': cnn_result['verdict'],
            'cnn_confidence': cnn_result['avg_confidence'],
            'cnn_ela_heatmap': ela_b64.replace('data:image/png;base64,', '') if ela_b64 else None,
            'similarity_analysis': similarity_result,
            'ssim_score': ssim_score,
            'ssim_verdict': similarity_result['ssim_verdict'] if similarity_result else None,
            'ssim_heatmap': similarity_result.get('diff_heatmap_b64', '').replace('data:image/png;base64,', '') if similarity_result else None,
            'final_verdict': final_verdict,
            'verdict_reason': verdict_reason,
            'processing_time': round(processing_ms / 1000, 2),
            'processing_time_ms': processing_ms
        })

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'Processing failed: {str(e)}'}), 500

