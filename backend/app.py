from flask import Flask, send_from_directory
from flask_cors import CORS
from pathlib import Path
from config import (
    MODEL_PATHS, SERVICE_ACCOUNT_PATH, DATABASE_PATH,
    CERTIFICATES_ORIGINALS_DIR, CERTIFICATES_THUMBNAILS_DIR
)

def create_app():
    app = Flask(__name__)
    CORS(app, origins=[
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'http://localhost:3001',
        'http://127.0.0.1:3001',
    ], supports_credentials=True)
    
    # Create required directories
    for d in [CERTIFICATES_ORIGINALS_DIR, CERTIFICATES_THUMBNAILS_DIR, DATABASE_PATH.parent]:
        Path(d).mkdir(parents=True, exist_ok=True)
    
    # Init Firebase Admin (JWT verify only — for admin login)
    from firebase.admin_init import init_firebase
    init_firebase(str(SERVICE_ACCOUNT_PATH))
    
    # Init DB
    from database.db import init_app as init_db
    init_db(app)
    
    # Pre-load all 3 ML models at startup (ensemble voting)
    from pipelines.predictor import DocuGuardEnsemble
    DocuGuardEnsemble.get_instance(MODEL_PATHS)

    # Register blueprints
    from routes.auth import auth_bp
    from routes.certificates import certificates_bp
    from routes.predict import predict_bp
    from routes.history import history_bp
    from routes.stats import stats_bp
    from routes.admin.cert_mgmt import admin_cert_bp
    from routes.admin.scan_audit import admin_scan_bp
    from routes.admin.user_mgmt import admin_user_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(certificates_bp, url_prefix='/api/certificates')
    app.register_blueprint(predict_bp, url_prefix='/api/predict')
    app.register_blueprint(history_bp, url_prefix='/api/history')
    app.register_blueprint(stats_bp, url_prefix='/api/stats')
    app.register_blueprint(admin_cert_bp, url_prefix='/api/admin/certificates')
    app.register_blueprint(admin_scan_bp, url_prefix='/api/admin/scans')
    app.register_blueprint(admin_user_bp, url_prefix='/api/admin/users')
    
    # Serve uploaded thumbnails
    @app.route('/api/uploads/thumbnails/<filename>')
    def serve_thumbnail(filename):
        return send_from_directory(str(CERTIFICATES_THUMBNAILS_DIR), filename)
    
    @app.route('/api/uploads/originals/<filename>')
    def serve_original(filename):
        return send_from_directory(str(CERTIFICATES_ORIGINALS_DIR), filename)
    
    @app.route('/health')
    def health():
        return {'status': 'ok', 'models_loaded': len(MODEL_PATHS)}
    
    return app


if __name__ == '__main__':
    app = create_app()
    app.run(port=5000, debug=True)
