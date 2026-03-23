# Git Structure — Project Hook Architect

> Exact push/pull order for zero-conflict collaboration
> **Team:** Stavan · Yash · Piyush · Amit

---

## Branch Setup

```
main                  ← protected, only merge via PR
├── stavan/core       ← Stavan's branch
├── yash/audio        ← Yash's branch
├── piyush/visual     ← Piyush's branch
└── amit/frontend     ← Amit's branch
```

---

## Hour 0: Initial Setup

### Stavan (FIRST — creates the scaffold)

```bash
# 1. Initialize repository
git init
git remote add origin <repo-url>

# 2. Create project scaffold
mkdir -p backend/analyzers backend/recommender backend/models backend/db backend/utils
mkdir -p frontend
touch backend/__init__.py backend/analyzers/__init__.py backend/recommender/__init__.py
touch backend/models/__init__.py backend/db/__init__.py backend/utils/__init__.py

# 3. Push scaffold to main
git add .
git commit -m "chore: initial project scaffold"
git push -u origin main

# 4. Create your branch
git checkout -b stavan/core
```

### Yash (SECOND — after Stavan's scaffold is on main)

```bash
git clone <repo-url>
git checkout -b yash/audio
```

### Piyush (THIRD — after Stavan's scaffold is on main)

```bash
git clone <repo-url>
git checkout -b piyush/visual
```

### Amit (FOURTH — after Stavan's scaffold is on main)

```bash
git clone <repo-url>
git checkout -b amit/frontend
```

---

## Phase Sync Protocol

> **Repeat this exact sequence at Hour 8, Hour 14, Hour 20, and Hour 24.**

The order is always: **Yash → Piyush → Stavan → Amit**

```
┌─────────────────────────────────────────────────┐
│            SYNC ORDER (every phase)             │
│                                                 │
│  1️⃣  YASH pushes & merges to main              │
│         ↓                                       │
│  2️⃣  PIYUSH rebases on main, pushes & merges   │
│         ↓                                       │
│  3️⃣  STAVAN rebases on main, pushes & merges   │
│         ↓                                       │
│  4️⃣  AMIT rebases on main, pushes & merges     │
│         ↓                                       │
│  5️⃣  EVERYONE pulls main & rebases branch      │
└─────────────────────────────────────────────────┘
```

---

## Step-by-Step Commands Per Person

### 1️⃣ Yash (Pushes FIRST)

```bash
# Save your work
git add .
git commit -m "feat(audio): <what you built>"

# Push your branch
git push origin yash/audio

# On GitHub/GitLab: Create PR from yash/audio → main
# Merge the PR (fast-forward or squash)

# ✅ Tell Piyush: "Merged. Your turn."
```

### 2️⃣ Piyush (Pushes SECOND, after Yash merges)

```bash
# Get Yash's changes from main
git fetch origin
git rebase origin/main
# If any conflict (shouldn't happen): resolve, then git rebase --continue

# Save your work
git add .
git commit -m "feat(visual): <what you built>"

# Push your branch
git push origin piyush/visual --force-with-lease

# On GitHub/GitLab: Create PR from piyush/visual → main
# Merge the PR

# ✅ Tell Stavan: "Merged. Your turn."
```

### 3️⃣ Stavan (Pushes THIRD, after Piyush merges)

```bash
# Get Yash + Piyush's changes from main
git fetch origin
git rebase origin/main

# Save your work
git add .
git commit -m "feat(engine): <what you built>"

# Push your branch
git push origin stavan/core --force-with-lease

# On GitHub/GitLab: Create PR from stavan/core → main
# Merge the PR

# ✅ Tell Amit: "Merged. Your turn."
```

### 4️⃣ Amit (Pushes LAST, after Stavan merges)

```bash
# Get everyone's changes from main
git fetch origin
git rebase origin/main

# Save your work
git add .
git commit -m "feat(ui): <what you built>"

# Push your branch
git push origin amit/frontend --force-with-lease

# On GitHub/GitLab: Create PR from amit/frontend → main
# Merge the PR

# ✅ Tell everyone: "All merged. Everyone pull."
```

### 5️⃣ Everyone (After Amit merges)

