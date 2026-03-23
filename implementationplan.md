# Project Hook Architect — Team Implementation Plan

> 4-Member Division: **Stavan** · **Yash** · **Piyush** · **Amit**
> Goal: Zero git conflicts through strict file ownership

---

## Team Roles & File Ownership

Each member OWNS specific files. **Only the owner edits their files.** This eliminates merge conflicts entirely.

### 🟦 Stavan — Project Lead + Cross-Modal Engine + Recommendation Engine
**Owns:**
```
backend/main.py                      # FastAPI app, routes, CORS
backend/analyzers/attention_engine.py # Cross-modal fusion + scoring
backend/recommender/recommender.py    # Recommendation generation
backend/models/schemas.py             # Pydantic models (shared schemas)
backend/requirements.txt
README.md
```

**Features Responsible For:**
| # | Feature | Priority |
|---|---------|----------|
| F7 | Content Heartbeat Monitor | 🔴 Must |
| F8 | Excitement Index (0-100) | 🔴 Must |
| F9 | Engagement Mismatch Detector | 🟡 Should |
| F10 | Content Smell Catalog | 🟢 Nice |
| F11 | Auto-Segmentation: Highlights vs Dead Air | 🔴 Must |
| F16 | Timestamped Fix Suggestions | 🔴 Must |
| F17 | "What's Working" Mode | 🟡 Should |
| F18 | "Build from the Best Moment" | 🟡 Should |
| F19 | AI Video Coach (Gemini) | 🟢 Nice |

---

### 🟩 Yash — Audio Signal Analyzer + Speech/NLP Pipeline
**Owns:**
```
backend/analyzers/audio_analyzer.py   # librosa + Whisper + semantic
backend/utils/audio_utils.py          # Audio helper functions
```

**Features Responsible For:**
| # | Feature | Priority |
|---|---------|----------|
| F1 | Audio Energy Pulse | 🔴 Must |
| F2 | Semantic Speech Analysis (Whisper + NLP) | 🟡 Should |
| F3 | Vocal Dynamics Scoring | 🔴 Must |

---

### 🟧 Piyush — Visual Activity Analyzer + Benchmarking Engine
**Owns:**
```
backend/analyzers/visual_analyzer.py  # OpenCV frame analysis
backend/analyzers/benchmarker.py      # Historical comparison engine
backend/db/database.py                # SQLite operations
backend/utils/video_utils.py          # Video helper functions
```

**Features Responsible For:**
| # | Feature | Priority |
|---|---------|----------|
| F4 | Visual Activity Pulse | 🔴 Must |
| F5 | Static Frame Detection | 🟡 Should |
| F6 | Scene Change Frequency Mapper | 🔴 Must |
| F20 | Historical Trend Benchmarking | 🟡 Should |
| F21 | Content DNA Profiling | 🟢 Nice |
| F22 | Momentum Tracker | 🟢 Nice |
| F23 | Predictive Retention Curve | 🟢 Nice |

---

### 🟪 Amit — Frontend (Full UI)
**Owns:**
```
frontend/                             # ENTIRE frontend directory
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── index.html
├── src/
│   ├── App.jsx
│   ├── index.css
│   ├── components/
│   │   ├── VideoPlayer.jsx
│   │   ├── TimelineHeatmap.jsx
│   │   ├── HeartbeatOverlay.jsx
│   │   ├── TrafficLightView.jsx
│   │   ├── RecommendationCards.jsx
│   │   ├── DrillDownPanel.jsx
│   │   ├── ContentVitalsDashboard.jsx
│   │   └── UploadZone.jsx
│   └── utils/
│       └── api.js
└── public/
```

**Features Responsible For:**
| # | Feature | Priority |
|---|---------|----------|
| F12 | Attention Heatmap Timeline | 🔴 Must |
| F13 | Traffic Light Mode | 🟡 Should |
| F14 | Content Vitals Dashboard | 🟡 Should |
| F15 | Per-Second Drill-Down | 🟢 Nice |
| F24 | A/B Hook Testing UI | 🟢 Nice |
| F25 | "Learn Why This Went Viral" UI | 🟢 Nice |
| F26 | Auto-Edit Suggestions UI | 🟢 Nice |

---

## Phase-Wise Schedule

### 🔴 Phase 1: Core Foundation (Hours 0-8)

