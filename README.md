# 🎬 Hook Architect

**Multi-modal Attention Intelligence System for Video Content Retention**

Hook Architect analyzes uploaded videos using audio signal processing, visual activity tracking, and cross-modal attention fusion to give creators actionable, second-by-second feedback on how to improve engagement.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     FRONTEND (React + Vite)                     │
│  UploadZone → VideoPlayer → TimelineHeatmap → HeartbeatOverlay  │
│  RecommendationCards │ TrafficLight │ CoachPanel │ RetentionCurve│
│                         api.js (12 endpoints)                   │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP / JSON
┌────────────────────────────▼────────────────────────────────────┐
│                     BACKEND (FastAPI)                            │
│  main.py — Pipeline Orchestrator                                │
│  ┌──────────────┐  ┌───────────────┐  ┌──────────────────────┐  │
│  │audio_analyzer│  │visual_analyzer│  │  attention_engine    │  │
│  │(Yash)        │  │(Piyush)       │  │  (Stavan)            │  │
│  │librosa+Whisper│  │OpenCV+Canny  │  │  Fusion + Smells     │  │
│  └──────────────┘  └───────────────┘  └──────────────────────┘  │
│  ┌──────────────┐  ┌───────────────┐  ┌──────────────────────┐  │
│  │ recommender  │  │  benchmarker  │  │     database.py      │  │
│  │ (Stavan)     │  │ (Piyush)      │  │     (Piyush)         │  │
│  │ AI Coach+Fix │  │ DNA+Momentum  │  │     SQLite           │  │
│  └──────────────┘  └───────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Python 3.10+**
- **Node.js 18+**
- **FFmpeg** — `brew install ffmpeg` (macOS)
- **Git**

### Backend Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Optional: AI Coach uses Gemini (works without it via fallback)
export GEMINI_API_KEY=your-google-ai-key

# Start the server
uvicorn main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

### Verify

```bash
curl http://localhost:8000/api/health
# → {"status":"healthy","version":"1.0.0","videos_analyzed":0}
```

---

## 📡 API Endpoints

| Method | Endpoint | Description | Status |
|--------|----------|-------------|--------|
| `POST` | `/api/analyze` | Upload video → full analysis | ✅ Live |
| `GET` | `/api/results/{id}` | Get analysis result | ✅ Live |
| `GET` | `/api/results/{id}/recommendations` | Get recommendations only | ✅ Live |
| `POST` | `/api/coach/{id}` | AI coaching narrative | ✅ Live |
| `GET` | `/api/benchmark/{id}` | Historical comparison | ✅ Live |
| `GET` | `/api/momentum/{id}` | Pacing tracker | ✅ Live |
| `GET` | `/api/retention/{id}` | Predicted retention curve | ✅ Live |
| `GET` | `/api/health` | Health check | ✅ Live |
| `POST` | `/api/compare` | Compare two videos | 🔜 |
| `POST` | `/api/ab-test` | A/B test clips | 🔜 |
| `POST` | `/api/analyze-url` | Analyze from URL | 🔜 |
| `GET` | `/api/auto-edit/{id}` | Auto-edit suggestions | 🔜 |

---

## 🔑 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Optional | Google AI API key for AI Coach. Falls back to rule-based coaching if not set. |

---

## 🎯 Feature List (26 Features)

### Audio Analysis (Yash)
- **F1** Audio Energy Pulse — per-second RMS energy
- **F2** Semantic Repetition Detection — sentence-transformers novelty scoring
- **F3** Vocal Dynamics — pitch mean/variance + speech pace via Whisper ASR

### Visual Analysis (Piyush)
- **F4** Visual Activity Pulse — motion density via frame differencing
- **F5** Static Frame Detection — flags 10+ second motion lulls
- **F6** Scene Change Mapper — histogram correlation scene cuts

### Attention Engine (Stavan)
- **F7** Cross-Modal Excitement Index — fused 0-100 engagement score
- **F8** Content Smell Catalog — 6 named anti-patterns detected automatically
- **F9** Heartbeat Zones — flatline / mismatch / sync classification

