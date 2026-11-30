# GitGuard — AI-Powered GitHub Project Similarity Checker

**GitGuard** is an automated developer-verification tool designed specifically for buildathon and hackathon organizers. It solves a critical integrity challenge: **verifying whether a participant has already built or published a project similar to their current buildathon submission**.

Organizers only need to provide the participant's **GitHub username** and the **submitted project title and description**. GitGuard automatically audits the participant's public GitHub portfolio, computes multi-dimensional similarity, and generates evidence-backed reports for judging panels.

---

## 🎯 Key Features

- **Automated Public Repository Discovery**: Traverses the participant's GitHub portfolio with automatic pagination, ignoring boilerplate forks and vendor code.
- **Multi-Method Similarity Engine**:
  - **Semantic Text Alignment (35%)**: Evaluates deep semantic similarity between the submitted abstract and repository README documentation / descriptions using dense embeddings and n-gram vectorization.
  - **Technology Stack Overlap (25%)**: Extracts and compares programming languages, frameworks, libraries, and tooling across both projects.
  - **Feature & Capability Matching (25%)**: Cross-references functional capabilities (e.g., authentication, IPFS storage, smart contracts, OCR, real-time chat).
  - **Code & Structural Architecture (15%)**: Inspects file tree hierarchies, directory naming conventions, and file extensions.
- **Timeline & Commit Audit**: Flags repositories created or committed to months or years before the buildathon kickoff date.
- **Human-in-the-Loop Review**: Scores are calibrated as *potential match alerts* rather than automated accusations of plagiarism. Every match includes transparent dimensional breakdowns and flag reasons.
- **Interactive Side-by-Side Comparison**: Review the submitted buildathon proposal directly adjacent to the existing repository's README, sample files, and commit timestamps.
- **Exportable Audit Reports**: Download audit findings in **Markdown (`.md`)**, **JSON (`.json`)**, or browser print/PDF views.
- **Interactive Demo Mode**: Includes 3 pre-packaged realistic buildathon submissions (`MediChain`, `EcoTrack`, `BioSynthetica`) for instant evaluation without hitting GitHub API limits.

---

## 🛠️ Architecture & Tech Stack

| Layer | Technology | Details |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite, TypeScript | Dark-themed developer SaaS dashboard, Lucide icons, Tailwind CSS |
| **Backend** | Python 3.10+, FastAPI | High-performance asynchronous REST API, Pydantic v2 |
| **Similarity Engine** | Scikit-Learn, NumPy, SciPy, Sentence-Transformers | Dual-tier dense semantic embeddings + sublinear TF-IDF vector space model |
| **GitHub Integration** | GitHub REST API v3, `httpx` | Rate-limit tracking, pagination, base64 README decoding, git trees |

---

## 📂 Project Structure

```
MOSIP/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                # FastAPI endpoints, CORS, report caching
│   │   ├── config.py              # Environment settings & configurable weights
│   │   ├── models.py              # Pydantic data schemas
│   │   ├── github_client.py       # Asynchronous GitHub REST API client
│   │   ├── similarity_engine.py   # Multi-dimensional similarity scoring engine
│   │   ├── demo_data.py           # Pre-packaged buildathon demo scenarios
│   │   └── report_generator.py    # Markdown & printable report exporter
│   ├── tests/
│   │   └── test_similarity.py     # Similarity engine unit tests
│   ├── requirements.txt
│   ├── .env
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx             # Header with rate-limit & status badges
│   │   │   ├── Hero.tsx               # Product overview & feature highlights
│   │   │   ├── AnalysisForm.tsx       # Username verification & project inputs
│   │   │   ├── ScanProgress.tsx       # Animated multi-stage scanning visualizer
│   │   │   ├── MetricsOverview.tsx    # 4 KPI cards & risk summary
│   │   │   ├── RepoCard.tsx           # Repository match card with dimension bars
│   │   │   ├── DetailModal.tsx        # Side-by-side comparison modal
│   │   │   ├── ReportDownloadModal.tsx# Markdown/JSON/Print export modal
│   │   │   └── DemoSelector.tsx       # Pre-configured scenario selector
│   │   ├── services/
│   │   │   └── api.ts                 # Axios API service
│   │   ├── types/
│   │   │   └── index.ts               # TypeScript interfaces
│   │   ├── App.tsx                    # Main dashboard application
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
└── README.md
```

