"""
═══════════════════════════════════════════════════════════════
  audio_analyzer.py — Audio Analysis Pipeline
  OWNER: YASH (yash/audio)
  DO NOT EDIT if you are not Yash.
═══════════════════════════════════════════════════════════════

  This file handles:
  - F1: Audio Energy Pulse (RMS energy per second)
  - F2: Semantic Speech Analysis (Whisper + sentence-transformers)
  - F3: Vocal Dynamics Scoring (pitch + speech pace)

  Called by: Stavan's main.py → analyze_audio(audio_path)
  Returns: list[AudioFrame] — one per second of video

  See implement-yash.md for exact build instructions.
"""

import librosa
import numpy as np
import whisper
from sentence_transformers import SentenceTransformer
from models.schemas import AudioFrame


# ─────────────────────────────────────────────────────────────
#  Lazy-loaded singleton models (loaded once, reused)
# ─────────────────────────────────────────────────────────────

_whisper_model = None
_semantic_model = None


def get_whisper_model():
    """Load Whisper 'base' model once (fast for hackathon, decent accuracy)."""
    global _whisper_model
    if _whisper_model is None:
        _whisper_model = whisper.load_model("base")
    return _whisper_model


def get_semantic_model():
    """Load sentence-transformers model once for semantic similarity."""
    global _semantic_model
    if _semantic_model is None:
        _semantic_model = SentenceTransformer("all-MiniLM-L6-v2")
    return _semantic_model


# ─────────────────────────────────────────────────────────────
#  Main entry point — Full Audio Analysis Pipeline
# ─────────────────────────────────────────────────────────────

def analyze_audio(audio_path: str, sr: int = 16000) -> list[AudioFrame]:
    """
    Analyze a .wav audio file and return per-second AudioFrame features.

    PIPELINE:
    Phase 1 (librosa):
      1. Load audio at 16 kHz mono
      2. Per 1-second window: RMS energy, pitch (pyin), silence detection
    Phase 2 (Whisper + sentence-transformers):
      3. Transcribe with Whisper → word-level timestamps
      4. Map words to per-second buckets → speech_pace + transcript
      5. Sliding-window semantic novelty via cosine similarity
    """

    # ── 1. Load audio ──────────────────────────────────────
    y, sr = librosa.load(audio_path, sr=sr)
    duration = librosa.get_duration(y=y, sr=sr)
    frames: list[AudioFrame] = []

    # ── 2. Per-second librosa features (F1 + F3) ──────────
    for i in range(int(duration)):
        start = i * sr
        end = min((i + 1) * sr, len(y))
        segment = y[start:end]

        if len(segment) == 0:
            continue

        # F1: RMS Energy (normalized 0-1)
        rms = float(np.sqrt(np.mean(segment ** 2)))
        max_rms = 0.1  # typical ceiling for speech; adjust empirically
        energy = min(rms / max_rms, 1.0)

        # F3: Pitch via pyin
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
            speech_pace=0.0,
            is_silence=is_silence,
            transcript="",
            semantic_novelty=0.0,
        ))

    # ── 3. Whisper transcription (F2 / F3) ─────────────────
    words, full_transcript = transcribe_audio(audio_path)
    word_buckets = map_words_to_seconds(words, duration)

    # ── 4. Enrich frames with speech data ──────────────────
    for frame in frames:
        sec = int(frame.timestamp)
        if sec in word_buckets:
            frame.speech_pace = word_buckets[sec]["speech_pace"]
            frame.transcript = word_buckets[sec]["text"]

    # ── 5. Semantic novelty (F2) ───────────────────────────
    frames = compute_semantic_novelty(frames, window=5)

    return frames


# ─────────────────────────────────────────────────────────────
#  Phase 1 — Spectral Feature Helpers  (vocal dynamics F3)
# ─────────────────────────────────────────────────────────────

def compute_spectral_features(segment: np.ndarray, sr: int) -> tuple[float, float]:
    """
    Additional features for richer audio characterization:
    - Spectral centroid: brightness of sound (higher = brighter/sharper)
    - Zero-crossing rate: noisiness indicator

    Returns (spectral_centroid, zcr)
    """
    spectral_centroid = float(
        np.mean(librosa.feature.spectral_centroid(y=segment, sr=sr))
    )
    zcr = float(
        np.mean(librosa.feature.zero_crossing_rate(segment))
    )
    return spectral_centroid, zcr


# ─────────────────────────────────────────────────────────────
#  Phase 2 — Whisper Speech-to-Text  (Step 2.1)
# ─────────────────────────────────────────────────────────────

def transcribe_audio(audio_path: str) -> tuple[list[dict], str]:
    """
    Transcribe audio with word-level timestamps using Whisper.

    ALGORITHM:
    1. Load Whisper 'base' model (cached singleton)
    2. Transcribe with word_timestamps=True
    3. Extract per-word {start, end, text} dicts

    Returns:
        (words, full_transcript)
        words: list of {"start": float, "end": float, "text": str}
        full_transcript: complete transcript string
    """
    model = get_whisper_model()
    result = model.transcribe(audio_path, word_timestamps=True)

    words: list[dict] = []
    for segment in result["segments"]:
        if "words" in segment:
            for word in segment["words"]:
                words.append({
                    "start": word["start"],
                    "end": word["end"],
                    "text": word["word"].strip(),
                })

    return words, result["text"]


def map_words_to_seconds(words: list[dict], duration: float) -> dict[int, dict]:
    """
    Map word-level Whisper output to per-second buckets.

    Returns {second: {"text": str, "word_count": int, "speech_pace": float}}
    """
    buckets: dict[int, dict] = {}
    for sec in range(int(duration)):
        sec_words = [w for w in words if sec <= w["start"] < sec + 1]
        text = " ".join(w["text"] for w in sec_words)
        buckets[sec] = {
            "text": text,
            "word_count": len(sec_words),
            "speech_pace": float(len(sec_words)),  # words per second
        }
    return buckets


# ─────────────────────────────────────────────────────────────
#  Phase 2 — Semantic Repetition Detection  (Step 2.2)
# ─────────────────────────────────────────────────────────────

def compute_semantic_novelty(
    frames: list[AudioFrame], window: int = 5
) -> list[AudioFrame]:
    """
    F2: Detect when speech CONTENT is repetitive even if delivery is energetic.

    ALGORITHM:
    1. Group per-second transcripts into sliding windows of `window` seconds
    2. Encode each window with sentence-transformers (all-MiniLM-L6-v2)
    3. Cosine similarity between consecutive windows
    4. semantic_novelty = 1.0 - similarity  (low = repetitive, high = new)
    5. Apply novelty score to every AudioFrame in that window
    """
    model = get_semantic_model()

    # Build text windows
    texts: list[str] = []
    for i in range(0, len(frames), window):
        chunk = " ".join(
            f.transcript for f in frames[i : i + window] if f.transcript
        )
        texts.append(chunk if chunk else "[silence]")

    if len(texts) < 2:
        return frames

    # Encode all windows at once (batch for speed)
    embeddings = model.encode(texts)

    # Compute cosine similarity between consecutive windows
    for i in range(1, len(texts)):
        norm_a = np.linalg.norm(embeddings[i])
        norm_b = np.linalg.norm(embeddings[i - 1])
        similarity = float(
            np.dot(embeddings[i], embeddings[i - 1])
            / (norm_a * norm_b + 1e-8)
        )
        novelty = 1.0 - max(0.0, similarity)

        # Apply novelty to all frames in this window
        for j in range(i * window, min((i + 1) * window, len(frames))):
            frames[j].semantic_novelty = novelty

    return frames
