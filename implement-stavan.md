# Stavan's Implementation Plan — Project Hook Architect

> **Role:** Project Lead + Cross-Modal Engine + Recommendation Engine
> **Branch:** `stavan/core`

---

## Context for AI Assistant

You are helping Stavan build the **core backbone** of Project Hook Architect — a multi-modal attention intelligence system for video content retention. Stavan owns: the FastAPI application, the cross-modal attention engine that fuses audio + visual signals, the recommendation engine, and all shared data schemas.

**Other team members are building:**
- **Yash** → `audio_analyzer.py` — returns `list[AudioFrame]` per-second audio features
- **Piyush** → `visual_analyzer.py` — returns `list[VisualFrame]` per-second visual features
- **Amit** → `frontend/` — React + Tailwind UI consuming the API

Stavan's code **receives** data from Yash's audio analyzer and Piyush's visual analyzer, **fuses** them into attention scores, and **generates** recommendations. The frontend calls Stavan's API endpoints.

---

## Files You Own (ONLY edit these)

```
backend/
├── main.py                          # FastAPI app, routes, CORS, file upload
├── analyzers/
│   └── attention_engine.py          # Cross-modal fusion, scoring, segmentation
├── recommender/
│   └── recommender.py               # Recommendation generation
├── models/
│   └── schemas.py                   # ALL shared Pydantic models
├── requirements.txt                 # Python dependencies
README.md
```

---

## Shared Data Schemas (schemas.py)

You define these. Everyone else imports them. **This is the contract.**

```python
from pydantic import BaseModel

class AudioFrame(BaseModel):
    timestamp: float        # seconds from video start
    energy: float           # 0.0-1.0 normalized RMS energy
    pitch_mean: float       # Hz mean pitch
    pitch_var: float        # Hz pitch variance (higher = more dynamic)
    speech_pace: float      # words per second (0 if silence)
    is_silence: bool        # True if no speech/audio detected
    transcript: str = ""    # Whisper transcription for this second
    semantic_novelty: float = 0.0  # 0.0-1.0 how different from previous segments

class VisualFrame(BaseModel):
    timestamp: float
    motion_density: float   # 0.0-1.0 pixel change ratio between frames
    scene_change: bool      # True if scene/cut detected
    visual_complexity: float # 0.0-1.0 edge density + color variance
    dominant_color: str = "" # hex color

class AttentionFrame(BaseModel):
    timestamp: float
    excitement_index: int   # 0-100 unified score
    audio_pulse: float      # 0.0-1.0 normalized audio energy
    visual_pulse: float     # 0.0-1.0 normalized visual activity
    segment_type: str       # "highlight" | "dead_air"
    content_smells: list[str] = []  # e.g. ["static_frame", "monotone_valley"]
    mismatch: bool = False  # True if audio/visual are out of sync

class Recommendation(BaseModel):
    timestamp: float        # start of the issue (seconds)
    end_timestamp: float    # end of the issue (seconds)
    type: str               # "fix" | "strength" | "restructure"
    severity: str           # "critical" | "warning" | "info"
    title: str              # short label, e.g. "Dead Air Zone"
    suggestion: str         # actionable fix, e.g. "Add a visual cut or B-roll here"
    explanation: str        # why this matters

class AnalysisResult(BaseModel):
    video_id: str
    filename: str
    duration: float
    audio_frames: list[AudioFrame]
    visual_frames: list[VisualFrame]
    attention_frames: list[AttentionFrame]
    recommendations: list[Recommendation]
    overall_score: int      # 0-100 average excitement index
    highlight_percentage: float  # % of video that's "highlight"
    dead_air_percentage: float   # % of video that's "dead_air"

class ComparisonResult(BaseModel):
    video_a: AnalysisResult
    video_b: AnalysisResult
    score_diff: int
    improvement_areas: list[str]
```

---

## Phase 1: Project Scaffold + Attention Engine Core (Hours 0-8)

### Step 1.1 — Project Scaffold (Hour 0-2)

> **✅ THIS STEP IS ALREADY DONE FOR YOU!**
> The `main.py` skeleton with all 12 routes, `schemas.py`, and `requirements.txt` have been pre-created.
> Please review `backend/main.py` and `backend/models/schemas.py`.

