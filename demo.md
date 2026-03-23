# Hook Architect — Complete Data Flow

> From the moment a user drags a video file onto the UI to the final recommendation card they read.

---

## The Journey of a Video File

```mermaid
graph TD
    A[🎬 User drops video.mp4] --> B[Frontend: UploadZone.jsx]
    B --> C[POST /api/analyze<br>multipart/form-data]
    C --> D[FastAPI: main.py]
    D --> E[Save to uploads/uuid/]
    E --> F[FFmpeg: extract audio.wav]
    F --> G[Audio Analyzer<br>Yash]
    E --> H[Visual Analyzer<br>Piyush]
    G --> I[list of AudioFrame]
    H --> J[list of VisualFrame]
    I --> K[Attention Engine<br>Stavan]
    J --> K
    K --> L[list of AttentionFrame]
    L --> M[Recommender<br>Stavan]
    M --> N[list of Recommendation]
    L --> O[AnalysisResult JSON]
    N --> O
    O --> P[Frontend renders<br>Timeline + Cards]
```

---

## Step-by-Step Detailed Walkthrough

### Step 1: User Uploads Video
**Where:** `frontend/src/components/UploadZone.jsx`

1. User drags a `.mp4` file onto the drop zone (or clicks to browse).
2. The file is wrapped in a `FormData` object.
3. `api.js` calls `POST http://localhost:8000/api/analyze` with the file as `multipart/form-data`.
4. The UI switches to "Analyzing..." state with a spinner animation.

```
Frontend → POST /api/analyze (body: FormData with video file)
```

---

### Step 2: FastAPI Receives the File
**Where:** `backend/main.py` → `analyze_video()`

1. FastAPI receives the `UploadFile` object.
2. A unique `video_id` is generated: `uuid4()` → e.g. `"a3b8d1b6-0b3b-4b1a-9c1a-1a2b3c4d5e6f"`
3. A directory is created: `uploads/a3b8d1b6.../`
4. The raw video file is saved to: `uploads/a3b8d1b6.../video.mp4`

```python
video_id = str(uuid.uuid4())           # "a3b8d1b6..."
video_dir = "uploads/a3b8d1b6.../"
# File saved to: uploads/a3b8d1b6.../myvideo.mp4
```

---

### Step 3: FFmpeg Extracts Audio
**Where:** `backend/main.py` → `extract_audio()`

1. FFmpeg runs as a subprocess:
   ```bash
   ffmpeg -i uploads/.../myvideo.mp4 -ac 1 -ar 16000 -vn uploads/.../audio.wav -y
   ```
2. Flags explained:
   - `-ac 1` → mono channel (single channel)
   - `-ar 16000` → 16kHz sample rate (optimal for Whisper speech recognition)
   - `-vn` → strip video track, keep only audio
   - `-y` → overwrite if exists
3. Output: a clean `audio.wav` file ready for librosa and Whisper.

---

### Step 4: Audio Analyzer Processes the .wav
**Where:** `backend/analyzers/audio_analyzer.py` → `analyze_audio()` (Yash)

The audio file is processed **second by second**. For a 30-second video, this produces 30 `AudioFrame` objects.

**For each 1-second chunk:**

| Operation | Library | Output Field | Example Value |
|-----------|---------|-------------|---------------|
| Load audio samples | `librosa.load(sr=16000)` | raw samples | `[-0.02, 0.05, ...]` |
| RMS Energy | `np.sqrt(np.mean(segment²))` | `energy` | `0.72` (loud) |
| Pitch Detection | `librosa.pyin()` | `pitch_mean` | `185.0` Hz |
| Pitch Variance | `np.var(pitch_values)` | `pitch_var` | `42.5` Hz |
| Silence Check | `energy < 0.05` | `is_silence` | `False` |
| Whisper Transcription | `whisper.transcribe()` | `transcript` | `"and that's why..."` |
| Word Count / Duration | count words in 1 sec | `speech_pace` | `3.2` words/sec |
| Semantic Novelty | `sentence-transformers` cosine sim | `semantic_novelty` | `0.85` (new info) |

**Example output for second 5:**
```json
{
  "timestamp": 5.0,
  "energy": 0.72,
  "pitch_mean": 185.0,
  "pitch_var": 42.5,
  "speech_pace": 3.2,
  "is_silence": false,
  "transcript": "and that's why this technique works",
  "semantic_novelty": 0.85
}
```

---

### Step 5: Visual Analyzer Processes the Video
**Where:** `backend/analyzers/visual_analyzer.py` → `analyze_visual()` (Piyush)

The video file is processed **second by second** using OpenCV. For a 30-second video, this produces 30 `VisualFrame` objects.

