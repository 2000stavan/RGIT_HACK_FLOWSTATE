# Project Hook Architect — Tech Stack

> Exact dependencies, versions, and justifications for every layer

---

## Backend

| Package | Version | Purpose |
|---------|---------|---------|
| **Python** | 3.11+ | Runtime — best ML ecosystem, async support |
| **FastAPI** | 0.110+ | REST API framework — async, auto-docs, fast |
| **uvicorn** | 0.27+ | ASGI server for FastAPI |
| **python-multipart** | 0.0.9+ | File upload handling |

## Video & Audio Processing

| Package | Version | Purpose |
|---------|---------|---------|
| **ffmpeg-python** | 0.2.0 | Python wrapper for FFmpeg — extract audio/video streams |
| **FFmpeg** (system) | 6.0+ | Core media processing engine (must be installed) |
| **librosa** | 0.10.1+ | Audio feature extraction: RMS energy, pitch (pyin), tempo, spectral centroid, zero-crossing rate |
| **soundfile** | 0.12+ | Audio I/O backend for librosa |
| **opencv-python-headless** | 4.9+ | Frame extraction, frame differencing, scene detection, edge detection (headless = no GUI needed) |
| **numpy** | 1.26+ | Numerical operations across all analyzers |

## Speech & NLP

| Package | Version | Purpose |
|---------|---------|---------|
| **openai-whisper** | latest | Speech-to-text with word-level timestamps — transcription for semantic analysis |
| **torch** | 2.1+ | Whisper dependency — GPU accelerated if available, CPU fallback |
| **sentence-transformers** | 2.3+ | Semantic similarity scoring — detect repetitive speech content |

## AI / LLM (Recommendations)

| Package | Version | Purpose |
|---------|---------|---------|
| **google-generativeai** | 0.4+ | Gemini API — powers the AI Coach and natural-language recommendation generation |

## Data & Storage

| Package | Version | Purpose |
|---------|---------|---------|
| **sqlite3** | (built-in) | Lightweight DB for video metadata, analysis results, historical benchmarks |
| **pydantic** | 2.6+ | Data validation and serialization (comes with FastAPI) |

## Frontend

| Package | Version | Purpose |
|---------|---------|---------|
| **Node.js** | 20 LTS | JavaScript runtime |
| **Vite** | 5.x | Build tool — fast HMR, optimized builds |
| **React** | 18.x | UI component framework |
| **Recharts** | 2.12+ | Heatmap, line charts, area charts for timeline visualization |
| **wavesurfer.js** | 7.x | Audio waveform visualization synced to video |
| **react-player** | 2.14+ | Video player with programmatic seek/sync |
| **Framer Motion** | 11.x | Smooth animations for heartbeat pulse, transitions, micro-interactions |
| **Lucide React** | 0.344+ | Icon library |

## Frontend Styling

| Package | Version | Purpose |
|---------|---------|---------|
| **Tailwind CSS** | 3.4+ | Utility-first CSS framework — rapid prototyping, consistent design |
| **@tailwindcss/typography** | 0.5+ | Beautiful typographic defaults |
| **Google Fonts (Inter)** | — | Modern, clean typography |

---

## System Dependencies (Must Be Installed)

```bash
# macOS
brew install ffmpeg python@3.11 node

# Ubuntu/Debian
sudo apt install ffmpeg python3.11 nodejs npm
```

---

## Project Structure

```
hook-architect/
├── backend/
│   ├── main.py                 # FastAPI app entry point
│   ├── requirements.txt        # Python dependencies
│   ├── analyzers/
│   │   ├── audio_analyzer.py   # librosa + Whisper pipeline
│   │   ├── visual_analyzer.py  # OpenCV frame analysis
│   │   └── attention_engine.py # Cross-modal fusion + scoring
│   ├── recommender/
│   │   └── recommender.py      # Recommendation generation
│   ├── models/
│   │   └── schemas.py          # Pydantic models
│   └── db/
│       └── database.py         # SQLite operations
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css           # Design system
│   │   ├── components/
│   │   │   ├── VideoPlayer.jsx
│   │   │   ├── TimelineHeatmap.jsx
│   │   │   ├── HeartbeatOverlay.jsx
│   │   │   ├── TrafficLightView.jsx
│   │   │   ├── RecommendationCards.jsx
│   │   │   ├── DrillDownPanel.jsx
│   │   │   └── UploadZone.jsx
│   │   └── utils/
│   │       └── api.js          # Backend API calls
│   └── public/
└── README.md
```

---

## Key Technical Decisions

| Decision | Rationale |
|----------|-----------|
| **Whisper over Google Speech API** | Runs locally, no API costs, word-level timestamps built in |
| **OpenCV headless** | No GUI dependencies — works in any server/container |
| **Vite over Next.js** | Simpler for single-page hackathon app, faster build times |
| **Recharts over D3.js** | React-native, easier to build interactive charts quickly |
| **SQLite over Postgres** | Zero config for hackathon — single file database |
| **Tailwind CSS** | Rapid utility-first styling — perfect for hackathon speed with consistent design system |
| **wavesurfer.js** | Best-in-class audio waveform rendering, already supports React |
| **Framer Motion** | Production-quality animations with minimal code |