| Member | Task | Hours | Output |
|--------|------|-------|--------|
| **Stavan** | Project scaffold: FastAPI app, routes, schemas, CORS, FFmpeg splitter | 0-2 | `main.py`, `schemas.py`, `requirements.txt` |
| **Stavan** | Attention Engine: cross-modal fusion, Excitement Index scoring | 2-6 | `attention_engine.py` |
| **Stavan** | Auto-segmentation: Highlight vs Dead Air | 6-8 | `attention_engine.py` (continued) |
| **Yash** | Audio Analyzer: librosa pipeline (RMS energy, pitch, tempo, per-second) | 0-4 | `audio_analyzer.py` |
| **Yash** | Vocal Dynamics Scoring + audio utils | 4-8 | `audio_analyzer.py`, `audio_utils.py` |
| **Piyush** | Visual Analyzer: OpenCV frame extraction, frame differencing, motion density | 0-4 | `visual_analyzer.py` |
| **Piyush** | Scene Change Frequency + SQLite database setup | 4-8 | `visual_analyzer.py`, `database.py` |
| **Amit** | Vite + React + Tailwind scaffold | 0-2 | Full `frontend/` scaffold |
| **Amit** | UploadZone + VideoPlayer components | 2-5 | `UploadZone.jsx`, `VideoPlayer.jsx` |
| **Amit** | TimelineHeatmap (basic version with mock data) | 5-8 | `TimelineHeatmap.jsx`, `api.js` |

**Phase 1 Git Sync @ Hour 8** — see Git Workflow below.

---

### 🟡 Phase 2: Integration + Differentiation (Hours 8-14)

| Member | Task | Hours | Output |
|--------|------|-------|--------|
| **Stavan** | Content Heartbeat Monitor (dual-pulse logic) | 8-10 | `attention_engine.py` |
| **Stavan** | Recommendation Engine: timestamped suggestions | 10-14 | `recommender.py` |
| **Yash** | Whisper speech-to-text integration | 8-11 | `audio_analyzer.py` |
| **Yash** | Semantic repetition detection (sentence-transformers) | 11-14 | `audio_analyzer.py` |
| **Piyush** | Static Frame Detection + Visual Complexity scoring | 8-10 | `visual_analyzer.py` |
| **Piyush** | Historical Trend Benchmarking engine | 10-14 | `benchmarker.py` |
| **Amit** | Connect frontend to real API (replace mock data) | 8-10 | `api.js`, all components |
| **Amit** | HeartbeatOverlay animation + RecommendationCards | 10-14 | `HeartbeatOverlay.jsx`, `RecommendationCards.jsx` |

**Phase 2 Git Sync @ Hour 14** — see Git Workflow below.

---

### 🟢 Phase 3: Wow Factor (Hours 14-20)

| Member | Task | Hours | Output |
|--------|------|-------|--------|
| **Stavan** | Engagement Mismatch Detector | 14-15 | `attention_engine.py` |
| **Stavan** | Content Smell Catalog (rule-based patterns) | 15-17 | `attention_engine.py` |
| **Stavan** | "What's Working" Mode + "Build from Best Moment" | 17-20 | `recommender.py` |
| **Yash** | Fine-tune audio weights + edge case handling | 14-16 | `audio_analyzer.py` |
| **Yash** | AI Coach: Gemini prompt engineering for recommendations | 16-20 | `audio_analyzer.py` (Gemini util) |
| **Piyush** | Content DNA Profiling | 14-17 | `benchmarker.py` |
| **Piyush** | Momentum Tracker + Predictive Retention Curve | 17-20 | `benchmarker.py` |
| **Amit** | Traffic Light View | 14-16 | `TrafficLightView.jsx` |
| **Amit** | Content Vitals Dashboard (tri-layer) | 16-18 | `ContentVitalsDashboard.jsx` |
| **Amit** | DrillDownPanel (per-second breakdown) | 18-20 | `DrillDownPanel.jsx` |

**Phase 3 Git Sync @ Hour 20** — see Git Workflow below.

---

### 🎯 Phase 4: Polish & Pitch (Hours 20-24)

| Member | Task | Hours | Output |
|--------|------|-------|--------|
| **Stavan** | End-to-end testing, bug fixes, API polish | 20-22 | All owned files |
| **Stavan** | README + demo script prep | 22-24 | `README.md` |
| **Yash** | Audio edge cases, test with diverse videos | 20-22 | `audio_analyzer.py` |
| **Yash** | Help Stavan with integration testing | 22-24 | — |
| **Piyush** | Visual edge cases, test with diverse videos | 20-22 | `visual_analyzer.py` |
| **Piyush** | Help Stavan with integration testing | 22-24 | — |
| **Amit** | Dark mode polish, animations, responsive design | 20-22 | All frontend files |
| **Amit** | Final UI tweaks, loading states, error handling | 22-24 | All frontend files |

**Final Git Sync @ Hour 24** — see Git Workflow below.

---

## Git Workflow — Zero Conflict Protocol

### Branch Strategy

```
main (protected)
  ├── stavan/core        ← Stavan works here
  ├── yash/audio         ← Yash works here
  ├── piyush/visual      ← Piyush works here
  └── amit/frontend      ← Amit works here
```

### Initial Setup (Hour 0)

**Stavan does first (creates the scaffold):**
```bash
# Stavan creates project structure and pushes to main
git init
git add .
git commit -m "chore: project scaffold"
git push origin main

# Stavan creates his branch
git checkout -b stavan/core
```

