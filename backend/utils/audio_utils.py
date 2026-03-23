"""
═══════════════════════════════════════════════════════════════
  audio_utils.py — Audio Processing Helpers
  OWNER: YASH (yash/audio)
  DO NOT EDIT if you are not Yash.
═══════════════════════════════════════════════════════════════

  Helper functions for audio processing.
  See implement-yash.md for details.
"""


def normalize_energy(energy: float, max_energy: float = 0.1) -> float:
    """Normalize RMS energy to 0.0-1.0 range."""
    return min(energy / max_energy, 1.0)


def normalize_pitch_var(pitch_var: float, max_var: float = 100.0) -> float:
    """Normalize pitch variance to 0.0-1.0 range."""
    return min(pitch_var / max_var, 1.0)


def format_timestamp(seconds: float) -> str:
    """Convert seconds to MM:SS format."""
    mins = int(seconds // 60)
    secs = int(seconds % 60)
    return f"{mins}:{secs:02d}"
