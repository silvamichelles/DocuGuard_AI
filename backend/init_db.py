import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).parent
DB_PATH = BASE_DIR / 'database' / 'docuguard.db'
DB_PATH.parent.mkdir(parents=True, exist_ok=True)

# Create upload directories
for d in [
    BASE_DIR / 'uploads' / 'certificates' / 'originals',
    BASE_DIR / 'uploads' / 'certificates' / 'thumbnails',
]:
    d.mkdir(parents=True, exist_ok=True)

print(f'Initializing database at {DB_PATH}...')
conn = sqlite3.connect(str(DB_PATH))

conn.executescript('''
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  display_name TEXT,
  photo_url TEXT,
  is_admin INTEGER DEFAULT 0,
  total_scans INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  last_seen TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS certificates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  issuer TEXT,
  description TEXT,
  image_path TEXT NOT NULL,
  thumbnail_path TEXT,
  is_active INTEGER DEFAULT 1,
  uploaded_by TEXT,
  uploaded_at TEXT DEFAULT CURRENT_TIMESTAMP,
  scan_count INTEGER DEFAULT 0,
  last_updated TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scans (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  filename TEXT NOT NULL,
  file_size_bytes INTEGER,
  certificate_id TEXT,
  certificate_name TEXT,
  cnn_confidence REAL,
  cnn_verdict TEXT,
  ssim_score REAL,
  ssim_verdict TEXT,
  final_verdict TEXT NOT NULL,
  verdict_reason TEXT,
  ela_heatmap_path TEXT,
  processing_time_ms INTEGER,
  timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (certificate_id) REFERENCES certificates(id)
);
''')

conn.executescript('''
INSERT OR IGNORE INTO users (id, email, display_name, is_admin)
VALUES ('anonymous', 'anonymous@docuguard.local', 'Public User', 0);
''')

conn.commit()
conn.close()
print('Database initialized successfully!')
print('Upload directories created.')
print('Run make_admin.py after first login to set admin role.')
