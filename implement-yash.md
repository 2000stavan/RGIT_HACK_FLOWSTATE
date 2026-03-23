# Yash's Implementation Plan — Project Hook Architect

> **Role:** Audio Signal Analyzer + Speech/NLP Pipeline
> **Branch:** `yash/audio`

---

## Context for AI Assistant

You are helping Yash build the **audio analysis pipeline** for Project Hook Architect — a multi-modal attention intelligence system for video content retention. Yash owns the audio analyzer that extracts per-second audio features from video files.

**How your code fits in the system:**
1. Stavan's `main.py` calls `analyze_audio(wav_path)` with a `.wav` file extracted by FFmpeg
2. Your function returns `list[AudioFrame]` — per-second audio features
3. Stavan's `attention_engine.py` fuses your output with Piyush's visual data to compute engagement scores
4. The frontend displays your data as part of the interactive timeline

**You do NOT need to handle:** video upload, FFmpeg extraction, visual analysis, scoring, recommendations, or UI. Only audio analysis.

**Data contract — your function must return objects matching this schema:**

```python
class AudioFrame(BaseModel):
    timestamp: float        # seconds from video start (0.0, 1.0, 2.0, ...)
    energy: float           # 0.0-1.0 normalized RMS energy
    pitch_mean: float       # Hz mean pitch for this second
    pitch_var: float        # Hz pitch variance (higher = more vocal dynamism)
    speech_pace: float      # words per second (0 if silence)
    is_silence: bool        # True if segment has no meaningful audio
    transcript: str = ""    # Whisper transcription for this second
    semantic_novelty: float = 0.0  # 0.0-1.0 (1.0 = completely new content)
```

**Import this from:** `from models.schemas import AudioFrame`

---

## Files You Own (ONLY edit these)

```
backend/
├── analyzers/
│   └── audio_analyzer.py    # Main audio analysis pipeline
└── utils/
    └── audio_utils.py        # Helper functions for audio processing
```

---

## Phase 1: Core Audio Analysis (Hours 0-8)

### Step 1.1 — Basic Audio Feature Extraction (Hour 0-4)

**File: `backend/analyzers/audio_analyzer.py`**

**Build the core `analyze_audio` function using librosa:**

```python
import librosa
import numpy as np
from models.schemas import AudioFrame

def analyze_audio(audio_path: str, sr: int = 16000) -> list[AudioFrame]:
    """
    Analyze a .wav audio file and return per-second AudioFrame features.
    
    ALGORITHM:
    1. Load audio with librosa at 16kHz
    2. For each 1-second window:
       a. Compute RMS energy → normalize to 0.0-1.0
       b. Compute pitch using librosa.pyin() → get mean and variance
       c. Detect silence: energy < threshold
    3. Return list of AudioFrame objects, one per second
    """
    
    # Load audio
    y, sr = librosa.load(audio_path, sr=sr)
    duration = librosa.get_duration(y=y, sr=sr)
    frames = []
    
    hop_length = sr  # 1-second windows
    
    for i in range(int(duration)):
        start = i * sr
        end = min((i + 1) * sr, len(y))
        segment = y[start:end]
        
        if len(segment) == 0:
            continue
        
        # RMS Energy (normalized 0-1)
        rms = float(np.sqrt(np.mean(segment**2)))
        max_rms = 0.1  # typical max for speech, adjust empirically
        energy = min(rms / max_rms, 1.0)
        
        # Pitch (pyin)
        f0, voiced_flag, voiced_prob = librosa.pyin(
            segment, fmin=50, fmax=500, sr=sr
        )
        f0_clean = f0[~np.isnan(f0)] if f0 is not None else np.array([])
        pitch_mean = float(np.mean(f0_clean)) if len(f0_clean) > 0 else 0.0
        pitch_var = float(np.var(f0_clean)) if len(f0_clean) > 0 else 0.0
        
        # Silence detection
        is_silence = energy < 0.05
        
        frames.append(AudioFrame(
            timestamp=float(i),
            energy=energy,
            pitch_mean=pitch_mean,
            pitch_var=pitch_var,
            speech_pace=0.0,  # filled in Phase 2 with Whisper
            is_silence=is_silence,
            transcript="",
            semantic_novelty=0.0,
        ))
    
    return frames
```

### Step 1.2 — Vocal Dynamics Scoring Enhancements (Hour 4-8)

**Add to `audio_analyzer.py`:**

Enhance the basic analysis with additional audio features:

```python
def compute_spectral_features(segment, sr):
    """
    Additional features for richer audio characterization:
    - Spectral centroid: brightness of sound (higher = brighter/sharper)
    - Zero-crossing rate: noisiness indicator
    - Tempo estimation: rhythmic energy
    """
    spectral_centroid = float(np.mean(librosa.feature.spectral_centroid(y=segment, sr=sr)))
    zcr = float(np.mean(librosa.feature.zero_crossing_rate(segment)))
    return spectral_centroid, zcr
```

**File: `backend/utils/audio_utils.py`**

```python
def normalize_array(arr: np.ndarray) -> np.ndarray:
    """Min-max normalize to 0-1 range"""
    if arr.max() == arr.min():
        return np.zeros_like(arr)
    return (arr - arr.min()) / (arr.max() - arr.min())

def smooth_signal(arr: np.ndarray, window: int = 3) -> np.ndarray:
    """Moving average smoothing to reduce noise"""
    return np.convolve(arr, np.ones(window)/window, mode='same')
```

---

## Phase 2: Whisper + Semantic Analysis (Hours 8-14)

### Step 2.1 — Whisper Speech-to-Text (Hour 8-11)

**Add to `audio_analyzer.py`:**

