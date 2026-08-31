# 🛡️ DocuGuard AI

<div align="center">

![DocuGuard AI](https://img.shields.io/badge/DocuGuard-AI%20Document%20Forensics-blue?style=for-the-badge&logo=shield&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=for-the-badge&logo=python&logoColor=white)
![TensorFlow](https://img.shields.io/badge/TensorFlow-2.19-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Flask](https://img.shields.io/badge/Flask-3.1-000000?style=for-the-badge&logo=flask&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)

**An AI-powered document forgery detection system using deep learning and Error Level Analysis (ELA)**

[Features](#-features) • [Architecture](#-architecture) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started) • [API Reference](#-api-reference)

</div>

---

## 📌 Overview

**DocuGuard AI** is an intelligent document forensics platform that detects whether an image-based document has been digitally tampered with. It leverages a **3-model deep learning ensemble** trained on the CASIA image forgery dataset, combined with **Error Level Analysis (ELA)** heatmaps to provide interpretable, trustworthy verdicts.

The system is designed for use cases such as:
- 📄 Certificate & credential verification
- 🏛️ Academic and government document authentication
- 🔍 Forensic investigation workflows
- 🔒 Fraud detection pipelines

---

## ✨ Features

### 🤖 AI & Forensics
- **3-Model Ensemble** — Three independent CNN models vote via 2/3 majority for a robust final verdict
- **Error Level Analysis (ELA)** — Visual heatmaps highlight regions of potential manipulation
- **Confidence Scoring** — Per-model and averaged confidence percentages for transparency
- **Supported formats**: JPG, JPEG, PNG (up to 10 MB)

### 👤 User Features
- Google OAuth login via Firebase Authentication
- Document scan history with full results
- ELA heatmap visualization per scan
- Download/view original certificate uploads

### 🔐 Admin Panel
- User management (view, promote, disable accounts)
- Certificate library management (approve/reject uploads)
- Full scan audit log with filtering
- Platform-wide statistics dashboard

### 🏗️ System
- RESTful Flask API backend
- React 19 single-page application frontend
- SQLite database with Flask-SQLAlchemy
- Firebase Admin SDK for JWT authentication
- Rate limiting (20 scans/hour per user)
- CORS-secured cross-origin communication

---

## 🏛️ Architecture

```
DocuGuard_AI/
│
├── backend/                    # Flask REST API
│   ├── app.py                  # Application factory & blueprint registration
│   ├── config.py               # Paths, thresholds, model config
│   ├── requirements.txt        # Python dependencies
│   ├── pipelines/
│   │   ├── predictor.py        # DocuGuardEnsemble — 3-model inference & voting
│   │   ├── ela.py              # Error Level Analysis heatmap generator
│   │   ├── comparator.py       # Image comparison utilities
│   │   └── report.py           # Report generation
│   ├── routes/
│   │   ├── auth.py             # Firebase JWT auth endpoints
│   │   ├── predict.py          # /api/predict — core scan endpoint
│   │   ├── certificates.py     # Certificate CRUD
│   │   ├── history.py          # Scan history
│   │   ├── stats.py            # User/platform statistics
│   │   └── admin/              # Admin-only routes
│   ├── middleware/
│   │   ├── auth.py             # Firebase token verification middleware
│   │   └── admin_auth.py       # Admin role enforcement
│   ├── database/
│   │   └── db.py               # SQLAlchemy setup & models
│   └── firebase/
│       └── admin_init.py       # Firebase Admin SDK initializer
│
├── DocuGuard_UI/my-app/        # React 19 Frontend
│   └── src/
│       ├── pages/
│       │   ├── LoginPage.js
│       │   ├── Dashboard.js
│       │   ├── ScanPage.js
│       │   ├── ResultPage.js
│       │   ├── HistoryPage.js
│       │   └── admin/
│       ├── components/         # Reusable UI components
│       ├── context/            # AuthContext (Firebase)
│       └── api.js              # Axios API client
│
└── model/                      # Trained Keras CNN models
    ├── docuguard_model1.keras
    ├── docuguard_model2.keras
    └── docuguard_model3.keras
```

---

## 🧠 How It Works

```
User uploads document image
         │
         ▼
┌─────────────────────┐
│  ELA Preprocessing  │  ← Generate Error Level Analysis heatmap
└─────────┬───────────┘
          │
          ▼
┌─────────────────────────────────────┐
│         3-Model CNN Ensemble        │
│  Model 1 ──┐                        │
│  Model 2 ──┼──► 2/3 Majority Vote  │
│  Model 3 ──┘                        │
└─────────────────────────────────────┘
          │
          ▼
  ┌───────────────┐
  │ Final Verdict │  ←  Authentic / Forged + Confidence %
  └───────────────┘
          │
          ▼
   Stored in DB + ELA heatmap returned to user
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, React Router v7, Axios, TailwindCSS |
| **Backend** | Python 3.11, Flask 3.1, Flask-CORS |
| **AI / ML** | TensorFlow 2.19, Keras, NumPy, Pillow, OpenCV, scikit-image |
| **Auth** | Firebase Authentication (Google OAuth), Firebase Admin SDK |
| **Database** | SQLite + Flask-SQLAlchemy |
| **Deployment** | Gunicorn (WSGI), Create React App |

---

## 🚀 Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+ & npm
- A Firebase project with Google Authentication enabled
- Firebase Admin SDK service account JSON

---

### 1. Clone the Repository

```bash
git clone https://github.com/silvamichelles/DocuGuard_AI.git
cd DocuGuard_AI
```

---

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# Install dependencies
pip install -r requirements.txt
```

**Configure environment variables** — copy the example and fill in your values:

```bash
cp .env.example .env
```

> ⚠️ Place your Firebase service account JSON at `backend/firebase/service_account.json`. **Never commit this file.**

**Initialize the database:**

```bash
python init_db.py
```

**Run the backend server:**

```bash
python app.py
# API available at http://localhost:5000
```

---

### 3. Frontend Setup

```bash
cd DocuGuard_UI/my-app

# Install dependencies
npm install

# Start the development server
npm start
# App available at http://localhost:3000
```

---

### 4. Promoting an Admin User

After a user signs in for the first time via Google, promote them to admin:

```bash
cd backend
python make_admin.py --email user@example.com
```

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | — | Verify Firebase token & register user |
| `POST` | `/api/predict` | 🔒 User | Upload document image for forgery analysis |
| `GET` | `/api/history` | 🔒 User | Retrieve user scan history |
| `GET` | `/api/stats` | 🔒 User | User statistics |
| `GET` | `/api/certificates` | 🔒 User | List uploaded certificates |
| `GET` | `/api/admin/users` | 🔑 Admin | List all users |
| `PATCH` | `/api/admin/users/<id>` | 🔑 Admin | Update user role/status |
| `GET` | `/api/admin/scans` | 🔑 Admin | Full scan audit log |
| `GET` | `/api/admin/certificates` | 🔑 Admin | All certificate submissions |
| `GET` | `/health` | — | Health check & model status |

### Example: Predict Endpoint

**Request:**
```http
POST /api/predict
Authorization: Bearer <firebase-id-token>
Content-Type: multipart/form-data

file: <image file>
```

**Response:**
```json
{
  "verdict": "Forged",
  "avg_confidence": 0.8721,
  "avg_confidence_percent": "87.2%",
  "vote_summary": "2/3 models detected forgery",
  "votes_forged": 2,
  "votes_authentic": 1,
  "model_results": [
    { "model": "Model 1", "verdict": "Forged", "confidence": 0.9134 },
    { "model": "Model 2", "verdict": "Forged", "confidence": 0.8342 },
    { "model": "Model 3", "verdict": "Authentic", "confidence": 0.3201 }
  ],
  "ela_heatmap_url": "/api/uploads/thumbnails/ela_xxxx.jpg"
}
```

---

## 📊 Model Performance

The ensemble models were trained and evaluated on the **CASIA v1.0 & v2.0** image forgery detection datasets.

| Metric | Value |
|---|---|
| Architecture | Custom CNN (256×256 input) |
| Ensemble Strategy | 2/3 Majority Vote |
| Decision Threshold | 0.5 |
| Input Formats | JPG, JPEG, PNG |

---

## 🔒 Security Notes

- Firebase ID tokens are verified server-side on every authenticated request
- `service_account.json` is excluded from version control via `.gitignore`
- Rate limiting is enforced: **20 scans per hour** per user
- File size limit: **10 MB** per upload
- Admin routes are protected by a separate middleware layer

---

## 📁 Dataset

The sample dataset in `sampled_dataset/` is a curated subset of the [CASIA Image Tampering Detection Dataset](https://www.kaggle.com/datasets/sophatvathana/casia-dataset), containing:
- `original_authentic/` — unmodified source images
- `edited_tampered/` — digitally manipulated images

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📜 License

This project is developed for academic and research purposes.

---

<div align="center">

Made with ❤️ by **silvamichelles**

⭐ Star this repository if you found it useful!

</div>
