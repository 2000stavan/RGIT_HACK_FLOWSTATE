# 🎬 Hook Architect — Presentation Deck

## Slide 1: Title

### Hook Architect
**Multi-Modal Attention Intelligence for Video Content Retention**

*FlowState | Hackathon 2026*

> "We don't just analyze videos — we X-ray every second of viewer attention."

---

## Slide 2: The Problem

### 🔴 90% of viewers abandon videos within the first 10 seconds

- Creators have **no visibility** into *where* and *why* viewers disengage
- YouTube Analytics shows retention curves *after* publishing — too late
- No tool exists that **predicts** drop-off points *before* you upload
- Every genre has different rules — a gaming highlight ≠ a travel vlog

---

## Slide 3: Our Solution

### Hook Architect — AI-Powered Pre-Upload Video Intelligence

Upload your video → Get a per-second disengagement map with actionable fixes

| Feature | What It Does |
|---|---|
| **Excitement Index** | 0–100 score per second fusing 6 audio+visual signals |
| **Content Smell Catalog** | Auto-detects 6 named anti-patterns (dead air, monotone valley, etc.) |
| **AI Video Coach** | Llama-powered side-by-side Problem/Fix table |
| **Viral Comparison** | Finds top 5 similar viral YouTube videos via LLM-optimized queries |
| **Upload History** | Tracks patterns across uploads, flags repeated mistakes |

---

## Slide 4: Architecture

```
┌──────────────┐    ┌──────────────────┐    ┌────────────────┐
│  React + Vite │───▶│  FastAPI Backend  │───▶│  ML Pipeline   │
│  Frontend     │◀───│  (Python 3.11)   │◀───│                │
└──────────────┘    └──────────────────┘    │ • Whisper STT  │
                           │                │ • OpenCV       │
                    ┌──────┴──────┐         │ • Librosa      │
                    │             │         │ • Sentence-BERT│
              ┌─────▼─────┐ ┌────▼────┐    │ • Llama 3.2    │
              │ YouTube    │ │ Ollama  │    └────────────────┘
              │ Data API   │ │ (Local) │
              └───────────┘ └─────────┘
```

---

## Slide 5: The ML Stack

| Model | Purpose | Where Used |
|---|---|---|
| **OpenAI Whisper (tiny)** | Speech-to-text transcription | Audio Analyzer |
| **Librosa** | RMS energy, pitch, speech pace extraction | Audio Analyzer |
| **Sentence-BERT (all-MiniLM-L6-v2)** | Semantic similarity for repetition detection | Audio Analyzer |
| **OpenCV** | Motion density, scene change, edge detection | Visual Analyzer |
| **Llama 3.2 (local via Ollama)** | AI Coach, YouTube query optimization, viral insights, pattern advice | Coach, YouTube, Insights, History |

---

## Slide 6: The Core Formula — Excitement Index

```
Excitement Index (0-100) = Σ(signal × category_weight) × 100
```

**6 signals fused per second:**

| Signal | Gaming | Sports | Education | Travel |
|---|---|---|---|---|
| Audio Energy | 0.20 | **0.25** | 0.15 | 0.10 |
| Pitch Variance | 0.15 | 0.10 | **0.20** | 0.05 |
| Speech Pace | 0.15 | 0.05 | **0.20** | 0.05 |
| Motion Density | 0.20 | **0.30** | 0.10 | 0.25 |
| Scene Change | 0.20 | 0.20 | 0.15 | 0.25 |
| Visual Complexity | 0.10 | 0.10 | **0.20** | **0.30** |

> Each genre has a completely different weight profile. A gaming video needs fast cuts and energy. Travel needs visual wow factor.

---

## Slide 7: Content Smell Catalog (6 Anti-Patterns)

| Smell | Detection Rule | Example |
|---|---|---|
| 🧊 **Static Frame** | motion_density < 0.05 for N seconds | Frozen frame, no movement |
| 😐 **Monotone Valley** | pitch_var < 15 + energy < 0.3 for N seconds | Speaker sounds bored |
| ⏸️ **Pacing Stall** | No scene change for N seconds | Same continuous shot |
| 🔇 **Silence Gap** | Energy ≈ 0 for N seconds | Awkward dead silence |
| ⚡ **Energy Mismatch** | \|audio_pulse - visual_pulse\| > 0.5 | Audio-visual disconnect |
| 💤 **Weak Opening** | excitement < threshold in first 3s | Bad hook |