---

## ⚙️ Environment Variables & Configuration

### Backend (`backend/.env`)

```env
# Server Binding
HOST=0.0.0.0
PORT=8000
ENVIRONMENT=development

# Optional: GitHub Personal Access Token
# Unauthenticated GitHub requests have a rate limit of 60 requests/hour.
# Providing a token increases your rate limit to 5,000 requests/hour.
GITHUB_TOKEN=

# Model & Engine Weights (Sum must equal 1.0)
WEIGHT_SEMANTIC=0.35
WEIGHT_TECH_OVERLAP=0.25
WEIGHT_FEATURE_OVERLAP=0.25
WEIGHT_CODE_STRUCTURE=0.15

# Sentence Transformers
USE_TRANSFORMERS=true
TRANSFORMER_MODEL=all-MiniLM-L6-v2
```

---

## 🚀 Getting Started

### 1. Start the Backend API

```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

- API Base: `http://localhost:8000`
- Health Check: `http://localhost:8000/health`
- Swagger Documentation: `http://localhost:8000/docs`

### 2. Start the Frontend Dashboard

```powershell
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 5173
```

- Frontend Dashboard: `http://localhost:5173/`

---

## 🧪 Testing the Similarity Engine

Run the automated test suite verifying both high-similarity and low-similarity scenarios:

```powershell
python backend/tests/test_similarity.py
```

Expected output:
```text
High Overlap Score: 69.4% | Risk: HIGH
Low Overlap Score: 0.2% | Risk: LOW
 All similarity engine tests passed!
```

---

## 🛡️ Buildathon Review Guidelines

1. **Never Disqualify Automatically**: High similarity scores indicate that a project warrants human verification by the organizing committee.
2. **Review Commit Timestamps**: If a repository was created months prior to the buildathon kickoff date, inspect whether the commits during the hackathon represent substantial new development.
3. **Account for Common Boilerplates**: Standard library templates (e.g., `create-react-app`, Hardhat boilerplates) will share structural similarities without implying copied business logic. GitGuard isolates functional features from standard dependencies.

---

## 🚀 Deployment Guide

### Recommended Architecture
- **Frontend**: Deploy on **Vercel** (Global edge CDN, instant preview deployments, automatic SSL).
- **Backend**: Deploy on **Render**, **Railway**, or **Google Cloud Run** (Docker containerized, persistent memory, handles long-running GitHub analysis and heavy ML packages without serverless timeout limits).

---

### 1. Deploying the Frontend on Vercel

1. Push your repository to GitHub.
2. In the [Vercel Dashboard](https://vercel.com/new), click **"Add New Project"** and select this repository.
3. In **Configure Project**:
   - **Framework Preset**: `Vite`
   - **Root Directory**: Click `Edit` and select `frontend`
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: `dist` (auto-detected)
4. Under **Environment Variables**, add:
   - `VITE_API_URL`: Your deployed backend URL (e.g., `https://gitguard-backend.onrender.com` or `https://gitguard-api.run.app`).
5. Click **Deploy**. Vercel will build and deploy the React application with SPA routing rules configured in `frontend/vercel.json`.

---

### 2. Deploying the Backend (Render / Cloud Run / Railway)

#### Option A: Render (Free & Fast)
1. In the [Render Dashboard](https://dashboard.render.com), click **"New +"** → **"Web Service"**.
2. Connect your repository.
3. Configure settings:
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3` (or `Docker` using `backend/Dockerfile`)
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Set Environment Variables:
   - `GITHUB_TOKEN`: (Optional) Your personal access token.
   - `GEMINI_API_KEY`: (Optional) Your Google Gemini API key.
   - `GEMINI_MODEL`: `gemini-2.5-flash`
5. Click **Create Web Service**. Copy the generated URL (e.g., `https://gitguard-backend.onrender.com`) and paste it as `VITE_API_URL` in your Vercel project settings.

#### Option B: Google Cloud Run (Container)
Use the included `backend/Dockerfile`:
```bash
cd backend
gcloud run deploy gitguard-backend \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_MODEL=gemini-2.5-flash
```

