# Project Hook Architect — Final Implementation Plan

> Multi-Modal Attention Intelligence for Content Retention
> **Team:** Stavan · Yash · Piyush · Amit

---

## Project Summary

Build a system that analyzes short-form video to detect attention drop zones, explain their causes, and provide targeted recommendations. Privacy-first: all analysis is content-side only (never tracks viewers).

## Architecture

```
Video Upload → FFmpeg Split → [Audio Analyzer | Visual Analyzer]
                                       ↓              ↓
                              Cross-Modal Attention Engine
                                       ↓
                         [Excitement Index | Segmentation | Content Smells]
                                       ↓
                              Recommendation Engine
                                       ↓
                           Interactive Timeline UI
```

## Tech Stack

| Layer | Stack |
|-------|-------|
| Backend | Python 3.11+, FastAPI, uvicorn |
| Audio | librosa, Whisper, sentence-transformers |
| Visual | OpenCV (headless), numpy |
| AI | Gemini API (google-generativeai) |
| DB | SQLite3 (built-in) |
| Frontend | Vite 5, React 18, Tailwind CSS 3.4, Recharts, wavesurfer.js, Framer Motion |

## Team Division — File Ownership

> **Rule: Only the owner edits their files. Zero conflicts.**

| Member | Owned Files |
|--------|------------|
| **Stavan** | `backend/main.py`, `backend/analyzers/attention_engine.py`, `backend/recommender/recommender.py`, `backend/models/schemas.py`, `backend/requirements.txt`, `README.md` |
| **Yash** | `backend/analyzers/audio_analyzer.py`, `backend/utils/audio_utils.py` |
| **Piyush** | `backend/analyzers/visual_analyzer.py`, `backend/analyzers/benchmarker.py`, `backend/db/database.py`, `backend/utils/video_utils.py` |
| **Amit** | `frontend/` (entire directory) |

## Feature-to-Owner Map (All 26 Features)

| Feature | Owner | Phase |
|---------|-------|-------|
| F1 Audio Energy Pulse | Yash | 1 |
| F2 Semantic Speech Analysis | Yash | 2 |
| F3 Vocal Dynamics Scoring | Yash | 1 |
| F4 Visual Activity Pulse | Piyush | 1 |
| F5 Static Frame Detection | Piyush | 2 |
| F6 Scene Change Frequency | Piyush | 1 |
| F7 Content Heartbeat Monitor | Stavan | 2 |
| F8 Excitement Index (0-100) | Stavan | 1 |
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
| F19 AI Video Coach | Yash + Stavan | 3 |
| F20 Historical Benchmarking | Piyush | 2 |
| F21 Content DNA Profiling | Piyush | 3 |
| F22 Momentum Tracker | Piyush | 3 |
| F23 Predictive Retention Curve | Piyush | 3 |
| F24 A/B Hook Testing | Amit | 3 |
| F25 "Learn Why This Went Viral" | Amit | 3 |
| F26 Auto-Edit Suggestions | Amit | 3 |

## Shared Data Contract (schemas.py)

All backend members output data conforming to these schemas. Stavan defines them, everyone imports them.

```python
# Per-second audio features
class AudioFrame(BaseModel):
    timestamp: float        # seconds
    energy: float           # 0.0-1.0 normalized RMS
    pitch_mean: float       # Hz
    pitch_var: float        # Hz variance
    speech_pace: float      # words per second
    is_silence: bool
    transcript: str = ""    # from Whisper
    semantic_novelty: float = 0.0  # 0.0-1.0

# Per-second visual features
class VisualFrame(BaseModel):
    timestamp: float
    motion_density: float   # 0.0-1.0
    scene_change: bool
    visual_complexity: float # 0.0-1.0
    dominant_color: str = ""

# Fused per-second attention data
class AttentionFrame(BaseModel):
    timestamp: float
    excitement_index: int   # 0-100
    audio_pulse: float      # 0.0-1.0
    visual_pulse: float     # 0.0-1.0
    segment_type: str       # "highlight" | "dead_air"
    content_smells: list[str] = []
    mismatch: bool = False

# Recommendation
class Recommendation(BaseModel):
    timestamp: float
    end_timestamp: float
    type: str               # "fix" | "strength" | "restructure"
    severity: str           # "critical" | "warning" | "info"
    title: str
    suggestion: str
    explanation: str

# Full analysis result
class AnalysisResult(BaseModel):
    video_id: str
    filename: str
    duration: float
    audio_frames: list[AudioFrame]
    visual_frames: list[VisualFrame]
    attention_frames: list[AttentionFrame]
    recommendations: list[Recommendation]
    overall_score: int      # 0-100
    highlight_percentage: float
    dead_air_percentage: float
```

## API Endpoints (Stavan implements)

| Method | Endpoint | Request | Response |
|--------|----------|---------|----------|
| `POST` | `/api/analyze` | Video file (multipart) | `AnalysisResult` |
| `GET` | `/api/results/{id}` | — | `AnalysisResult` |
| `POST` | `/api/compare` | Two video files | `ComparisonResult` |
| `GET` | `/api/results/{id}/recommendations` | — | `list[Recommendation]` |
| `POST` | `/api/coach/{id}` | `{}` | `{coaching_text, highlights[]}` |
| `GET` | `/api/benchmark/{id}` | — | `{relative_score, percentile, insights[]}` |
| `GET` | `/api/momentum/{id}` | — | `{momentum[]}` |
| `GET` | `/api/retention/{id}` | — | `{retention_curve[], final_retention}` |
| `POST` | `/api/ab-test` | Multiple clips (multipart) | `{results[], winner, winner_reason}` |
| `POST` | `/api/analyze-url` | `{url: string}` | `{analysis, viral_techniques[], key_insight}` |
| `GET` | `/api/auto-edit/{id}` | — | `{edit_suggestions[], estimated_improvement}` |
| `GET` | `/api/auto-edit/{id}/export.edl` | — | `.edl` file download |

## Individual Plans

Each member has a dedicated plan file with exact build instructions:

- [implement-stavan.md](file:///Users/stavandesai/RGIT_HACK/implement-stavan.md)
- [implement-yash.md](file:///Users/stavandesai/RGIT_HACK/implement-yash.md)
- [implement-piyush.md](file:///Users/stavandesai/RGIT_HACK/implement-piyush.md)
- [implement-amit.md](file:///Users/stavandesai/RGIT_HACK/implement-amit.md)
- [git-structure.md](file:///Users/stavandesai/RGIT_HACK/git-structure.md)
