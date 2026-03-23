"""
═══════════════════════════════════════════════════════════════
  audio_utils.py — Audio Processing Helpers
  OWNER: YASH (yash/audio)
  DO NOT EDIT if you are not Yash.
═══════════════════════════════════════════════════════════════

  Helper functions for audio processing.
  See implement-yash.md for details.
"""

import numpy as np


# ─────────────────────────────────────────────────────────────
#  Normalization helpers
# ─────────────────────────────────────────────────────────────

def normalize_energy(energy: float, max_energy: float = 0.1) -> float:
    """Normalize RMS energy to 0.0-1.0 range."""
    return min(energy / max_energy, 1.0)


def normalize_pitch_var(pitch_var: float, max_var: float = 100.0) -> float:
    """Normalize pitch variance to 0.0-1.0 range."""
    return min(pitch_var / max_var, 1.0)


def normalize_array(arr: np.ndarray) -> np.ndarray:
    """Min-max normalize an array to the 0-1 range."""
    if arr.max() == arr.min():
        return np.zeros_like(arr)
    return (arr - arr.min()) / (arr.max() - arr.min())


# ─────────────────────────────────────────────────────────────
#  Signal processing helpers
# ─────────────────────────────────────────────────────────────

def smooth_signal(arr: np.ndarray, window: int = 3) -> np.ndarray:
    """Moving-average smoothing to reduce frame-to-frame noise."""
    return np.convolve(arr, np.ones(window) / window, mode="same")


# ─────────────────────────────────────────────────────────────
#  Formatting helpers
# ─────────────────────────────────────────────────────────────

def format_timestamp(seconds: float) -> str:
    """Convert seconds to MM:SS format."""
    mins = int(seconds // 60)
    secs = int(seconds % 60)
    return f"{mins}:{secs:02d}"
