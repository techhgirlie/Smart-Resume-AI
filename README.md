<div align="center">

<img src="https://img.shields.io/badge/NLP-spaCy%20%2B%20Regex-6366f1?style=for-the-badge" />
<img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react" />
<img src="https://img.shields.io/badge/Flask-3.0-000?style=for-the-badge&logo=flask" />
<img src="https://img.shields.io/badge/Claude%20AI-Optional-5A67D8?style=for-the-badge" />
<img src="https://img.shields.io/badge/Deploy-Vercel%20%2B%20Render-black?style=for-the-badge" />

# 🧠 SmartResume AI v2

### Production-Grade AI Resume Analyzer · Real NLP Engine · ATS Scorer · Resume Heatmap

> A full-stack HR-tech SaaS platform that analyzes resumes using **real rule-based NLP** (regex + keyword analysis + weighted scoring) — no API key required for core functionality. Claude AI is used *optionally* for advanced suggestions.

[Live Demo](#) · [API Docs](#-api-reference) · [Architecture](#-architecture) · [Setup](#-quick-start)

</div>

---

## ✨ What's New in v2

| Feature | v1 | v2 |
|---|---|---|
| ATS Engine | Claude API | **Real NLP (regex + scoring)** |
| File Upload | Text paste only | **PDF · DOCX · TXT drag-and-drop** |
| Resume Heatmap | ❌ | **✅ Color-coded line analysis** |
| Score Trends | ❌ | **✅ AreaChart across sessions** |
| Toast Notifications | ❌ | **✅ Success / error / warning** |
| API Dependency | Required | **Optional — works offline** |
| Suggestion Quality | Generic | **Specific + actionable** |
| Admin Dashboard | Basic | **Full stats + score distribution** |
| Token Blocklist | ❌ | **✅ Secure JWT logout** |

---

## 🎯 Core Features

### 🔬 Real NLP ATS Engine (`ats_engine.py`)
- **12-parameter weighted scoring** — contact info, skills, experience, education, projects, formatting, keywords, action verbs, achievements, readability, role alignment, section completeness
- **Zero external API dependency** for core analysis — runs on your server using regex + keyword databases
- **8 role-specific keyword databases** — Full Stack, Frontend, Backend, Data Analyst, AI/ML, Cloud, DevOps, Web
- **40+ strong action verbs** detected vs **15+ weak verbs** penalized
- **10+ metric patterns** for achievement detection (%, $, K+, ms improvements)
- **Specific suggestion generation** — not generic tips, but precise fixes based on what's actually missing

### 🎨 Resume Heatmap (WOW Feature)
Line-by-line color analysis of resume content:
- 🟢 **Green** — Measurable achievements with numbers/metrics
- 🔵 **Indigo** — Strong action verbs (built, deployed, optimized...)
- 🟣 **Purple** — Section headers
- 🔵 **Cyan** — Contact information
- 🟡 **Amber** — Weak language to replace
- **Heatmap Score** calculated from line quality distribution

### 📁 Real File Upload Pipeline
- **PDF** parsing via PyMuPDF (fitz)
- **DOCX** parsing via python-docx
- **TXT/MD** direct text extraction
- Drag-and-drop with progress animation
- File validation (type + size + content)
- Structured data extraction: name, email, phone, skills, education, experience

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    SmartResume AI v2                         │
├──────────────────┬──────────────────┬───────────────────────┤
│   React 18       │   Flask REST API  │   NLP Engine          │
│   (Vite)         │   (Python 3.11)   │   (Pure Python)       │
│                  │                  │                       │
│  ┌────────────┐  │  ┌────────────┐  │  ┌─────────────────┐  │
│  │ Landing    │  │  │ Auth Routes│  │  │  ats_engine.py  │  │
│  │ Dashboard  │◄─┼─►│ Resume API │  │  │  - score_*(...)  │  │
│  │ Heatmap    │  │  │ Report API │  │  │  - suggest*(...)│  │
│  │ History    │  │  │ Admin API  │◄─┼─►│  - analyze(...)  │  │
│  └────────────┘  │  └────────────┘  │  └─────────────────┘  │
│                  │                  │                       │
│  ┌────────────┐  │  ┌────────────┐  │  ┌─────────────────┐  │
│  │ Recharts   │  │  │SQLAlchemy  │  │  │ nlp_parser.py   │  │
│  │ RadarChart │  │  │SQLite/PG   │  │  │  - extract_*    │  │
│  │ AreaChart  │  │  │JWT Auth    │  │  │  - parse_resume │  │
│  └────────────┘  │  └────────────┘  │  └─────────────────┘  │
└──────────────────┴──────────────────┴───────────────────────┘
         │                  │                    │
         ▼                  ▼                    ▼
    Vercel/Netlify     Render.com          Optional Claude AI
```

---

## 📁 Project Structure

```
smart-resume-ai/
│
├── frontend/                    ← React 18 + Vite
│   ├── src/
│   │   ├── SmartResumeAI_v2.jsx ← Complete app (894 lines)
│   │   └── main.jsx
│   ├── public/
│   ├── vite.config.js
│   └── package.json
│
├── backend/                     ← Flask REST API
│   ├── backend_v2.py            ← Main Flask app (488 lines)
│   ├── ats_engine.py            ← Real NLP ATS engine (554 lines)
│   ├── nlp_parser.py            ← Resume text parser (250 lines)
│   ├── requirements.txt
│   ├── .env.example
│   └── gunicorn.conf.py
│
├── README_v2.md                 ← This file
└── render.yaml                  ← One-click Render deployment
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- Git

### 1. Clone & Install

```bash
git clone https://github.com/your-username/smart-resume-ai.git
cd smart-resume-ai

# Frontend
cd frontend && npm install

# Backend
cd ../backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Environment Setup

```bash
# backend/.env
cp .env.example .env
# Edit with your values (see .env.example)
```

### 3. Run Development Servers

```bash
# Terminal 1 — Backend (port 5000)
cd backend && flask run --port 5000

# Terminal 2 — Frontend (port 5173)
cd frontend && npm run dev
```

Open `http://localhost:5173` — the app connects to the backend automatically.

### 4. Test the NLP Engine Directly

```python
from ats_engine import analyze_resume

result = analyze_resume("""
John Doe | john@email.com | +91 9876543210
github.com/johndoe | linkedin.com/in/johndoe

EXPERIENCE
Software Engineer — Acme Corp (Jan 2022 – Present)
• Built microservices handling 100K+ daily requests
• Reduced API latency by 40% through Redis caching

SKILLS
React, TypeScript, Node.js, PostgreSQL, Docker, AWS
""", role="Full Stack Developer")

print(f"ATS Score: {result['ats_score']}/100")
print(f"Missing: {result['missing_skills']}")
print(f"Suggestions: {len(result['suggestions'])}")
```

---

## 🗄️ Database Schema

```sql
-- Users
users (id, name, email, password_hash, created_at)

-- Resumes (raw text + parsed structured data)
resumes (id, user_id, raw_text, file_name, file_type,
         word_count, parsed_data JSON, uploaded_at)

-- Analysis Results (full NLP output)
analysis_results (
  id, user_id, resume_id, target_role,
  ats_score, contact_score, skills_score,
  experience_score, education_score,
  formatting_score, keyword_score,
  role_match, hiring_probability,
  matched_skills JSON, missing_skills JSON,
  suggestions JSON, strengths JSON, weaknesses JSON,
  career_tips JSON, summary TEXT, meta_data JSON,
  created_at
)

-- JWT Blocklist (secure logout)
token_blocklist (id, jti)
```

---

## 🔌 API Reference

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/signup` | Register new user |
| `POST` | `/api/auth/login` | Login + get JWT token |
| `POST` | `/api/auth/logout` | Invalidate JWT token |
| `GET`  | `/api/auth/profile` | Get authenticated user profile |

### Resume Analysis

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/resume/upload` | Upload PDF/DOCX/TXT, get parsed data |
| `POST` | `/api/resume/analyze` | Run NLP ATS analysis |
| `POST` | `/api/resume/analyze?use_ai=true` | NLP + optional Claude enhancement |
| `GET`  | `/api/resume/history` | Get user's analysis history |
| `GET`  | `/api/resume/:id` | Get specific analysis result |

### Reports & Admin

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/report/:id` | Download TXT analysis report |
| `GET` | `/api/admin/stats` | Platform statistics |
| `GET` | `/api/health` | Service health check |

### Request Examples

```bash
# Upload + analyze a PDF resume
curl -X POST http://localhost:5000/api/resume/analyze \
  -H "Authorization: Bearer <token>" \
  -F "file=@resume.pdf" \
  -F "role=Full Stack Developer"

# Analyze pasted text
curl -X POST http://localhost:5000/api/resume/analyze \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"resume_text": "John Doe...", "role": "Data Analyst"}'
```

---

## 🧪 ATS Scoring Algorithm

```
ATS Score = Σ (category_score × weight)

┌─────────────────┬────────┬────────────────────────────────────────────┐
│ Category        │ Weight │ Factors Analyzed                           │
├─────────────────┼────────┼────────────────────────────────────────────┤
│ Technical Skills│  25%   │ Core skills + preferred + concepts matched  │
│ Experience      │  20%   │ Date ranges, job count, internship, years   │
│ Education       │  15%   │ Degree level, CGPA, CS field, institution   │
│ Contact Info    │  10%   │ Email, phone, LinkedIn, GitHub, portfolio   │
│ Projects        │  10%   │ Count, GitHub links, live demos, tech depth │
│ Formatting      │  10%   │ Word count, sections present, structure     │
│ Keywords        │  10%   │ Role keyword density (core+pref+concepts)   │
└─────────────────┴────────┴────────────────────────────────────────────┘

Bonus Scores (used in Hiring Probability calculation):
  • Action Verb Score  — 40+ strong verbs detected vs 15+ weak verbs
  • Achievement Score  — 10+ metric patterns (%, $, K+, ms, rankings)
```

---

## 🚀 Deployment

### Frontend → Vercel

```bash
cd frontend
npm run build

# Using Vercel CLI
npx vercel --prod

# Environment variables (set in Vercel dashboard)
VITE_API_BASE_URL=https://your-backend.onrender.com
```

### Backend → Render

1. Push your code to GitHub
2. Create **New Web Service** on [render.com](https://render.com)
3. Connect your GitHub repo
4. Set build and start commands:
   ```
   Build:  pip install -r requirements.txt
   Start:  gunicorn backend_v2:app
   ```
5. Add environment variables in Render dashboard
6. Done — automatic deploys on every git push

### Environment Variables

```bash
# Backend (.env)
ANTHROPIC_API_KEY=sk-ant-...        # Optional: for AI enhancement
JWT_SECRET_KEY=your-256-bit-secret  # Required: change in production
DATABASE_URL=sqlite:///resume.db    # SQLite default; use PostgreSQL for prod
CORS_ORIGINS=https://your-app.vercel.app
FLASK_ENV=production

# Frontend (.env.local)
VITE_API_BASE_URL=http://localhost:5000
```

---

## 📊 Performance & Scalability

| Metric | Value |
|---|---|
| Analysis Speed | < 200ms (NLP engine, no API call) |
| File Support | PDF · DOCX · TXT up to 5MB |
| Concurrent Users | Scales with Gunicorn workers |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Caching | Add Redis for session/result caching |

---

## 🛡️ Security Features

- **JWT Authentication** with token blocklist (secure logout)
- **bcrypt** password hashing (auto-salted)
- **File validation** — type, size, and content checks
- **CORS** — configurable allowed origins
- **Input sanitization** — SQL injection protected via SQLAlchemy ORM
- **Rate limiting** — add `flask-limiter` for production hardening
- **Environment variables** — no secrets in source code

---

## 🤝 Contributing

```bash
# Fork → clone → branch → commit → PR
git checkout -b feat/your-feature
git commit -m "feat: add awesome feature"
git push origin feat/your-feature
```

---

## 📄 License

MIT — free for personal and commercial use.

---

<div align="center">

**Built with 🧠 Real NLP · Not just another GPT wrapper**

*This project demonstrates full-stack engineering, NLP implementation,*  
*production architecture, and modern UI/UX — portfolio-ready.*

</div>
