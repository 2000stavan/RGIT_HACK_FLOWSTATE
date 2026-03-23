# Onboarding Prompts — Project Hook Architect

> Copy-paste these EXACTLY to your AI assistant to start building.
> Each prompt tells the AI what to build, what files to touch, and what NOT to touch.

---

## 🟩 Prompt for YASH (Audio Analyzer)

```
I am working on a hackathon project called "Hook Architect" — a multi-modal attention intelligence system for video content retention.

My role: I build the AUDIO ANALYSIS pipeline. I own exactly two files:
- backend/analyzers/audio_analyzer.py
- backend/utils/audio_utils.py

DO NOT create or edit any other files. Those belong to my teammates.

Read the following files from the repo to understand the full project and my exact tasks:
1. project.md — master reference for all 26 features
2. implement-yash.md — my detailed implementation plan with exact code to build
3. techstack.md — exact packages and versions
4. git-structure.md — git workflow (I push FIRST at every sync)
5. tasks-yash.md — my Phase 1 to 4 granular checklist (mark [x] as I complete subtasks)

Start with Phase 1 (Hours 0-8): Build the core audio analyzer using librosa.
My function signature must be:
  def analyze_audio(audio_path: str, sr: int = 16000) -> list[AudioFrame]

Import AudioFrame from: from models.schemas import AudioFrame

The AudioFrame schema is:
  timestamp: float, energy: float (0-1), pitch_mean: float, pitch_var: float,
  speech_pace: float, is_silence: bool, transcript: str = "", semantic_novelty: float = 0.0

The file `backend/analyzers/audio_analyzer.py` has already been created for you with function stubs and TODOs. Open it, read it, and fill out the code! Follow implement-yash.md Phase 1 exactly.
```

---

## 🟧 Prompt for PIYUSH (Visual Analyzer + Benchmarker)

```
I am working on a hackathon project called "Hook Architect" — a multi-modal attention intelligence system for video content retention.

My role: I build the VISUAL ANALYSIS pipeline and BENCHMARKING engine. I own exactly four files:
- backend/analyzers/visual_analyzer.py
- backend/analyzers/benchmarker.py
- backend/db/database.py
- backend/utils/video_utils.py

DO NOT create or edit any other files. Those belong to my teammates.

Read the following files from the repo to understand the full project and my exact tasks:
1. project.md — master reference for all 26 features
2. implement-piyush.md — my detailed implementation plan with exact code to build
3. techstack.md — exact packages and versions
4. git-structure.md — git workflow (I push SECOND at every sync, after Yash)
5. tasks-piyush.md — my Phase 1 to 4 granular checklist (mark [x] as I complete subtasks)

Start with Phase 1 (Hours 0-8): Build the core visual analyzer using OpenCV.
My function signature must be:
  def analyze_visual(video_path: str, fps_sample: int = 2) -> list[VisualFrame]

Import VisualFrame from: from models.schemas import VisualFrame

The VisualFrame schema is:
  timestamp: float, motion_density: float (0-1), scene_change: bool,
  visual_complexity: float (0-1), dominant_color: str = ""

The file `backend/analyzers/visual_analyzer.py` has already been created for you with function stubs and TODOs. Open it, read it, and fill out the code! Follow implement-piyush.md Phase 1 exactly.
```

---

## 🟪 Prompt for AMIT (Frontend)

```
I am working on a hackathon project called "Hook Architect" — a multi-modal attention intelligence system for video content retention.

My role: I build the ENTIRE FRONTEND. I own the entire frontend/ directory.
DO NOT create or edit any backend files. Those belong to my teammates.

Read the following files from the repo to understand the full project and my exact tasks:
1. project.md — master reference for all 26 features
2. implement-amit.md — my detailed implementation plan with exact code and component specs
3. frontend.md — page-wise features, all 12 API endpoints with full request/response JSON
4. techstack.md — exact packages and versions
5. git-structure.md — git workflow (I push LAST at every sync, after Stavan)
6. tasks-amit.md — my Phase 1 to 4 granular checklist (mark [x] as I complete subtasks)

Tech stack: Vite 5 + React 18 + Tailwind CSS 3.4 + Recharts + react-player + wavesurfer.js + Framer Motion + Lucide React + axios

Design: Dark mode premium (bg: #0f0f14, surface: #1a1a24, accent: #6366f1). Font: Inter.

Start with Phase 1 (Hours 0-8):
1. Scaffold Vite + React + Tailwind (✅ ALREADY DONE FOR YOU)
2. Build UploadZone.jsx (drag-and-drop video upload)
3. Build VideoPlayer.jsx (synced playback with react-player)
4. Build TimelineHeatmap.jsx (color-coded engagement bar)
5. Build api.js (✅ ALREADY DONE FOR YOU — 12 endpoints ready)

The backend runs at http://localhost:8000. Upload endpoint: POST /api/analyze (multipart form data).

The frontend scaffold and all configuration files (Vite, Tailwind) are already created for you in the frontend/ folder! Open `frontend/src/App.jsx` and start building the components. Follow implement-amit.md Phase 1 exactly.
```

---

## 🟦 Prompt for STAVAN (You — for reference)

```
I am the project lead for "Hook Architect" — a multi-modal attention intelligence system for video content retention.

My role: I build the FastAPI backend, cross-modal attention engine, recommendation engine, and all shared schemas. I own:
- backend/main.py
- backend/analyzers/attention_engine.py
- backend/recommender/recommender.py
- backend/models/schemas.py
- backend/requirements.txt
- README.md

Read the following files from the repo:
1. project.md — master reference for all 26 features
2. implement-stavan.md — my detailed implementation plan
3. techstack.md — packages and versions
4. git-structure.md — git workflow (I push THIRD at every sync)
5. tasks-stavan.md — my Phase 1 to 4 granular checklist (mark [x] as I complete subtasks)

Start with Phase 1: The FastAPI scaffold (main.py), schemas.py, and requirements.txt are already created for you! Open them, review the TODO markers, and start implementing Phase 1 features.

The file structure is already set up. Do not create new files unless absolutely necessary. Follow implement-stavan.md Phase 1 exactly.
```

---

## ⚠️ Rules to Tell Everyone

1. **Only edit YOUR files** — never touch anyone else's files
2. **Use your own branch** — `yash/audio`, `piyush/visual`, `amit/frontend`
3. **Read `project.md` first** — it has every feature explained in detail
4. **Read your `implement-{name}.md`** — it has exact code to write
5. **Push order at every sync (hour 8, 14, 20, 24):** Yash → Piyush → Stavan → Amit
6. **If you need a new schema**, tell Stavan — he owns `schemas.py`
