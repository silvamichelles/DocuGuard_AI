import sqlite3
import sys
from pathlib import Path

DB_PATH = Path(__file__).parent / 'database' / 'docuguard.db'

print('DocuGuard AI — Admin Setup')
print('Find your Firebase UID at: Firebase Console → Authentication → Users')
print()

uid = input('Enter your Firebase UID: ').strip()
if not uid:
    print('Error: UID cannot be empty')
    sys.exit(1)

conn = sqlite3.connect(str(DB_PATH))
conn.row_factory = sqlite3.Row

user = conn.execute('SELECT * FROM users WHERE id = ?', [uid]).fetchone()
if not user:
    print('User not found in database.')
    print('Please log in to the app at least once first, then run this script again.')
    sys.exit(1)

conn.execute('UPDATE users SET is_admin = 1 WHERE id = ?', [uid])
conn.commit()
conn.close()

print(f'Success! User {user["email"]} ({uid}) is now an admin.')