**For each 1-second chunk:**

| Operation | Library | Output Field | Example Value |
|-----------|---------|-------------|---------------|
| Extract middle frame | `cv2.VideoCapture` + seek | grayscale image | 1920×1080 pixels |
| Frame Differencing | `cv2.absdiff(curr, prev)` | `motion_density` | `0.45` (moderate motion) |
| Scene Change | `cv2.compareHist()` correlation < 0.5 | `scene_change` | `True` (cut detected) |
| Edge Density | `cv2.Canny()` edge pixel % | part of `visual_complexity` | `0.38` |
| Color Variance | HSV hue channel variance | part of `visual_complexity` | `0.52` |
| Dominant Color | `frame.mean(axis=0).mean(axis=0)` → hex | `dominant_color` | `"#3a5f8c"` |

**Example output for second 5:**
```json
{
  "timestamp": 5.0,
  "motion_density": 0.45,
  "scene_change": true,
  "visual_complexity": 0.52,
  "dominant_color": "#3a5f8c"
}
```

---

### Step 6: Attention Engine Fuses Both Signals
**Where:** `backend/analyzers/attention_engine.py` → `compute_attention()` (Stavan)

This is the **brain** of the system. It takes each second's `AudioFrame` and `VisualFrame` and produces a unified `AttentionFrame`.

**The Excitement Index Formula:**
```
score = (
    audio.energy        × 0.25    ← How loud/energetic?
  + normalize(pitch_var) × 0.15   ← How dynamic is the voice?
  + normalize(speech_pace) × 0.10 ← How fast are they talking?
  + visual.motion_density × 0.25  ← How much is moving on screen?
  + scene_change(1/0)    × 0.15   ← Did a cut just happen?
  + visual.complexity    × 0.10   ← How visually rich is the frame?
) × 100

Clamped to 0-100.
```

**Segmentation Rule:**
```
if excitement_index < 35 → "dead_air"   (🔴 problem zone)
if excitement_index >= 35 → "highlight"  (🟢 good zone)
```

**Example: Second 5 has audio energy 0.72 + scene change + high motion:**
```
score = (0.72×0.25 + 0.53×0.15 + 0.64×0.10 + 0.45×0.25 + 1.0×0.15 + 0.52×0.10) × 100
      = (0.180 + 0.080 + 0.064 + 0.113 + 0.150 + 0.052) × 100
      = 0.639 × 100
      = 64 → "highlight" ✅
```

**Example output for second 5:**
```json
{
  "timestamp": 5.0,
  "excitement_index": 64,
  "audio_pulse": 0.72,
  "visual_pulse": 0.45,
  "segment_type": "highlight",
  "content_smells": [],
  "mismatch": false
}
```

---

### Step 7: Recommendation Engine Diagnoses Problems
**Where:** `backend/recommender/recommender.py` → `generate_recommendations()` (Stavan)

Scans the `AttentionFrame` list for consecutive `"dead_air"` zones and generates fix suggestions.

**Algorithm:**
1. Find runs of consecutive `dead_air` frames → group into blocks
2. For each block, check **which signal** is the weakest:
   - Audio energy low? → "Increase vocal energy or add background music"
   - Visual motion low? → "Add a cut, zoom, or B-roll footage"
   - Both low? → "This section needs a complete rework"
3. Assign severity: block < 5 sec → `"warning"`, block ≥ 5 sec → `"critical"`

**Example recommendation:**
```json
{
  "timestamp": 12.0,
  "end_timestamp": 19.0,
  "type": "fix",
  "severity": "critical",
  "title": "Dead Air Zone (7 seconds)",
  "suggestion": "Add a visual cut or B-roll — your visual is flat while audio stays moderate",
  "explanation": "7 seconds of low engagement will cause 15-20% of viewers to leave"
}
```

---

### Step 8: AnalysisResult is Assembled
**Where:** `backend/main.py` → end of `analyze_video()`

All the pieces are combined into the final `AnalysisResult`:

```json
{
  "video_id": "a3b8d1b6-0b3b-4b1a-9c1a-1a2b3c4d5e6f",
  "filename": "my_video.mp4",
  "duration": 30.0,
  "overall_score": 58,
  "highlight_percentage": 63.3,
  "dead_air_percentage": 36.7,
  "audio_frames": [ ... 30 AudioFrame objects ... ],
  "visual_frames": [ ... 30 VisualFrame objects ... ],
  "attention_frames": [ ... 30 AttentionFrame objects ... ],
  "recommendations": [ ... N Recommendation objects ... ]
}
```

