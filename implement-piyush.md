# Piyush's Implementation Plan — Project Hook Architect

> **Role:** Visual Activity Analyzer + Benchmarking Engine
> **Branch:** `piyush/visual`

---

## Context for AI Assistant

You are helping Piyush build the **visual analysis pipeline** and **historical benchmarking engine** for Project Hook Architect — a multi-modal attention intelligence system for video content retention. Piyush extracts per-second visual features from video frames and builds the comparative analytics engine.

**How your code fits in the system:**
1. Stavan's `main.py` calls `analyze_visual(video_path)` with the original video file
2. Your function returns `list[VisualFrame]` — per-second visual features
3. Stavan's `attention_engine.py` fuses your output with Yash's audio data to compute engagement scores
4. Your benchmarking engine compares videos against historical data for the brownie points features

**Data contract — your function must return objects matching this schema:**

```python
class VisualFrame(BaseModel):
    timestamp: float        # seconds from video start (0.0, 1.0, 2.0, ...)
    motion_density: float   # 0.0-1.0 pixel change ratio between frames
    scene_change: bool      # True if scene/cut detected
    visual_complexity: float # 0.0-1.0 edge density + color variance
    dominant_color: str = "" # hex color string
```

**Import this from:** `from models.schemas import VisualFrame`

---

## Files You Own (ONLY edit these)

```
backend/
├── analyzers/
│   ├── visual_analyzer.py    # OpenCV visual analysis pipeline
│   └── benchmarker.py        # Historical comparison engine
├── db/
│   └── database.py           # SQLite operations
└── utils/
    └── video_utils.py        # Video processing helpers
```

---

## Phase 1: Core Visual Analysis (Hours 0-8)

### Step 1.1 — Frame Extraction + Motion Density (Hour 0-4)

**File: `backend/analyzers/visual_analyzer.py`**

```python
import cv2
import numpy as np
from models.schemas import VisualFrame

def analyze_visual(video_path: str, fps_sample: int = 2) -> list[VisualFrame]:
    """
    Analyze a video file and return per-second VisualFrame features.
    
    ALGORITHM:
    1. Open video with OpenCV
    2. Sample frames at {fps_sample} fps (2 fps = 2 frames per second)
    3. For each second, compare consecutive frames:
       a. Convert to grayscale
       b. Compute absolute pixel difference → motion_density
       c. Detect scene changes via histogram comparison
       d. Compute visual_complexity via Canny edge detection
    4. Return list of VisualFrame, one per second
    """
    
    cap = cv2.VideoCapture(video_path)
    original_fps = cap.get(cv2.CAP_PROP_FPS)
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    duration = total_frames / original_fps
    
    # Calculate frame interval for sampling
    frame_interval = int(original_fps / fps_sample)
    
    frames = []
    prev_gray = None
    prev_hist = None
    
    for sec in range(int(duration)):
        # Seek to the middle of this second
        frame_num = int((sec + 0.5) * original_fps)
        cap.set(cv2.CAP_PROP_POS_FRAMES, frame_num)
        ret, frame = cap.read()
        
        if not ret:
            continue
        
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        
        # --- Motion Density ---
        if prev_gray is not None:
            diff = cv2.absdiff(gray, prev_gray)
            motion_pixels = np.sum(diff > 25)  # threshold for "meaningful" change
            total_pixels = diff.shape[0] * diff.shape[1]
            motion_density = float(motion_pixels / total_pixels)
        else:
            motion_density = 0.0
        
        # --- Scene Change Detection ---
        hist = cv2.calcHist([gray], [0], None, [256], [0, 256])
        hist = cv2.normalize(hist, hist).flatten()
        
        scene_change = False
        if prev_hist is not None:
            correlation = cv2.compareHist(hist, prev_hist, cv2.HISTCMP_CORREL)
            scene_change = correlation < 0.5  # low correlation = scene change
        
        # --- Visual Complexity (Edge Density) ---
        edges = cv2.Canny(gray, 50, 150)
        edge_density = float(np.sum(edges > 0) / (edges.shape[0] * edges.shape[1]))
        
        # Color variance (in HSV space)
        hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
        color_var = float(np.std(hsv[:, :, 0]) / 180.0)  # normalize hue std
        
        visual_complexity = min((edge_density * 0.6 + color_var * 0.4) * 3.0, 1.0)
        
        # --- Dominant Color ---
        avg_color = frame.mean(axis=0).mean(axis=0).astype(int)  # BGR
        dominant_color = "#{:02x}{:02x}{:02x}".format(avg_color[2], avg_color[1], avg_color[0])
        
        frames.append(VisualFrame(
            timestamp=float(sec),
            motion_density=min(motion_density * 5.0, 1.0),  # scale up
            scene_change=scene_change,
            visual_complexity=visual_complexity,
            dominant_color=dominant_color,
        ))
        
        prev_gray = gray
        prev_hist = hist
    
    cap.release()
    return frames
```