```python
import whisper

# Load Whisper model once (use "base" for hackathon speed, "small" for better accuracy)
_whisper_model = None

def get_whisper_model():
    global _whisper_model
    if _whisper_model is None:
        _whisper_model = whisper.load_model("base")
    return _whisper_model

def transcribe_audio(audio_path: str) -> list[dict]:
    """
    Transcribe audio with word-level timestamps.
    Returns list of {start: float, end: float, text: str} segments.
    
    ALGORITHM:
    1. Load Whisper model ("base" for speed)
    2. Transcribe with word_timestamps=True
    3. Map words to per-second buckets
    4. Compute speech_pace (words per second) for each bucket
    """
    model = get_whisper_model()
    result = model.transcribe(audio_path, word_timestamps=True)
    
    # Extract word-level timing from segments
    words = []
    for segment in result["segments"]:
        if "words" in segment:
            for word in segment["words"]:
                words.append({
                    "start": word["start"],
                    "end": word["end"],
                    "text": word["word"].strip()
                })
    
    return words, result["text"]

def map_words_to_seconds(words: list[dict], duration: float) -> dict[int, dict]:
    """
    Map word-level data to per-second buckets.
    Returns {second: {text: str, word_count: int, speech_pace: float}}
    """
    buckets = {}
    for sec in range(int(duration)):
        sec_words = [w for w in words if sec <= w["start"] < sec + 1]
        text = " ".join(w["text"] for w in sec_words)
        buckets[sec] = {
            "text": text,
            "word_count": len(sec_words),
            "speech_pace": float(len(sec_words)),  # words per second
        }
    return buckets
```

**Update `analyze_audio` to integrate Whisper:**

```python
def analyze_audio(audio_path: str, sr: int = 16000) -> list[AudioFrame]:
    # ... existing librosa code ...
    
    # Whisper transcription
    words, full_transcript = transcribe_audio(audio_path)
    word_buckets = map_words_to_seconds(words, duration)
    
    # Update frames with speech data
    for frame in frames:
        sec = int(frame.timestamp)
        if sec in word_buckets:
            frame.speech_pace = word_buckets[sec]["speech_pace"]
            frame.transcript = word_buckets[sec]["text"]
    
    return frames
```

### Step 2.2 — Semantic Repetition Detection (Hour 11-14)

**Add to `audio_analyzer.py`:**

```python
from sentence_transformers import SentenceTransformer

_semantic_model = None

def get_semantic_model():
    global _semantic_model
    if _semantic_model is None:
        _semantic_model = SentenceTransformer("all-MiniLM-L6-v2")
    return _semantic_model

def compute_semantic_novelty(frames: list[AudioFrame], window: int = 5) -> list[AudioFrame]:
    """
    F2: Detect when speech CONTENT is repetitive even if delivery is energetic.
    
    ALGORITHM:
    1. Group transcripts into sliding windows of {window} seconds
    2. Encode each window with sentence-transformers
    3. Compute cosine similarity between consecutive windows
    4. semantic_novelty = 1.0 - similarity (low novelty = repetitive)
    5. Update each AudioFrame.semantic_novelty
    """
    model = get_semantic_model()
    
    # Build text windows
    texts = []
    for i in range(0, len(frames), window):
        chunk = " ".join(f.transcript for f in frames[i:i+window] if f.transcript)
        texts.append(chunk if chunk else "[silence]")
    
    if len(texts) < 2:
        return frames
    
    # Encode all windows
    embeddings = model.encode(texts)
    
    # Compute novelty
    for i in range(1, len(texts)):
        sim = float(np.dot(embeddings[i], embeddings[i-1]) /
                    (np.linalg.norm(embeddings[i]) * np.linalg.norm(embeddings[i-1]) + 1e-8))
        novelty = 1.0 - max(0, sim)
        
        # Apply novelty to all frames in this window
        for j in range(i * window, min((i + 1) * window, len(frames))):
            frames[j].semantic_novelty = novelty
    
    return frames
```

---

## Phase 3: Fine-Tuning + AI Coach Support (Hours 14-20)

### Step 3.1 — Fine-tune Weights & Edge Cases (Hour 14-16)

- Test with different video types: vlogs, tutorials, gaming, music
- Adjust `max_rms` normalization constant based on real audio levels
- Handle edge cases: completely silent videos, music-only (no speech), very loud audio
- Ensure Whisper doesn't crash on short segments (<1 sec audio)

### Step 3.2 — Support AI Coach with Gemini (Hour 16-20)

Work with Stavan to provide audio-specific insight summaries for the Gemini AI coach prompt:

```python
def summarize_audio_insights(frames: list[AudioFrame]) -> dict:
    """
    Create a summary dict for Stavan's AI Coach:
    - avg_energy, min_energy_zone, max_energy_zone
    - avg_pitch_var, monotone_zones
    - avg_speech_pace, silent_zones
    - repetitive_zones (low semantic_novelty)
    """
    return {
        "avg_energy": np.mean([f.energy for f in frames]),
        "low_energy_zones": find_consecutive_low(frames, "energy", 0.2),
        "monotone_zones": find_consecutive_low(frames, "pitch_var", 10),
        "silent_zones": [(f.timestamp, f.timestamp + 1) for f in frames if f.is_silence],
        "repetitive_zones": find_consecutive_low(frames, "semantic_novelty", 0.3),
    }
```

---

## Phase 4: Testing & Polish (Hours 20-24)

- Test with 5+ diverse real videos
- Verify all AudioFrame fields are populated correctly
- Help Stavan with integration testing (your data → his engine → frontend)
- Fix any serialization issues (Pydantic → JSON)

---

## Git Commands

```bash
# You push FIRST at every sync point (hour 8, 14, 20, 24)
git add .
git commit -m "feat(audio): <description>"
git push origin yash/audio
# Create PR → yash/audio → main → Merge
# Then tell Piyush he can push
```