This result is:
1. **Stored** in `RESULTS_STORE[video_id]` (in-memory dict)
2. **Saved** to SQLite via `database.py` (Piyush's DB layer)
3. **Returned** as the HTTP response to the frontend

---

### Step 9: Frontend Renders the Analysis
**Where:** `frontend/src/App.jsx` + components (Amit)

The JSON response triggers the UI to switch from "Analyzing..." to the full analysis view:

| Component | What It Shows | Data Source |
|-----------|--------------|-------------|
| **ScoreOverview** | Big 0-100 circular gauge | `overall_score` |
| **VideoPlayer** | Synced video playback | original video file |
| **TimelineHeatmap** | Color-coded bar (red→green) | `attention_frames[].excitement_index` |
| **HeartbeatOverlay** | Dual audio/visual pulse waves | `attention_frames[].audio_pulse` + `visual_pulse` |
| **RecommendationCards** | Clickable fix/strength cards | `recommendations[]` |
| **TrafficLightView** | Simplified 🔴🟡🟢 blocks | `attention_frames[].excitement_index` |
| **ContentVitalsDashboard** | Live stats per-second | `attention_frames[]` at `currentTime` |
| **DrillDownPanel** | Click any second → all raw data | all frame arrays at clicked timestamp |

**Interactivity flow:**
1. Video plays → `onProgress` fires every 100ms → updates `currentTime`
2. `currentTime` syncs the white scrub line on the heatmap
3. ContentVitals dashboard updates live stats in real-time
4. User clicks a red zone on heatmap → video seeks to that timestamp
5. User clicks a recommendation card → video jumps to the problem timestamp
6. User clicks a timestamp → DrillDownPanel slides in with all raw metrics

---

## Summary: The Complete Data Pipeline

```
┌─────────────┐    ┌──────────────┐    ┌───────────────────┐
│  video.mp4  │───▶│  FFmpeg      │───▶│  audio.wav        │
│  (user)     │    │  extract     │    │  (16kHz mono)     │
└─────────────┘    └──────────────┘    └─────────┬─────────┘
                                                 │
                                                 ▼
                                       ┌─────────────────────┐
                                       │  YASH: Audio        │
                                       │  librosa → energy   │
                                       │  pyin → pitch       │
                                       │  whisper → text     │
                                       │  transformers → sem │
                                       └─────────┬───────────┘
                                                 │
                                        30 × AudioFrame
                                                 │
┌─────────────┐                                  ▼
│  video.mp4  │                        ┌─────────────────────┐
│  (same)     │───────────────────────▶│  STAVAN: Attention  │
└─────────────┘                        │  Engine (FUSION)    │
       │                               │                     │
       ▼                               │  6 signals → 0-100 │
┌─────────────────────┐                │  segment: HL / DA   │
│  PIYUSH: Visual     │                └─────────┬───────────┘
│  cv2 → motion       │                         │
│  hist → scene cuts   │                30 × AttentionFrame
│  canny → complexity  │                         │
└─────────┬───────────┘                         ▼
          │                            ┌─────────────────────┐
 30 × VisualFrame ────────────────────▶│  STAVAN: Recommender│
                                       │  dead_air blocks    │
                                       │  diagnose cause     │
                                       │  fix suggestions    │
                                       └─────────┬───────────┘
                                                 │
                                          N × Recommendation
                                                 │
                                                 ▼
                                       ┌─────────────────────┐
                                       │  AnalysisResult     │
                                       │  score: 58/100      │
                                       │  highlights: 63%    │
                                       │  dead_air: 37%      │
                                       └─────────┬───────────┘
                                                 │
                                            JSON response
                                                 │
                                                 ▼
                                       ┌─────────────────────┐
                                       │  AMIT: React UI     │
                                       │  Heatmap + Cards    │
                                       │  Video + Heartbeat  │
                                       │  Drill-down + Coach │
                                       └─────────────────────┘
```

---

## Timing Estimates (30-second video)

| Stage | Estimated Time | Bottleneck |
|-------|---------------|------------|
| File upload | ~1 sec | Network speed |
| FFmpeg extract | ~2 sec | CPU |
| Audio analysis (librosa) | ~3 sec | CPU |
| Whisper transcription | ~8 sec | GPU/CPU (largest bottleneck) |
| Semantic similarity | ~2 sec | CPU |
| Visual analysis (OpenCV) | ~4 sec | CPU |
| Attention fusion | < 0.1 sec | Pure math |
| Recommendations | < 0.1 sec | Pure logic |
| **Total** | **~20 sec** | Whisper is the bottleneck |

> Audio and Visual analysis run **sequentially** (not parallel) in the current design. If GPU is available, Whisper will be significantly faster.