### Step 1.2 — Scene Change Frequency + Database Setup (Hour 4-8)

**File: `backend/db/database.py`**

```python
import sqlite3
import json
import os

DB_PATH = "hook_architect.db"

def init_db():
    """Create tables for storing analysis results and historical data."""
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("""
        CREATE TABLE IF NOT EXISTS analysis_results (
            video_id TEXT PRIMARY KEY,
            filename TEXT,
            duration REAL,
            overall_score INTEGER,
            highlight_pct REAL,
            dead_air_pct REAL,
            audio_data TEXT,      -- JSON serialized
            visual_data TEXT,     -- JSON serialized
            attention_data TEXT,  -- JSON serialized
            recommendations TEXT, -- JSON serialized
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    c.execute("""
        CREATE TABLE IF NOT EXISTS content_dna (
            video_id TEXT PRIMARY KEY,
            dna_profile TEXT,     -- JSON serialized DNA fingerprint
            FOREIGN KEY (video_id) REFERENCES analysis_results(video_id)
        )
    """)
    conn.commit()
    conn.close()

def save_result(video_id: str, result_dict: dict):
    """Save an AnalysisResult to the database."""
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("""
        INSERT OR REPLACE INTO analysis_results 
        (video_id, filename, duration, overall_score, highlight_pct, dead_air_pct,
         audio_data, visual_data, attention_data, recommendations)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        video_id, result_dict["filename"], result_dict["duration"],
        result_dict["overall_score"], result_dict["highlight_percentage"],
        result_dict["dead_air_percentage"],
        json.dumps([f.dict() for f in result_dict["audio_frames"]]),
        json.dumps([f.dict() for f in result_dict["visual_frames"]]),
        json.dumps([f.dict() for f in result_dict["attention_frames"]]),
        json.dumps([r.dict() for r in result_dict["recommendations"]]),
    ))
    conn.commit()
    conn.close()

def get_all_results() -> list[dict]:
    """Get all stored analysis results for benchmarking."""
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT video_id, filename, overall_score, highlight_pct, duration FROM analysis_results ORDER BY created_at DESC")
    rows = c.fetchall()
    conn.close()
    return [{"video_id": r[0], "filename": r[1], "overall_score": r[2], "highlight_pct": r[3], "duration": r[4]} for r in rows]
```

**File: `backend/utils/video_utils.py`**

```python
import cv2

def get_video_metadata(video_path: str) -> dict:
    """Extract video metadata: duration, fps, resolution."""
    cap = cv2.VideoCapture(video_path)
    fps = cap.get(cv2.CAP_PROP_FPS)
    frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    duration = frame_count / fps if fps > 0 else 0
    cap.release()
    return {"fps": fps, "frame_count": frame_count, "width": width, "height": height, "duration": duration}
```

---

## Phase 2: Static Frame Detection + Historical Benchmarking (Hours 8-14)

### Step 2.1 — Static Frame Detection (Hour 8-10)

**Add to `visual_analyzer.py`:**