**Fill out the TODOs in the FastAPI application setup.**

**File: `backend/main.py`**
```python
# EXACT structure to build:
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uuid, os, shutil, subprocess

app = FastAPI(title="Hook Architect API", version="1.0.0")

# CORS for frontend (Amit's Vite dev server runs on port 5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
RESULTS_STORE = {}  # in-memory for hackathon, dict[str, AnalysisResult]

@app.post("/api/analyze")
async def analyze_video(file: UploadFile = File(...)):
    """
    1. Save uploaded video to UPLOAD_DIR/{video_id}/
    2. FFmpeg: extract audio to .wav
    3. Call Yash's audio_analyzer.analyze_audio(wav_path) → list[AudioFrame]
    4. Call Piyush's visual_analyzer.analyze_visual(video_path) → list[VisualFrame]
    5. Call attention_engine.compute_attention(audio, visual) → list[AttentionFrame]
    6. Call recommender.generate_recommendations(attention) → list[Recommendation]
    7. Build AnalysisResult, store in RESULTS_STORE, return it
    """

@app.get("/api/results/{video_id}")
async def get_results(video_id: str):
    """Return stored AnalysisResult by video_id"""

@app.post("/api/compare")
async def compare_videos(file_a: UploadFile, file_b: UploadFile):
    """Analyze both videos and return ComparisonResult"""

@app.get("/api/results/{video_id}/recommendations")
async def get_recommendations(video_id: str):
    """Return only the recommendations list"""

# ─── Phase 3 endpoints (Nice-to-Have) ───

@app.post("/api/coach/{video_id}")
async def coach(video_id: str):
    """
    F19: Send stored analysis to Gemini AI Coach.
    1. Get stored AnalysisResult
    2. Build summary of top recommendations + attention data
    3. Call ai_coach_explain() from recommender.py
    4. Return {coaching_text: str, highlights: [{timestamp, label}]}
    """

@app.get("/api/benchmark/{video_id}")
async def benchmark(video_id: str):
    """
    F20: Compare video against historical data.
    1. Get stored AnalysisResult
    2. Call Piyush's benchmarker.compute_benchmark()
    3. Return {relative_score, percentile, insights[], history[]}
    """

@app.get("/api/momentum/{video_id}")
async def momentum(video_id: str):
    """
    F22: Get momentum tracker data.
    1. Get stored attention_frames
    2. Call Piyush's benchmarker.compute_momentum()
    3. Return {momentum: [{timestamp, actual_pace, expected_pace, status}]}
    """

@app.get("/api/retention/{video_id}")
async def retention(video_id: str):
    """
    F23: Get predictive retention curve.
    1. Get stored attention_frames
    2. Call Piyush's benchmarker.predict_retention_curve()
    3. Return {retention_curve: [{timestamp, predicted_retention, engagement}], final_retention}
    """

@app.post("/api/ab-test")
async def ab_test(clips: list[UploadFile] = File(...)):
    """
    F24: A/B test multiple intro clips.
    1. For each clip: run full analysis pipeline (first 10 seconds only)
    2. Score each clip on avg_excitement and first_3sec_score
    3. Return {results[], winner, winner_reason}
    """

@app.post("/api/analyze-url")
async def analyze_url(body: dict):
    """
    F25: Download + analyze video from public URL.
    1. Download video from body["url"] using yt-dlp or requests
    2. Run full analysis pipeline
    3. Detect viral techniques (pattern interrupts, energy spikes)
    4. Return {analysis: AnalysisResult, viral_techniques[], key_insight}
    """

@app.get("/api/auto-edit/{video_id}")
async def auto_edit(video_id: str):
    """
    F26: Generate auto-edit suggestions.
    1. Get stored analysis + recommendations
    2. Convert recommendations into edit timeline (cuts, zooms, B-roll zones)
    3. Return {edit_suggestions[], estimated_improvement, edl_download_url}
    """

@app.get("/api/auto-edit/{video_id}/export.edl")
async def export_edl(video_id: str):
    """F26: Export edit decision list as .edl file for Premiere/DaVinci."""
```