### Recommendation Engine (Stavan)
- **F16** Timestamped Fix Suggestions — dead air diagnosis with actionable fixes
- **F17** "What's Working" Mode — top 20% peak moments highlighted
- **F18** "Build from Best Moment" — restructure suggestion
- **F19** AI Video Coach — Gemini-powered coaching narrative

### Benchmarking (Piyush)
- **F20** Historical Benchmarking — relative score + percentile
- **F21** Content DNA Profiling — fingerprint comparison
- **F22** Momentum Tracker — cricket run-rate pacing
- **F23** Predictive Retention Curve — simulated viewer dropoff

### Frontend (Amit)
- **F10** Upload Zone with drag-and-drop
- **F11** Synced Video Player + Timeline Heatmap
- **F12** Heartbeat Overlay (audio pulse vs visual pulse)
- **F13** Recommendation Cards with severity colors
- **F14** Traffic Light View
- **F15** Content Vitals Dashboard
- **F24-F26** A/B Test, Viral Analyzer, Auto-Edit panels (UI shells)

---

## 👥 Team

| Member | Role | Branch | Key Files |
|--------|------|--------|-----------|
| **Stavan** | Backend Core, Attention Engine, Recommender | `stavan/core` | `main.py`, `attention_engine.py`, `recommender.py`, `schemas.py` |
| **Yash** | Audio Analysis Pipeline | `yash/audio` | `audio_analyzer.py` |
| **Piyush** | Visual Analysis, Benchmarking, Database | `piyush/visual` | `visual_analyzer.py`, `benchmarker.py`, `database.py` |
| **Amit** | Frontend UI | `amit/frontend` | `App.jsx`, 17 components, `api.js` |

---

## 📁 Project Structure

```
hook-architect/
├── backend/
│   ├── main.py                    # FastAPI app + pipeline orchestrator
│   ├── requirements.txt           # Python dependencies
│   ├── models/
│   │   └── schemas.py             # Pydantic data models (shared)
│   ├── analyzers/
│   │   ├── audio_analyzer.py      # Yash — librosa + Whisper
│   │   ├── visual_analyzer.py     # Piyush — OpenCV
│   │   ├── attention_engine.py    # Stavan — fusion + smells
│   │   └── benchmarker.py         # Piyush — DNA + momentum
│   ├── recommender/
│   │   └── recommender.py         # Stavan — fixes + coach
│   └── db/
│       └── database.py            # Piyush — SQLite
├── frontend/
│   ├── src/
│   │   ├── App.jsx                # Main application
│   │   ├── main.jsx               # Entry point
│   │   ├── index.css              # Global styles
│   │   ├── utils/
│   │   │   └── api.js             # API client (12 endpoints)
│   │   └── components/
│   │       ├── UploadZone.jsx
│   │       ├── VideoPlayer.jsx
│   │       ├── TimelineHeatmap.jsx
│   │       ├── HeartbeatOverlay.jsx
│   │       ├── RecommendationCards.jsx
│   │       ├── ScoreOverview.jsx
│   │       ├── TrafficLightView.jsx
│   │       ├── ContentVitalsDashboard.jsx
│   │       ├── CoachPanel.jsx
│   │       ├── BenchmarkPanel.jsx
│   │       ├── MomentumChart.jsx
│   │       ├── RetentionCurve.jsx
│   │       ├── DrillDownPanel.jsx
│   │       ├── ABTestPanel.jsx
│   │       ├── ViralAnalyzer.jsx
│   │       └── AutoEditPanel.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## 🛡️ Error Handling

- **File validation**: Only `.mp4`, `.mov`, `.avi`, `.mkv`, `.webm`, `.flv`, `.wmv` accepted
- **Size limit**: 500 MB max
- **Global error handler**: All unhandled exceptions return clean JSON errors
- **Graceful degradation**: If audio or visual analyzer fails, the other still runs
- **AI Coach fallback**: Works without Gemini API key using rule-based coaching

---

## 📜 License

Built for RGIT Hackathon 2026.