```python
def detect_static_frames(frames: list[VisualFrame], threshold: float = 0.05, min_duration: int = 10) -> list[dict]:
    """
    F5: Find sequences where motion_density stays below threshold 
    for min_duration consecutive seconds.
    Returns list of {start: float, end: float, duration: int}
    """
    static_zones = []
    streak_start = None
    
    for frame in frames:
        if frame.motion_density < threshold:
            if streak_start is None:
                streak_start = frame.timestamp
        else:
            if streak_start is not None:
                duration = frame.timestamp - streak_start
                if duration >= min_duration:
                    static_zones.append({
                        "start": streak_start,
                        "end": frame.timestamp,
                        "duration": int(duration)
                    })
                streak_start = None
    
    return static_zones
```

### Step 2.2 — Historical Trend Benchmarking Engine (Hour 10-14)

**File: `backend/analyzers/benchmarker.py`**

```python
import json
import numpy as np
from db.database import get_all_results, save_result

def compute_benchmark(current_result: dict, history: list[dict] = None) -> dict:
    """
    F20: Compare current video against historical data.
    
    Returns:
    {
        "relative_score": "+12" or "-8" vs average,
        "percentile": 75,  # where this video ranks
        "best_match": {"video_id": ..., "similarity": 0.85},
        "insights": ["Your energy is 15% lower than your average", ...]
    }
    """
    if not history:
        history = get_all_results()
    
    if len(history) == 0:
        return {"relative_score": "N/A", "percentile": 50, "insights": ["No historical data yet. Analyze more videos to unlock benchmarking."]}
    
    avg_score = np.mean([h["overall_score"] for h in history])
    current_score = current_result["overall_score"]
    
    diff = current_score - avg_score
    percentile = sum(1 for h in history if h["overall_score"] <= current_score) / len(history) * 100
    
    insights = []
    if diff > 10:
        insights.append(f"This video scores {int(diff)} points ABOVE your average — great job!")
    elif diff < -10:
        insights.append(f"This video scores {int(abs(diff))} points BELOW your average — needs work.")
    
    avg_highlight = np.mean([h["highlight_pct"] for h in history])
    if current_result["highlight_percentage"] < avg_highlight - 10:
        insights.append(f"Highlight percentage is {int(avg_highlight - current_result['highlight_percentage'])}% lower than your norm.")
    
    return {
        "relative_score": f"{'+' if diff >= 0 else ''}{int(diff)}",
        "percentile": int(percentile),
        "insights": insights,
    }
```

---

## Phase 3: Content DNA + Momentum Tracker (Hours 14-20)

### Step 3.1 — Content DNA Profiling (Hour 14-17)

**Add to `benchmarker.py`:**

```python
def compute_content_dna(attention_frames: list, visual_frames: list) -> dict:
    """
    F21: Create a DNA fingerprint for the video.
    
    DNA profile is a dict of pattern descriptors:
    {
        "avg_excitement": 62,
        "excitement_variance": 15.3,
        "scene_change_frequency": 0.4,  # changes per second
        "avg_motion": 0.45,
        "energy_pattern": [high, low, high, medium, ...],  # per-5-sec summary
        "pacing_rhythm": 8.2,  # avg seconds between scene changes
    }
    """
    dna = {
        "avg_excitement": int(np.mean([f.excitement_index for f in attention_frames])),
        "excitement_variance": float(np.std([f.excitement_index for f in attention_frames])),
        "scene_change_frequency": sum(1 for f in visual_frames if f.scene_change) / len(visual_frames),
        "avg_motion": float(np.mean([f.motion_density for f in visual_frames])),
    }
    
    # Energy pattern: summarize every 5 seconds
    pattern = []
    for i in range(0, len(attention_frames), 5):
        chunk = attention_frames[i:i+5]
        avg = np.mean([f.excitement_index for f in chunk])
        if avg >= 70: pattern.append("high")
        elif avg >= 40: pattern.append("medium")
        else: pattern.append("low")
    dna["energy_pattern"] = pattern
    
    # Pacing rhythm
    scene_times = [f.timestamp for f in visual_frames if f.scene_change]
    if len(scene_times) > 1:
        gaps = [scene_times[i+1] - scene_times[i] for i in range(len(scene_times)-1)]
        dna["pacing_rhythm"] = float(np.mean(gaps))
    else:
        dna["pacing_rhythm"] = float(len(visual_frames))  # no cuts = entire duration
    
    return dna

def compare_dna(dna_a: dict, dna_b: dict) -> dict:
    """Compare two DNA profiles and return similarity + differences."""
    similarity = 0.0
    diffs = []
    
    # Compare numeric fields
    for key in ["avg_excitement", "scene_change_frequency", "avg_motion", "pacing_rhythm"]:
        if key in dna_a and key in dna_b:
            diff = abs(dna_a[key] - dna_b[key])
            max_val = max(abs(dna_a[key]), abs(dna_b[key]), 1)
            field_sim = 1.0 - (diff / max_val)
            similarity += field_sim * 0.25
            if diff / max_val > 0.3:
                diffs.append(f"{key}: {dna_a[key]:.1f} vs {dna_b[key]:.1f}")
    
    return {"similarity": round(similarity, 2), "differences": diffs}
```

