# 🎯 Hook Architect — Final Demo Guide

> Complete technical reference for judges: system flow, all metrics, ML models, formulas, and step-by-step demo script.

---

## Table of Contents

1. [System Architecture](#1-system-architecture)
2. [Complete ML Pipeline](#2-complete-ml-pipeline)
3. [All Metrics & Formulas](#3-all-metrics--formulas)
4. [Category-Specific Intelligence](#4-category-specific-intelligence)
5. [Feature Breakdown](#5-feature-breakdown)
6. [API Endpoints](#6-api-endpoints)
7. [Demo Script for Judges](#7-demo-script-for-judges)

---

## 1. System Architecture

```
                        ┌─────────────────────────────┐
                        │      React + Vite Frontend   │
                        │  (Dashboard, Heatmap, Coach)  │
                        └─────────────┬───────────────┘
                                      │ HTTP/REST
                        ┌─────────────▼───────────────┐
                        │     FastAPI Backend (8000)    │
                        │         main.py (Orchestrator)│
                        └──┬──────┬──────┬──────┬─────┘
                           │      │      │      │
              ┌────────────▼┐ ┌───▼────┐ ┌▼─────▼────────┐
              │ Audio       │ │Visual  │ │ Attention      │
              │ Analyzer    │ │Analyzer│ │ Engine (Fusion)│
              │ (Whisper +  │ │(OpenCV)│ │ + Content Smells│
              │  Librosa +  │ │        │ │ + Heartbeat    │
              │  SBERT)     │ │        │ └──────┬─────────┘
              └─────────────┘ └────────┘        │
                                         ┌──────▼──────────┐
                                         │  Recommender     │
                                         │  + AI Coach      │
                                         │  (Llama 3.2)     │
                                         └──────┬──────────┘
                                                │
                                 ┌──────────────┼──────────────┐
                                 │              │              │
                          ┌──────▼───┐   ┌──────▼───┐   ┌─────▼──────┐
                          │ YouTube  │   │ Viral    │   │ History    │
                          │ Service  │   │ Scorer   │   │ Service    │
                          │(API+LLM) │   │(Before/  │   │(Repeated   │
                          │          │   │ After)   │   │ Mistakes)  │
                          └──────────┘   └──────────┘   └────────────┘
```

### Data Flow (Upload → Results)

```
1. User uploads video.mp4 + selects genre + enters title
2. FFmpeg extracts audio.wav (16kHz, mono)
3. PARALLEL:
   a. Audio Analyzer → list[AudioFrame] (one per second)
   b. Visual Analyzer → list[VisualFrame] (one per second)
4. Attention Engine fuses both → list[AttentionFrame] (category-weighted)
5. Content Smell Detector scans for 6 anti-patterns
6. Recommender generates per-timestamp fixes + strengths
7. History Service saves metrics + detects repeated mistakes
8. Frontend renders full dashboard
```

---

## 2. Complete ML Pipeline

### Model 1: OpenAI Whisper (tiny)
- **Library**: `openai-whisper`
- **Task**: Automatic Speech Recognition (ASR)
- **Input**: `audio.wav` (16kHz mono)
- **Output**: Timestamped word segments `[{word, start, end}]`
- **Used For**: Speech pace (words/sec), silence detection, transcript for semantic analysis
- **Loading**: `whisper.load_model("tiny")` — pre-loaded on server startup

### Model 2: Librosa
- **Library**: `librosa`
- **Task**: Audio Digital Signal Processing
- **Extractions per second**:
  - `RMS Energy` → normalized (0–1) loudness
  - `Pitch (F0)` → fundamental frequency via `librosa.pyin()`
  - `Pitch Variance` → standard deviation of pitch within each second
- **Used For**: Audio energy signal, vocal monotone detection, energy mismatch detection

### Model 3: Sentence-BERT (all-MiniLM-L6-v2)
- **Library**: `sentence-transformers`
- **Task**: Semantic Similarity
- **How**: Embeds each 5-second transcript chunk → computes cosine similarity between consecutive chunks
- **Used For**: Detecting "Repetitive Zones" — when the speaker repeats the same concepts (similarity > 0.85)
- **Loading**: `SentenceTransformer("all-MiniLM-L6-v2")` — pre-loaded on server startup

### Model 4: OpenCV
- **Library**: `opencv-python-headless`
- **Per-second extractions**:
  - `Motion Density`: `cv2.absdiff()` between consecutive grayscale frames → pixel change ratio
  - `Scene Change`: `cv2.compareHist()` histogram correlation < 0.5 = new scene
  - `Visual Complexity`: `cv2.Canny()` edge density (60%) + HSV color variance (40%)
  - `Dominant Color`: Average BGR → hex color per second

### Model 5: Llama 3.2 (via Ollama — Local)
- **Library**: `requests` → `http://localhost:11434/api/generate`
- **Tasks**:
  1. **YouTube Search Query**: Combines title + genre → 6-word optimized query (temperature=0.0)
  2. **AI Coach**: Analyzes per-second disengagement zones → structured Problem/Fix JSON pairs (temperature=0.3)
  3. **Viral Insights**: Compares user metrics vs viral video stats → 4 personalized insights (temperature=0.3)
  4. **History Advice**: Generates habit-breaking advice for chronic repeated mistakes (temperature=0.3)

---

## 3. All Metrics & Formulas

### 3.1 Excitement Index (Core Formula)

```
EI(t) = Σ(signal_i × weight_i) × 100    clamped to [0, 100]
```

**6 input signals per second:**

| Signal | Source | Normalization |
|---|---|---|
| `audio_energy` | Librosa RMS | Already 0–1 |
| `pitch_var` | Librosa pyin stdev | ÷ 80.0 Hz |
| `speech_pace` | Whisper word count | ÷ 5.0 wps |
| `motion_density` | OpenCV absdiff | × 5.0, capped at 1.0 |
| `scene_change` | OpenCV histogram | 1.0 if correlation < 0.5, else 0.0 |
| `visual_complexity` | OpenCV Canny + HSV | (edge×0.6 + color×0.4) × 3.0, cap 1.0 |

### 3.2 Segment Classification

```
if EI(t) < dead_air_threshold[category]:
    segment = "dead_air"
else:
    segment = "highlight"
```

Dead air thresholds: Gaming=40, Sports=38, Education=30, Travel=35

### 3.3 Overall Score

```
Overall Score = mean(EI(t) for all t) rounded to int
```

### 3.4 Highlight/Dead Air Percentage

```
Highlight % = (count of "highlight" frames / total frames) × 100
Dead Air %  = 100 - Highlight %
```

### 3.5 Viral Score (Before/After)

```
Viral Score = Σ(factor_score × factor_weight) × 100    clamped to [0, 100]
```

| Factor | Weight | How Computed |
|---|---|---|
| Excitement | 0.25 | Mean EI / 100 |
| Hook Strength | 0.20 | Mean EI of first 3 seconds / 100 |
| Pacing | 0.15 | scene_changes / (duration / 5) |
| Highlight Density | 0.15 | highlight_count / total_frames |
| Consistency | 0.10 | 1.0 - (stdev(EI) / 50) |
| Cleanliness | 0.15 | 1.0 - (content_smells / total_frames) |

**Projected Score** (after fixes): Each "fix" recommendation adds +8 points (diminishing: 8, 6.5, 5, 3.5...), restructure adds +5. Capped at 98.

### 3.6 Heartbeat Zones

```
if audio_pulse < 0.2 AND visual_pulse < 0.2 → "flatline"
if |audio_pulse - visual_pulse| > 0.5       → "mismatch"
else                                         → "sync"
```

### 3.7 Content Smell Detection (6 patterns)

| Smell | Rule |
|---|---|
| `static_frame` | `motion_density < 0.05` for N consecutive seconds |
| `monotone_valley` | `pitch_var < 15` AND `energy < 0.3` for N seconds |
| `pacing_stall` | No `scene_change = True` for N seconds |
| `silence_gap` | `energy ≈ 0` for N seconds |
| `energy_mismatch` | `|audio_pulse - visual_pulse| > threshold` |
| `weak_opening` | `EI(0..3s) < opening_threshold` |

N is category-specific (Gaming: 5s; Education: 20s).

### 3.8 Momentum Score

```
For each second t:
  Δ = EI(t) - EI(t-1)
  momentum(t) = 0.7 × momentum(t-1) + 0.3 × Δ    (exponential smoothing)

Momentum categories:
  > +3  → "building"
  < -3  → "dropping"
  else  → "steady"
```

### 3.9 Retention Curve Prediction

```
retention(t) = retention(t-1) × multiplier

where multiplier depends on segment_type and EI:
  highlight, EI > 70  →  0.998 (almost no drop)
  highlight, EI > 50  →  0.995
  dead_air, EI < 20   →  0.980 (2% drop per second)
  dead_air, EI < 40   →  0.990 (1% drop per second)
  else                 →  0.993

retention(0) = 1.0 (100% viewers at start)
```

### 3.10 Repeated Mistake Detection

```
For each of 6 trackable issues (weak_hook, dead_air, low_pacing, etc.):
  if issue exists in current upload:
    past_count = count of past uploads with same issue
    frequency = past_count / total_past_uploads × 100

    if frequency ≥ 75%  → severity = "chronic"
    if frequency ≥ 50%  → severity = "recurring"
    if frequency ≥ 40%  → severity = "emerging"
```

---

## 4. Category-Specific Intelligence

### Weight Profiles (weights sum to 1.0)

| Signal | Gaming | Sports | Education | Travel |
|---|---|---|---|---|
| audio_energy | 0.20 | **0.25** | 0.15 | 0.10 |
| pitch_var | 0.15 | 0.10 | **0.20** | 0.05 |
| speech_pace | 0.15 | 0.05 | **0.20** | 0.05 |
| motion_density | 0.20 | **0.30** | 0.10 | 0.25 |
| scene_change | 0.20 | 0.20 | 0.15 | 0.25 |
| visual_complexity | 0.10 | 0.10 | **0.20** | **0.30** |

### Smell Thresholds

| Threshold | Gaming | Sports | Education | Travel |
|---|---|---|---|---|
| Static frame duration | 5s | 8s | 20s | 8s |
| Monotone valley | 5s | 6s | 12s | 10s |
| Pacing stall | 8s | 10s | 25s | 12s |
| Silence gap | 3s | 4s | 8s | 10s |
| Hook window | 3s | 2s | 5s | 3s |
| Hook threshold | 60 | 55 | 35 | 45 |

---

## 5. Feature Breakdown

| # | Feature | Frontend Component | Backend Function |
|---|---|---|---|
| F1 | Video Upload + FFmpeg | `UploadZone.jsx` | `main.py:analyze_video()` |
| F2 | Audio Analysis | — | `audio_analyzer.py:analyze_audio()` |
| F3 | Visual Analysis | — | `visual_analyzer.py:analyze_visual()` |
| F4 | Attention Fusion | `TimelineHeatmap.jsx` | `attention_engine.py:compute_attention()` |
| F5 | Content Smells | `TrafficLightView.jsx` | `attention_engine.py:detect_content_smells()` |
| F6 | Recommendations | `RecommendationCards.jsx` | `recommender.py:generate_recommendations()` |
| F7 | AI Video Coach | `CoachPanel.jsx` | `recommender.py:ai_coach_explain()` |
| F8 | Viral Comparison | `ViralCompareSection.jsx` | `youtube_service.py:search_viral_videos()` |
| F9 | Viral Score | `ViralScoreCard.jsx` | `viral_scorer.py:compute_viral_score()` |
| F10 | Retention Curve | `RetentionCurve.jsx` | `benchmarker.py:predict_retention_curve()` |
| F11 | Momentum Chart | `MomentumChart.jsx` | `benchmarker.py:compute_momentum()` |
| F12 | Upload History | `HistoryPanel.jsx` | `history_service.py:get_history()` |
| F13 | Repeated Patterns | `RepeatedPatternAlert.jsx` | `history_service.py:detect_repeated_mistakes()` |

---

## 6. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/analyze` | Upload video, run full pipeline |
| `GET` | `/api/results/{id}` | Retrieve stored analysis |
| `GET` | `/api/results/{id}/recommendations` | Get recommendations only |
| `POST` | `/api/coach/{id}` | AI Coach (Llama) |
| `GET` | `/api/benchmark/{id}` | Historical benchmarking |
| `GET` | `/api/momentum/{id}` | Momentum analysis |
| `GET` | `/api/retention/{id}` | Retention curve prediction |
| `GET` | `/api/viral-compare/{id}` | YouTube viral comparison |
| `GET` | `/api/history` | All past uploads |
| `GET` | `/api/history/summary` | Aggregate stats |
| `GET` | `/api/history/{id}/patterns` | Repeated mistakes for video |
| `GET` | `/api/health` | System health check |

---

## 7. Demo Script for Judges

### Pre-Demo Checklist
```
✅ Ollama running (ollama serve)
✅ Backend running (python -m uvicorn main:app --reload --port 8000)
✅ Frontend running (npm run dev → localhost:5173)
✅ YouTube API key in backend/.env
✅ Have 2 short video clips ready (15-30s each, ideally same genre)
```

---

### Step 1: Opening (30 seconds)

**SAY**: *"Creators today are flying blind — they upload videos without knowing where viewers will leave. Hook Architect is a multi-modal AI system that X-rays every single second of your video before you upload."*

**DO**: Open `localhost:5173` — show the clean upload screen.

---

### Step 2: First Upload (2 minutes)

**DO**:
1. Drag a **gaming clip** (15-30s) into the upload zone
2. Select **Gaming** as genre
3. Enter a title like **"CS2 Highlights"**
4. Click **Analyze**

**WAIT**: Processing takes ~15-30s (show loading animation)

**SAY while waiting**: *"Right now, 5 ML models are running in parallel — Whisper is transcribing speech, OpenCV is scanning every frame for motion and scene changes, and Librosa is analyzing audio energy patterns."*

---

### Step 3: Score & Overview (1 minute)

**DO**: Point to the dashboard that appears

**SHOW**:
- **Overall Score** (e.g., 52/100)
- **Highlight vs Dead Air** percentages
- **Category badge** (Gaming 🎮)

**SAY**: *"Our Excitement Index fuses 6 signals per second — audio energy, pitch variance, speech pace, motion density, scene changes, and visual complexity — each with genre-specific weights. Gaming prioritizes fast cuts and commentary energy."*

---

### Step 4: Timeline Heatmap (1 minute)

**DO**: Scroll to Timeline section

**SHOW**:
- Green/yellow/red heatmap bars per second
- Switch to **Traffic Light View** for red/green visualization
- Click a timestamp — video jumps to that exact second

**SAY**: *"Every second is color-coded. Green = viewers are engaged. Red = viewers are leaving. We also detect 6 named Content Smells — static frames, monotone valleys, pacing stalls, silence gaps, energy mismatches, and weak openings."*

---

### Step 5: AI Coach (1 minute)

**DO**: Scroll to AI Coach section

**SHOW**:
- The **summary** at the top
- Side-by-side **Problem/Fix table** with color-coded severity
- Point out the timestamps in each row

**SAY**: *"Instead of generic advice, our Llama-powered coach analyzes every disengagement zone and gives you a side-by-side Problem and Fix table. Each row tells you exactly WHEN viewers leave and exactly WHAT to change."*

---

### Step 6: Viral Comparison (1 minute)

**DO**: Scroll to Viral Comparison

**SHOW**:
- 5 viral YouTube video cards
- Thumbnails, view counts, tags
- Personalized insights below

**SAY**: *"We send the title and genre to Llama 3.2, which generates an optimized 6-word YouTube search query. No transcript keywords — strictly title and genre. The YouTube API returns the top 5 viral videos, and Llama generates personalized insights comparing your metrics against theirs."*

---

### Step 7: Viral Score (30 seconds)

**DO**: Scroll to Viral Score section

**SHOW**: Before/After score cards with 6-factor breakdown

**SAY**: *"This is your viral potential score. 6 factors — excitement, hook strength, pacing, highlight density, consistency, and cleanliness — weighted and scored. The 'After' card shows your projected score if you apply our recommendations."*

---

### Step 8: Second Upload — Repeated Pattern Detection (1 minute)

**DO**:
1. Click **"Analyze Another Video"**
2. Upload a **second clip** (same genre, ideally with similar weak hooks)
3. Analyze

**WAIT**: After results load, scroll to top

**SHOW**: The **🔁 Repeated Patterns Detected** alert card (if issues repeat)

**SAY**: *"This is our History Intelligence system. We track 6 issue types across all your uploads. When the same mistake keeps repeating — like a weak hook appearing in 100% of your uploads — we flag it as a chronic pattern and Llama generates specific habit-breaking advice."*

---

### Step 9: History Panel (30 seconds)

**DO**: Scroll to the History section at the bottom

**SHOW**:
- Total uploads + average score
- Score trend sparkline
- Recurring issues with percentage bars

**SAY**: *"The History panel shows your progress over time. Score trends, most common issues, and their frequency across all your uploads — so creators can track their improvement."*

---

### Step 10: Closing (30 seconds)

**SAY**: *"Hook Architect combines 5 ML models — Whisper, Librosa, OpenCV, Sentence-BERT, and Llama — into a single system that gives creators per-second visibility into viewer attention. Every analysis is genre-aware, every recommendation is timestamp-specific, and every insight is personalized to the creator's history."*

**SAY**: *"Questions?"*

---

### Bonus: If Judges Ask Technical Questions

**Q: How do you predict where viewers will leave?**
> "We use our Excitement Index — a category-weighted fusion of 6 audio+visual signals scored 0-100 per second. When the score drops below the genre-specific dead air threshold, we mark it as a disengagement point."

**Q: Why not just use YouTube Analytics?**
> "YouTube shows retention AFTER publishing. We predict it BEFORE upload. Our retention curve uses an exponential decay model — each dead air second costs 1-2% viewer retention."

**Q: How does the AI Coach work?**
> "We extract every disengagement zone from the attention data — dead air spans, excitement drops, content smells — build a per-second engagement timeline, and send it to the local Llama 3.2 model with a structured prompt that demands Problem/Fix pairs with exact timestamps."

**Q: How is this different per genre?**
> "Every calculation uses category-specific weights. For gaming, motion and scene changes are heavily weighted. For education, speech clarity and pitch variance matter more. Even the Content Smell thresholds differ — 5 seconds of silence kills a gaming video but is fine in a travel vlog."

**Q: What's the repeated mistake detection?**
> "We persist every upload's metrics to a JSON file. We track 6 issue types and count their frequency across past uploads. If an issue appears in 40%+ of past videos AND the current one, we flag it and send the pattern to Llama for personalized habit-breaking advice."

---

*Total demo time: ~8-10 minutes. Adjust pacing based on judge interest.*
