# Stavan's Task Checklist 🧠

> **Role:** Project Lead + Cross-Modal Engine + Recommender
> **Branch:** `stavan/core`
> Mark tasks off `[x]` as you complete them!

---

## 🔴 Phase 1: Core Engine Workflow (Hours 0-8)

### Project Core Setup (Scaffold Done!)
- [x] Create project structure and init git repo
- [x] Create Fastapi app and 12 empty route stubs (`main.py`)
- [x] Define all 6 classes in `schemas.py`
- [x] Add `extract_audio()` using FFmpeg `subprocess` inside `main.py`
- [x] Link Yash's function and Piyush's function sequentially in `analyze_video()` route

### Cross-Modal Attention Engine
- [x] Code the `compute_attention()` fusion loop matching Audio/Visual frame lengths
- [x] Compute `excitement_index (0-100)` using precisely weighted sums (energy, pitch_var, speech_pace, motion, scene_change, complexity)
- [x] Normalize the 0-100 score and clamp outputs.
- [x] Classify every frame `segment_type` as either `"highlight"` or `"dead_air"` based on a threshold limit (e.g. `<= 35`)

### 🔄 Phase 1 Git Sync (Hour 8)
- [ ] Wait for Yash and Piyush to merge first.
- [ ] `git pull origin main --rebase`
- [ ] `git add .`
- [ ] `git commit -m "feat(engine): content fusion, excitement scoring, and segmentation"`
- [ ] `git push origin stavan/core`
- [ ] Merge PR, text Amit it is his turn.

---

## 🟡 Phase 2: Heartbeat & Suggestions (Hours 8-14)

### Content Heartbeat
- [x] Identify "flatline" segments where Audio+Visual pulses are both `< 0.2`
- [x] Expose `audio_pulse` and `visual_pulse` variables directly to `AttentionFrame`

### Recommendation Engine Core
- [x] Build `generate_recommendations()`
- [x] Consolidate consecutive `"dead_air"` frames into a single block with start/end timestamps
- [x] For each block, figure out if audio or visual is the weakest link.
- [x] Generate timestamped fix recommendation `Recommendation(type="fix", severity=...)`

### 🔄 Phase 2 Git Sync (Hour 14)
- [ ] Wait for Yash and Piyush to merge first.
- [ ] `git pull origin main --rebase`
- [ ] `git add .`
- [ ] `git commit -m "feat(engine): heartbeat processor and core recommendation engine logic"`
- [ ] `git push origin stavan/core`
- [ ] Merge PR, hand to Amit.

---

## 🟢 Phase 3: Advanced Smells & AI Coach (Hours 14-20)

### Content Smell Catalog & Mismatches
- [x] Code `Engagement Mismatch Detector` -> flag moments when audio vs visual difference is `> 0.5`.
- [x] Wire up rules for `static_frame`, `monotone_valley`, `pacing_stall`, `silent_dead_zone`, `opening_weak`.
- [x] Add string labels to `content_smells[]` list inside `AttentionFrame`.

### Strengths & AI Coach
- [x] Write `find_strengths()` (Top 20% scores) -> `type="strength"` recommendations
- [x] Write `suggest_restructure()` (Absolute Peak score) -> "What if you opened with this?"
- [x] Hook up Gemini API `google-generativeai`. Send recommendation list + insights to secure prompt for natural language context. Connect to `POST /api/coach/{video_id}`

### Top Up API Endpoints
- [x] Import and expose Piyush's `benchmark`, `momentum`, `retention` functions to the 12 endpoints.

### 🔄 Phase 3 Git Sync (Hour 20)
- [ ] Wait for Yash and Piyush to merge first.
- [ ] `git pull origin main --rebase`
- [ ] `git add .`
- [ ] `git commit -m "feat(engine): ai coach, strengths, smells, and all api endpoints linked"`
- [ ] `git push origin stavan/core`

---

## 🎯 Phase 4: Polish & Delivery (Hours 20-24)

- [x] End-to-end full run test: upload a 30-second mp4 via Insomnia/Postman and verify 200 OK JSON matches `AnalysisResult`
- [x] Setup and prep `README.md`
- [x] Handle CORS and Edge Cases.
- [ ] **Final Git Sync (Hour 24)**