```bash
git fetch origin
git rebase origin/main
# Continue working on your branch
```

---

## File Ownership Matrix (Why No Conflicts)

| File | Yash | Piyush | Stavan | Amit |
|------|:----:|:------:|:------:|:----:|
| `backend/main.py` | | | ✏️ | |
| `backend/models/schemas.py` | 📖 | 📖 | ✏️ | |
| `backend/requirements.txt` | | | ✏️ | |
| `backend/analyzers/audio_analyzer.py` | ✏️ | | | |
| `backend/utils/audio_utils.py` | ✏️ | | | |
| `backend/analyzers/visual_analyzer.py` | | ✏️ | | |
| `backend/analyzers/benchmarker.py` | | ✏️ | | |
| `backend/db/database.py` | | ✏️ | | |
| `backend/utils/video_utils.py` | | ✏️ | | |
| `backend/analyzers/attention_engine.py` | | | ✏️ | |
| `backend/recommender/recommender.py` | | | ✏️ | |
| `frontend/**` | | | | ✏️ |
| `README.md` | | | ✏️ | |

✏️ = Owner (writes)  ·  📖 = Reader (imports, never edits)

---

## Emergency: What If There IS a Conflict?

This should never happen if you follow the protocol. But if it does:

```bash
# During rebase, if you see CONFLICT:
git status           # See which files conflict
# Open the conflicted file, resolve manually
git add <file>
git rebase --continue

# If things are messy, abort and retry:
git rebase --abort
# Ask team to re-sync
```

**Rule:** If a conflict involves `schemas.py`, always keep **Stavan's version** — he owns that file.

---

## Commit Message Convention

```
feat(audio): add Whisper speech-to-text integration
feat(visual): implement scene change detection
feat(engine): add content smell catalog
feat(ui): build timeline heatmap component
fix(audio): handle silent video edge case
chore: update requirements.txt
```

---

## Quick Reference Card

| Hour | Who Pushes First | Sync Order |
|------|-----------------|------------|
| 0 | Stavan (scaffold) | Stavan only |
| 8 | Yash | Yash → Piyush → Stavan → Amit |
| 14 | Yash | Yash → Piyush → Stavan → Amit |
| 20 | Yash | Yash → Piyush → Stavan → Amit |
| 24 | Yash | Yash → Piyush → Stavan → Amit |

---

## Simultaneous Work Phases

> All 4 members work **in parallel** during each phase. They only interact at sync points.

### 🔴 Phase 1: Hours 0-8 (All work simultaneously)

```
┌──────────────────────────────────────────────────────────────────────────┐
│                    PHASE 1 — PARALLEL WORK (HOURS 0-8)                  │
├──────────────────┬───────────────────┬──────────────────┬───────────────┤
│     STAVAN       │      YASH         │     PIYUSH       │     AMIT      │
│   (stavan/core)  │   (yash/audio)    │  (piyush/visual) │(amit/frontend)│
├──────────────────┼───────────────────┼──────────────────┼───────────────┤
│ Hr 0-2:          │ Hr 0-4:           │ Hr 0-4:          │ Hr 0-2:       │
│ Project scaffold │ Audio analyzer    │ Visual analyzer   │ Vite+React+TW│
│ FastAPI + routes │ librosa pipeline  │ OpenCV frames     │ scaffold      │
│ schemas.py       │ RMS energy        │ Frame differencing│               │
│ requirements.txt │ Pitch tracking    │ Scene detection   │ Hr 2-5:       │
│                  │                   │                   │ UploadZone    │
│ Hr 2-6:          │ Hr 4-8:           │ Hr 4-8:          │ VideoPlayer   │
│ Attention engine │ Vocal dynamics    │ Scene change freq │               │
│ Excitement Index │ Audio utils       │ Database setup    │ Hr 5-8:       │
│ Cross-modal      │ Silence detection │ SQLite tables     │ TimelineHeat- │
│ fusion           │                   │ video_utils.py    │ map + api.js  │
│                  │                   │                   │               │
│ Hr 6-8:          │                   │                   │               │
│ Auto-segmentation│                   │                   │               │
│ (highlight/dead) │                   │                   │               │
├──────────────────┴───────────────────┴──────────────────┴───────────────┤
│                     🔄 GIT SYNC @ HOUR 8                                │
│             Yash → Piyush → Stavan → Amit → Everyone pulls              │
└─────────────────────────────────────────────────────────────────────────┘
```