### Step 3.2 — Momentum Tracker + Predictive Retention Curve (Hour 17-20)

**Add to `benchmarker.py`:**

```python
def compute_momentum(attention_frames: list, historical_avg_curve: list = None) -> list[dict]:
    """
    F22: Cricket run-rate inspired pacing tracker.
    
    For each second, compute:
    - Current cumulative engagement pace
    - Required pace to match historical average
    - Status: "ahead" | "behind" | "on_pace"
    """
    if not historical_avg_curve:
        # Default: assume engagement should stay above 50
        historical_avg_curve = [50.0] * len(attention_frames)
    
    momentum = []
    cumulative_actual = 0.0
    cumulative_expected = 0.0
    
    for i, frame in enumerate(attention_frames):
        cumulative_actual += frame.excitement_index
        cumulative_expected += historical_avg_curve[min(i, len(historical_avg_curve)-1)]
        
        avg_actual = cumulative_actual / (i + 1)
        avg_expected = cumulative_expected / (i + 1)
        
        if avg_actual > avg_expected + 5:
            status = "ahead"
        elif avg_actual < avg_expected - 5:
            status = "behind"
        else:
            status = "on_pace"
        
        momentum.append({
            "timestamp": frame.timestamp,
            "actual_pace": round(avg_actual, 1),
            "expected_pace": round(avg_expected, 1),
            "status": status,
        })
    
    return momentum

def predict_retention_curve(attention_frames: list) -> list[dict]:
    """
    F23: Predict viewer retention based on engagement patterns.
    
    Simple model: retention drops faster during dead_air segments.
    Starting at 100% and decreasing based on excitement index:
    - High excitement (>70): retention holds (0.1% drop/sec)
    - Medium (40-70): normal drop (0.5% drop/sec) 
    - Low (<40): accelerated drop (2% drop/sec)
    """
    retention = 100.0
    curve = []
    
    for frame in attention_frames:
        if frame.excitement_index >= 70:
            drop = 0.1
        elif frame.excitement_index >= 40:
            drop = 0.5
        else:
            drop = 2.0
        
        retention = max(0, retention - drop)
        curve.append({
            "timestamp": frame.timestamp,
            "predicted_retention": round(retention, 1),
            "engagement": frame.excitement_index,
        })
    
    return curve
```

---

## Phase 4: Testing & Polish (Hours 20-24)

- Test with 5+ diverse real videos (different durations, content types)
- Verify visual features are within 0.0-1.0 range after normalization
- Test benchmarker with 2+ videos in database
- Help Stavan with end-to-end integration testing
- Handle edge cases: black frames, very dark videos, screen recordings with no motion

---

## Git Commands

```bash
# You push SECOND at every sync point (after Yash, before Stavan)
git fetch origin
git rebase origin/main
git add .
git commit -m "feat(visual): <description>"
git push origin piyush/visual
# Create PR → piyush/visual → main → Merge
# Then tell Stavan he can push
```