> Thresholds are **category-specific** — a 5s silence is fatal in gaming but fine in travel.

---

## Slide 8: Viral Comparison Engine

```
Video Title + Genre
       │
       ▼ (Llama 3.2)
  "Optimized 6-word YouTube query"
       │
       ▼ (YouTube Data API v3)
  Top 5 viral videos (sorted by view count)
       │
       ▼ (Llama 3.2)
  Personalized insights comparing your stats vs viral stats
```

**No transcript keywords used** — strictly Title + Genre → Llama → YouTube.

---

## Slide 9: AI Video Coach — Side-by-Side Problem/Fix

Instead of a paragraph, the coach returns **structured pairs**:

| When | ⚠ Problem | ✓ Fix |
|---|---|---|
| 🔴 0-3s | Static opening, excitement=28 | Add text overlay or zoom within 1.5s |
| 🟡 8-14s | 6s dead air, speech drops | Insert B-roll at 9s, add transition at 12s |
| 🔵 22-25s | Monotone valley, energy flat | Vary pitch, add SFX or reaction cut at 23s |

Powered by Llama analyzing every disengagement zone from the attention data.

---

## Slide 10: Upload History & Repeated Mistake Detection

```
Upload #1: ❌ Weak Hook, ❌ Dead Air
Upload #2: ❌ Weak Hook, ✅ Good Pacing
Upload #3: ❌ Weak Hook ← 🔁 CHRONIC PATTERN (3/3 uploads, 100%)
```

- Tracks 6 issue types across all past uploads
- Flags issues at ≥40% recurrence
- Color-coded: 🔴 Chronic (≥75%) | 🟡 Recurring (50-74%) | 🔵 Emerging
- Llama generates **personalized habit-breaking advice**

---

## Slide 11: Viral Score — Before/After

| Factor | Weight | Before | After Fixes |
|---|---|---|---|
| Excitement | 0.25 | 0.42 | 0.67 |
| Hook Strength | 0.20 | 0.30 | 0.60 |
| Pacing | 0.15 | 0.50 | 0.75 |
| Highlight Density | 0.15 | 0.35 | 0.65 |
| Consistency | 0.10 | 0.60 | 0.70 |
| Cleanliness | 0.15 | 0.80 | 0.95 |

> **Before: 42/100 → After: 72/100** (+30 points projected improvement)

---

## Slide 12: Tech Stack Summary

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Framer Motion + Tailwind CSS |
| Backend | Python 3.11 + FastAPI + Uvicorn |
| ML/AI | Whisper, Librosa, OpenCV, Sentence-BERT, Llama 3.2 |
| APIs | YouTube Data API v3, Ollama (local LLM) |
| Storage | SQLite (benchmarks) + JSON (history) |
| Video Processing | FFmpeg (audio extraction) |

---

## Slide 13: Demo Flow (60 seconds)

1. **Upload** a short video clip (15-30s)
2. **Select genre** (Gaming/Sports/Education/Travel)
3. **See the dashboard** — Score, Timeline Heatmap, Traffic Light View
4. **Scroll to AI Coach** — side-by-side problem/fix pairs
5. **Scroll to Viral Compare** — similar YouTube videos + insights
6. **Check History** — upload a second video, see repeated patterns flagged

---

## Slide 14: Impact & Future

### What We Built
- ✅ Real-time, pre-upload video intelligence
- ✅ 4 genre-specific analysis profiles
- ✅ 5 ML models working together
- ✅ Llama-powered personalized coaching
- ✅ Cross-upload pattern detection

### What's Next
- 🚀 Auto-edit: one-click clip trimming based on recommendations
- 🚀 Thumbnail analysis with vision models
- 🚀 A/B test mode for comparing two clips
- 🚀 Cloud deployment with user accounts

---

*Built by Team FlowState* 🚀