### 🟡 Phase 2: Hours 8-14 (All work simultaneously)

```
┌──────────────────────────────────────────────────────────────────────────┐
│                   PHASE 2 — PARALLEL WORK (HOURS 8-14)                  │
├──────────────────┬───────────────────┬──────────────────┬───────────────┤
│     STAVAN       │      YASH         │     PIYUSH       │     AMIT      │
├──────────────────┼───────────────────┼──────────────────┼───────────────┤
│ Hr 8-10:         │ Hr 8-11:          │ Hr 8-10:         │ Hr 8-10:      │
│ Content Heartbeat│ Whisper speech-   │ Static frame     │ Connect real  │
│ Monitor          │ to-text           │ detection        │ API (replace  │
│ (dual pulse)     │ Word-level timing │                  │ mock data)    │
│                  │                   │ Hr 10-14:        │               │
│ Hr 10-14:        │ Hr 11-14:         │ Historical trend │ Hr 10-12:     │
│ Recommendation   │ Semantic novelty  │ benchmarking     │ HeartbeatOver-│
│ engine           │ (sentence-        │ compute_benchmark│ lay animation │
│ Timestamped fix  │ transformers)     │                  │               │
│ suggestions      │ Repetition detect │                  │ Hr 12-14:     │
│                  │                   │                  │ Recommendation│
│                  │                   │                  │ Cards         │
├──────────────────┴───────────────────┴──────────────────┴───────────────┤
│                     🔄 GIT SYNC @ HOUR 14                               │
│             Yash → Piyush → Stavan → Amit → Everyone pulls              │
└─────────────────────────────────────────────────────────────────────────┘
```

### 🟢 Phase 3: Hours 14-20 (All work simultaneously)

```
┌──────────────────────────────────────────────────────────────────────────┐
│                   PHASE 3 — PARALLEL WORK (HOURS 14-20)                 │
├──────────────────┬───────────────────┬──────────────────┬───────────────┤
│     STAVAN       │      YASH         │     PIYUSH       │     AMIT      │
├──────────────────┼───────────────────┼──────────────────┼───────────────┤
│ Hr 14-15:        │ Hr 14-16:         │ Hr 14-17:        │ Hr 14-16:     │
│ Mismatch detect  │ Fine-tune weights │ Content DNA      │ TrafficLight  │
│                  │ Edge cases        │ profiling        │ View          │
│ Hr 15-17:        │                   │                  │               │
│ Content smell    │ Hr 16-20:         │ Hr 17-20:        │ Hr 16-18:     │
│ catalog (6 smells│ AI Coach: Gemini  │ Momentum tracker │ ContentVitals │
│                  │ prompt engineering│ Predictive       │ Dashboard     │
│ Hr 17-20:        │ summarize_audio_  │ retention curve  │               │
│ "What's Working" │ insights()        │                  │ Hr 18-20:     │
│ "Build from Best"│                   │                  │ DrillDown +   │
│ AI Coach routes  │                   │                  │ CoachPanel +  │
│ Phase 3 API      │                   │                  │ BenchmarkPanel│
│ endpoints        │                   │                  │ MomentumChart │
│                  │                   │                  │ RetentionCurve│
│                  │                   │                  │ ABTestPanel   │
│                  │                   │                  │ ViralAnalyzer │
│                  │                   │                  │ AutoEditPanel │
├──────────────────┴───────────────────┴──────────────────┴───────────────┤
│                     🔄 GIT SYNC @ HOUR 20                               │
│             Yash → Piyush → Stavan → Amit → Everyone pulls              │
└─────────────────────────────────────────────────────────────────────────┘
```

### 🎯 Phase 4: Hours 20-24 (All work simultaneously)