**File: `backend/requirements.txt`**
```
fastapi==0.110.0
uvicorn==0.27.1
python-multipart==0.0.9
ffmpeg-python==0.2.0
librosa==0.10.1
soundfile==0.12.1
opencv-python-headless==4.9.0.80
numpy==1.26.4
openai-whisper
torch
sentence-transformers==2.3.1
google-generativeai==0.4.1
pydantic==2.6.1
```

**FFmpeg extraction helper (in main.py or a util):**
```python
def extract_audio(video_path: str, output_path: str):
    """ffmpeg -i video.mp4 -ac 1 -ar 16000 -vn audio.wav"""
    subprocess.run([
        "ffmpeg", "-i", video_path,
        "-ac", "1", "-ar", "16000", "-vn",
        output_path, "-y"
    ], check=True, capture_output=True)
```

### Step 1.2 — Attention Engine: Excitement Index + Segmentation (Hour 2-8)

**File: `backend/analyzers/attention_engine.py`**

This is the brain of the system. It takes Yash's `AudioFrame` list and Piyush's `VisualFrame` list, fuses them per-second.

```python
# EXACT logic to implement:

WEIGHTS = {
    "audio_energy": 0.25,
    "pitch_var": 0.15,
    "speech_pace": 0.10,
    "motion_density": 0.25,
    "scene_changes": 0.15,
    "visual_complexity": 0.10,
}

DEAD_AIR_THRESHOLD = 35  # excitement index below this = dead air

def compute_attention(
    audio_frames: list[AudioFrame],
    visual_frames: list[VisualFrame]
) -> list[AttentionFrame]:
    """
    For each second t:
    1. Get audio[t] and visual[t]
    2. Compute excitement_index:
       score = (audio.energy * 0.25 +
                normalize(audio.pitch_var) * 0.15 +
                normalize(audio.speech_pace) * 0.10 +
                visual.motion_density * 0.25 +
                (1.0 if visual.scene_change else 0.0) * 0.15 +
                visual.visual_complexity * 0.10) * 100
       Clamp to 0-100.
    3. segment_type = "dead_air" if score < DEAD_AIR_THRESHOLD else "highlight"
    4. audio_pulse = audio.energy (for heartbeat vis)
    5. visual_pulse = visual.motion_density (for heartbeat vis)
    6. Return AttentionFrame
    """

def detect_content_smells(attention_frames: list[AttentionFrame],
                          audio_frames: list[AudioFrame],
                          visual_frames: list[VisualFrame]) -> list[AttentionFrame]:
    """
    Post-process: scan for named patterns and add to content_smells[]:
    - "static_frame": motion_density < 0.05 for 10+ consecutive seconds
    - "monotone_valley": pitch_var < 10 Hz for 8+ consecutive seconds
    - "pacing_stall": no scene_change for 15+ consecutive seconds
    - "energy_mismatch": audio.energy > 0.7 but visual.motion_density < 0.2 (or vice versa)
    Also set mismatch=True for energy_mismatch frames.
    """
```

---

## Phase 2: Content Heartbeat + Recommendation Engine (Hours 8-14)

### Step 2.1 — Content Heartbeat Monitor (Hour 8-10)

**Add to `attention_engine.py`:**

The heartbeat is already partially built (audio_pulse + visual_pulse). Enhance it:

```python
def compute_heartbeat_zones(attention_frames: list[AttentionFrame]) -> list[dict]:
    """
    Identify zones where BOTH pulses drop below 0.2 = "flatline"
    Identify zones where pulses diverge by > 0.5 = "mismatch"
    Return list of {start, end, type: "flatline"|"mismatch"|"sync"}
    This feeds the HeartbeatOverlay component on the frontend.
    """
```

### Step 2.2 — Recommendation Engine (Hour 10-14)

**File: `backend/recommender/recommender.py`**

