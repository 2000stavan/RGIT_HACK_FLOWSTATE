"""
═══════════════════════════════════════════════════════════════
  schemas.py — Shared Data Schemas
  OWNER: STAVAN (stavan/core)
  DO NOT EDIT if you are not Stavan.
  Everyone else: IMPORT from here, never modify.
═══════════════════════════════════════════════════════════════
"""

from pydantic import BaseModel


# ─── Per-second audio features (produced by Yash's audio_analyzer) ───

class AudioFrame(BaseModel):
    timestamp: float        # seconds from video start (0.0, 1.0, 2.0, ...)
    energy: float           # 0.0-1.0 normalized RMS energy
    pitch_mean: float       # Hz mean pitch
    pitch_var: float        # Hz pitch variance (higher = more dynamic)
    speech_pace: float      # words per second (0 if silence)
    is_silence: bool        # True if no speech/audio detected
    transcript: str = ""    # Whisper transcription for this second
    semantic_novelty: float = 0.0  # 0.0-1.0 how different from previous segments


# ─── Per-second visual features (produced by Piyush's visual_analyzer) ───

class VisualFrame(BaseModel):
    timestamp: float        # seconds from video start
    motion_density: float   # 0.0-1.0 pixel change ratio between frames
    scene_change: bool      # True if scene/cut detected
    visual_complexity: float # 0.0-1.0 edge density + color variance
    dominant_color: str = "" # hex color string e.g. "#3a5f8c"


# ─── Fused per-second attention data (produced by Stavan's attention_engine) ───

class AttentionFrame(BaseModel):
    timestamp: float
    excitement_index: int   # 0-100 unified engagement score
    audio_pulse: float      # 0.0-1.0 normalized audio energy (for heartbeat)
    visual_pulse: float     # 0.0-1.0 normalized visual activity (for heartbeat)
    segment_type: str       # "highlight" | "dead_air"
    content_smells: list[str] = []  # e.g. ["static_frame", "monotone_valley"]
    mismatch: bool = False  # True if audio/visual are out of sync


# ─── Recommendation (produced by Stavan's recommender) ───

class Recommendation(BaseModel):
    timestamp: float        # start of the issue (seconds)
    end_timestamp: float    # end of the issue (seconds)
    type: str               # "fix" | "strength" | "restructure"
    severity: str           # "critical" | "warning" | "info"
    title: str              # short label, e.g. "Dead Air Zone"
    suggestion: str         # actionable fix, e.g. "Add a visual cut or B-roll here"
    explanation: str        # why this matters


# ─── Full analysis result (assembled by Stavan's main.py) ───

class AnalysisResult(BaseModel):
    video_id: str
    filename: str
    duration: float
    category: str = "gaming"  # "gaming" | "sports" | "education" | "travel"
    video_title: str = ""     # user-provided title for YouTube comparison
    audio_frames: list[AudioFrame]
    visual_frames: list[VisualFrame]
    attention_frames: list[AttentionFrame]
    recommendations: list[Recommendation]
    overall_score: int      # 0-100 average excitement index
    highlight_percentage: float  # % of video classified as "highlight"
    dead_air_percentage: float   # % of video classified as "dead_air"


# ─── Comparison result (for /api/compare endpoint) ───

class ComparisonResult(BaseModel):
    video_a: AnalysisResult
    video_b: AnalysisResult
    score_diff: int
    improvement_areas: list[str]