```
┌──────────────────────────────────────────────────────────────────────────┐
│                   PHASE 4 — POLISH & PITCH (HOURS 20-24)                │
├──────────────────┬───────────────────┬──────────────────┬───────────────┤
│     STAVAN       │      YASH         │     PIYUSH       │     AMIT      │
├──────────────────┼───────────────────┼──────────────────┼───────────────┤
│ Hr 20-22:        │ Hr 20-22:         │ Hr 20-22:        │ Hr 20-22:     │
│ E2E testing      │ Test diverse      │ Test diverse     │ Dark mode     │
│ Bug fixes        │ videos            │ videos           │ polish        │
│ Schema fixes     │ Audio edge cases  │ Visual edge cases│ Animations    │
│                  │                   │                  │ Responsive    │
│ Hr 22-24:        │ Hr 22-24:         │ Hr 22-24:        │               │
│ README.md        │ Help Stavan test  │ Help Stavan test │ Hr 22-24:     │
│ Demo script      │ integration       │ integration      │ Final tweaks  │
│ Pitch prep       │                   │                  │ Loading states│
├──────────────────┴───────────────────┴──────────────────┴───────────────┤
│                     🔄 FINAL GIT SYNC @ HOUR 24                         │
│             Yash → Piyush → Stavan → Amit → Everyone pulls              │
│                        🎉 DEMO READY 🎉                                 │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Final Push/Pull Order Per Sync

### Sync @ Hour 8

| Step | Who | Command | What Gets Merged |
|------|-----|---------|-----------------|
| 1 | **Yash** | `push yash/audio` → merge PR | Audio analyzer (F1, F3) |
| 2 | **Piyush** | `rebase main` → `push piyush/visual` → merge PR | Visual analyzer (F4, F6), database |
| 3 | **Stavan** | `rebase main` → `push stavan/core` → merge PR | FastAPI scaffold, attention engine (F8, F11), schemas |
| 4 | **Amit** | `rebase main` → `push amit/frontend` → merge PR | Vite scaffold, UploadZone, VideoPlayer, TimelineHeatmap |
| 5 | **All** | `rebase origin/main` | Everyone on same page |

### Sync @ Hour 14

| Step | Who | Command | What Gets Merged |
|------|-----|---------|-----------------|
| 1 | **Yash** | `push yash/audio` → merge PR | Whisper + semantic analysis (F2) |
| 2 | **Piyush** | `rebase main` → `push piyush/visual` → merge PR | Static frame (F5), benchmarker (F20) |
| 3 | **Stavan** | `rebase main` → `push stavan/core` → merge PR | Heartbeat (F7), recommendations (F16) |
| 4 | **Amit** | `rebase main` → `push amit/frontend` → merge PR | Live API, HeartbeatOverlay, RecommendationCards |
| 5 | **All** | `rebase origin/main` | Everyone on same page |

### Sync @ Hour 20

| Step | Who | Command | What Gets Merged |
|------|-----|---------|-----------------|
| 1 | **Yash** | `push yash/audio` → merge PR | Fine-tuned audio, Gemini support |
| 2 | **Piyush** | `rebase main` → `push piyush/visual` → merge PR | DNA (F21), momentum (F22), retention (F23) |
| 3 | **Stavan** | `rebase main` → `push stavan/core` → merge PR | Smells (F10), mismatch (F9), strengths (F17, F18), Phase 3 APIs |
| 4 | **Amit** | `rebase main` → `push amit/frontend` → merge PR | TrafficLight, Vitals, DrillDown, Coach, Benchmark, Momentum, Retention, ABTest, Viral, AutoEdit |
| 5 | **All** | `rebase origin/main` | Everyone on same page |

### Sync @ Hour 24 (FINAL)

| Step | Who | Command | What Gets Merged |
|------|-----|---------|-----------------|
| 1 | **Yash** | `push yash/audio` → merge PR | Final audio fixes |
| 2 | **Piyush** | `rebase main` → `push piyush/visual` → merge PR | Final visual fixes |
| 3 | **Stavan** | `rebase main` → `push stavan/core` → merge PR | README, bug fixes, final API polish |
| 4 | **Amit** | `rebase main` → `push amit/frontend` → merge PR | Final UI polish, animations |
| 5 | **All** | `rebase origin/main` | 🎉 **v1.0 RELEASE** |