**Then everyone else (after Stavan's scaffold push):**
```bash
git pull origin main
git checkout -b <your-branch-name>
# yash/audio, piyush/visual, amit/frontend
```

---

### Phase Sync Protocol (Repeat at Hour 8, 14, 20, 24)

**Exact order — follow this STRICTLY:**

```
STEP 1: Yash pushes + merges (no conflicts — only touches audio files)
STEP 2: Piyush pushes + merges (no conflicts — only touches visual/db files)
STEP 3: Stavan pushes + merges (no conflicts — only touches engine/recommender files)
STEP 4: Amit pushes + merges (no conflicts — only touches frontend/ directory)
STEP 5: Everyone pulls main
```

**Commands for each member during sync:**

#### Step 1 — Yash
```bash
git add .
git commit -m "feat(audio): <description>"
git push origin yash/audio
# On GitHub: Create PR → yash/audio → main → Merge
```

#### Step 2 — Piyush (after Yash's merge)
```bash
git fetch origin
git rebase origin/main
git add .
git commit -m "feat(visual): <description>"
git push origin piyush/visual
# On GitHub: Create PR → piyush/visual → main → Merge
```

#### Step 3 — Stavan (after Piyush's merge)
```bash
git fetch origin
git rebase origin/main
git add .
git commit -m "feat(engine): <description>"
git push origin stavan/core
# On GitHub: Create PR → stavan/core → main → Merge
```

#### Step 4 — Amit (after Stavan's merge)
```bash
git fetch origin
git rebase origin/main
git add .
git commit -m "feat(ui): <description>"
git push origin amit/frontend
# On GitHub: Create PR → amit/frontend → main → Merge
```

#### Step 5 — Everyone
```bash
git checkout <your-branch>
git fetch origin
git rebase origin/main
# Continue working
```

---

### Why This Never Conflicts

| Member | Exclusively Owns | Never Touches |
|--------|-----------------|---------------|
| Stavan | `main.py`, `attention_engine.py`, `recommender.py`, `schemas.py` | audio, visual, frontend |
| Yash | `audio_analyzer.py`, `audio_utils.py` | visual, engine, frontend |
| Piyush | `visual_analyzer.py`, `benchmarker.py`, `database.py`, `video_utils.py` | audio, engine, frontend |
| Amit | Everything in `frontend/` | All backend files |

**Only `schemas.py` is a shared dependency** — and only Stavan edits it. Others import from it but never modify it. If Yash or Piyush need a new schema, they tell Stavan and he adds it.

---

## Communication Checkpoints

| Hour | What | Who Leads |
|------|------|-----------|
| 0 | Kickoff: confirm understanding, Stavan pushes scaffold | Stavan |
| 4 | Quick sync: is audio/visual extraction working? | All — 5 min standup |
| 8 | **Phase 1 Sync**: merge all branches, test full pipeline | Stavan merges, all test |
| 11 | Quick sync: integration issues? | All — 5 min standup |
| 14 | **Phase 2 Sync**: merge, test recommendations + UI | Stavan merges, all test |
| 17 | Quick sync: brownie point features status | All — 5 min standup |
| 20 | **Phase 3 Sync**: merge, full feature test | Stavan merges, all test |
| 22 | Pre-demo check: bugs? polish needs? | All |
| 24 | **Final Sync**: merge everything, demo dry run | All |

---

## Feature Coverage Verification

| Feature | Owner | Phase |
|---------|-------|-------|
| F1 Audio Energy Pulse | Yash | 1 |
| F2 Semantic Speech Analysis | Yash | 2 |
| F3 Vocal Dynamics Scoring | Yash | 1 |
| F4 Visual Activity Pulse | Piyush | 1 |
| F5 Static Frame Detection | Piyush | 2 |
| F6 Scene Change Frequency | Piyush | 1 |
| F7 Content Heartbeat Monitor | Stavan | 2 |
| F8 Excitement Index | Stavan | 1 |
| F9 Engagement Mismatch Detector | Stavan | 3 |
| F10 Content Smell Catalog | Stavan | 3 |
| F11 Auto-Segmentation | Stavan | 1 |
| F12 Heatmap Timeline | Amit | 1 |
| F13 Traffic Light Mode | Amit | 3 |
| F14 Content Vitals Dashboard | Amit | 3 |
| F15 Per-Second Drill-Down | Amit | 3 |
| F16 Timestamped Fix Suggestions | Stavan | 2 |
| F17 "What's Working" Mode | Stavan | 3 |
| F18 "Build from Best Moment" | Stavan | 3 |
| F19 AI Video Coach | Yash | 3 |
| F20 Historical Benchmarking | Piyush | 2 |
| F21 Content DNA Profiling | Piyush | 3 |
| F22 Momentum Tracker | Piyush | 3 |
| F23 Predictive Retention Curve | Piyush | 3 |
| F24 A/B Hook Testing UI | Amit | 3 |
| F25 "Learn Why This Went Viral" | Amit | 3 |
| F26 Auto-Edit Suggestions UI | Amit | 3 |

✅ **All 26 features assigned. All covered.**