```python
def generate_recommendations(
    attention_frames: list[AttentionFrame],
    audio_frames: list[AudioFrame],
    visual_frames: list[VisualFrame],
    history: dict = None
) -> list[Recommendation]:
    """
    ALGORITHM:
    1. Find all dead_air segments (consecutive frames with segment_type="dead_air")
    2. For each dead_air segment:
       a. Diagnose PRIMARY cause by checking which signal is lowest:
          - If audio.energy is low → suggest "Increase vocal energy or add music"
          - If visual.motion_density is low → suggest "Add a cut, zoom, or B-roll"
          - If both low → suggest "This section needs a complete rework"
       b. Check content_smells for specific named patterns and give smell-specific advice
       c. Create Recommendation with type="fix", severity based on segment length:
          - < 5 sec → "warning"
          - >= 5 sec → "critical"
    3. If mismatch detected:
       - Recommend matching energy levels
    4. Return sorted by timestamp
    """
```

**F16 — Timestamped Fix Suggestions:** Each recommendation has exact start/end timestamps and plain-English suggestion.

---

## Phase 3: Advanced Features (Hours 14-20)

### Step 3.1 — Engagement Mismatch Detector (Hour 14-15)

Already partially built via `detect_content_smells`. Enhance by computing a `mismatch_score` per frame:
```python
mismatch_score = abs(audio_pulse - visual_pulse)
# If mismatch_score > 0.5 for 3+ seconds → flag as mismatch zone
```

### Step 3.2 — Content Smell Catalog (Hour 15-17)

Expand the `detect_content_smells` function with all named patterns:

| Smell Name | Condition | Suggestion |
|-----------|-----------|------------|
| `static_frame` | motion < 0.05 for 10+ sec | "Add visual variety — cut, zoom, or B-roll" |
| `monotone_valley` | pitch_var < 10 Hz for 8+ sec | "Vary your vocal tone — ask a question, emphasize a word" |
| `pacing_stall` | no scene_change for 15+ sec | "Break up the shot — add a transition or angle change" |
| `energy_mismatch` | audio high + visual low (or vice versa) | "Match your energy — if speaking excitedly, add visual movement" |
| `silent_dead_zone` | is_silence for 5+ sec | "Fill the silence — add music, SFX, or voiceover" |
| `opening_weak` | first 3 sec excitement < 40 | "Your hook is weak — start with your most energetic moment" |

### Step 3.3 — "What's Working" Mode + "Build from Best Moment" (Hour 17-20)

**Add to `recommender.py`:**

```python
def find_strengths(attention_frames: list[AttentionFrame]) -> list[Recommendation]:
    """
    F17: Find top 20% excitement moments.
    Create Recommendation with type="strength":
    - "Your transition at 0:08 is in the top 10% — this is a signature move"
    - "The energy spike at 0:22 is excellent — you peaked here"
    """

def suggest_restructure(attention_frames: list[AttentionFrame]) -> Recommendation:
    """
    F18: Find the single highest excitement moment.
    Suggest: "Your strongest 3 seconds are at {peak}. What if your video
    OPENED with this energy?"
    Return type="restructure"
    """
```

### Step 3.4 — AI Video Coach (Hour 18-20, with Yash)

**Add to `recommender.py`:**

```python
import google.generativeai as genai

def ai_coach_explain(
    recommendations: list[Recommendation],
    attention_summary: dict
) -> str:
    """
    F19: Send the top 3 recommendations + attention summary to Gemini.
    Prompt: "You are a video content coach. Given this analysis data,
    explain to the creator in a friendly, encouraging tone what they
    should change and why. Be specific with timestamps."
    Return Gemini's response as a coaching narrative.
    """
```

---

## Phase 4: Polish & Integration Testing (Hours 20-24)

- End-to-end test: upload a real video → verify full pipeline → check UI displays correctly
- Fix any schema mismatches between audio/visual analyzers and attention engine
- Write `README.md` with setup instructions and demo script
- Handle edge cases: very short videos (<5 sec), silent videos, screen recordings
- Coordinate final git sync with all members

---

## Git Commands

```bash
# Phase sync (do this at hour 8, 14, 20, 24)
# Wait for Yash and Piyush to merge first, then:
git fetch origin
git rebase origin/main
git add .
git commit -m "feat(engine): <description>"
git push origin stavan/core
# Create PR → stavan/core → main → Merge
# Then tell Amit to sync
```
