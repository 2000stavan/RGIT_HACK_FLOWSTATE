"""
═══════════════════════════════════════════════════════════════
  category_weights.py — Category-Specific Analysis Configuration
  Defines per-category weight profiles for the Excitement Index
  and category-specific content smell thresholds.
═══════════════════════════════════════════════════════════════
"""

# ─── Excitement Index Weight Profiles ───
# Format: {signal_name: weight}
# All weights must sum to 1.0

CATEGORY_WEIGHTS = {
    "gaming": {
        "audio_energy": 0.20,
        "pitch_var": 0.15,
        "speech_pace": 0.15,       # Commentary pace critical in gaming
        "motion_density": 0.20,
        "scene_change": 0.20,      # Rapid cuts expected
        "visual_complexity": 0.10,
    },
    "sports": {
        "audio_energy": 0.25,      # Crowd + commentary energy
        "pitch_var": 0.10,
        "speech_pace": 0.05,
        "motion_density": 0.30,    # Action density is king
        "scene_change": 0.20,      # Multiple angles
        "visual_complexity": 0.10,
    },
    "education": {
        "audio_energy": 0.15,
        "pitch_var": 0.20,         # Vocal authority matters
        "speech_pace": 0.20,       # Clarity score — pace matters a lot
        "motion_density": 0.10,    # Less motion expected
        "scene_change": 0.15,      # Visual aids / slide changes
        "visual_complexity": 0.20, # Diagrams, text overlays
    },
    "travel": {
        "audio_energy": 0.10,      # Music sync matters, not loudness
        "pitch_var": 0.05,
        "speech_pace": 0.05,       # Minimal narration preferred
        "motion_density": 0.25,    # Smooth cinematic motion
        "scene_change": 0.25,      # Location variety
        "visual_complexity": 0.30, # Visual wow factor is everything
    },
}

# Default weights (original formula)
DEFAULT_WEIGHTS = {
    "audio_energy": 0.25,
    "pitch_var": 0.15,
    "speech_pace": 0.10,
    "motion_density": 0.25,
    "scene_change": 0.15,
    "visual_complexity": 0.10,
}

# ─── Content Smell Thresholds ───
# Each category has different tolerances

SMELL_THRESHOLDS = {
    "gaming": {
        "static_frame_duration": 5,       # 5s (stricter — gaming needs action)
        "monotone_valley_duration": 5,    # 5s (commentary must be dynamic)
        "pacing_stall_duration": 8,       # 8s without cut
        "silence_duration": 3,            # 3s (commentary gap is fatal)
        "opening_weak_threshold": 60,     # Higher bar for gaming hooks
        "opening_weak_seconds": 3,
        "energy_mismatch_threshold": 0.5,
    },
    "sports": {
        "static_frame_duration": 8,       # Slightly more tolerant (replays)
        "monotone_valley_duration": 6,
        "pacing_stall_duration": 10,
        "silence_duration": 4,
        "opening_weak_threshold": 55,
        "opening_weak_seconds": 2,        # Sports viewers decide in 2s
        "energy_mismatch_threshold": 0.4,
    },
    "education": {
        "static_frame_duration": 20,      # Very lenient — talking head OK
        "monotone_valley_duration": 12,   # Monotone is worse in education
        "pacing_stall_duration": 25,      # Slides can be on screen longer
        "silence_duration": 8,            # Strategic pauses OK
        "opening_weak_threshold": 35,     # Lower bar — education can build
        "opening_weak_seconds": 5,        # 5s hook window
        "energy_mismatch_threshold": 0.6, # More tolerant
    },
    "travel": {
        "static_frame_duration": 8,
        "monotone_valley_duration": 10,
        "pacing_stall_duration": 12,
        "silence_duration": 10,           # Music-only sections fine
        "opening_weak_threshold": 45,
        "opening_weak_seconds": 3,
        "energy_mismatch_threshold": 0.5,
    },
}

DEFAULT_THRESHOLDS = {
    "static_frame_duration": 10,
    "monotone_valley_duration": 8,
    "pacing_stall_duration": 15,
    "silence_duration": 5,
    "opening_weak_threshold": 40,
    "opening_weak_seconds": 3,
    "energy_mismatch_threshold": 0.5,
}


# ─── Dead Air Threshold ───
# excitement_index below this = dead_air

DEAD_AIR_THRESHOLDS = {
    "gaming": 40,       # Higher bar
    "sports": 38,
    "education": 30,    # More lenient
    "travel": 35,
}
DEFAULT_DEAD_AIR = 35


# ─── Category Display Info ───

CATEGORY_INFO = {
    "gaming": {
        "emoji": "🎮",
        "label": "Gaming",
        "description": "Optimized for reaction-heavy gameplay content with fast cuts and energetic commentary.",
        "key_factors": ["Reaction Intensity", "Commentary Pace", "Scene Change Frequency", "Highlight Density", "Hook Strength"],
    },
    "sports": {
        "emoji": "⚽",
        "label": "Sports",
        "description": "Tuned for action-packed sports highlights with crowd energy and multi-angle shots.",
        "key_factors": ["Action Density", "Energy Peaks", "Pacing Rhythm", "Scene Variety", "Climax Structure"],
    },
    "education": {
        "emoji": "📚",
        "label": "Education",
        "description": "Balanced for clear delivery, visual aids, and progressive information flow.",
        "key_factors": ["Clarity Score", "Semantic Progression", "Visual Aids Usage", "Vocal Authority", "Hook as Question"],
    },
    "travel": {
        "emoji": "✈️",
        "label": "Travel",
        "description": "Focused on visual wow factor, cinematic pacing, and location variety.",
        "key_factors": ["Visual Wow Factor", "Scene Diversity", "Music-Visual Sync", "Color Palette Variety", "Pacing Flow"],
    },
}


def get_weights(category: str) -> dict:
    """Get Excitement Index weights for a given category."""
    return CATEGORY_WEIGHTS.get(category, DEFAULT_WEIGHTS)


def get_thresholds(category: str) -> dict:
    """Get content smell thresholds for a given category."""
    return SMELL_THRESHOLDS.get(category, DEFAULT_THRESHOLDS)


def get_dead_air_threshold(category: str) -> int:
    """Get the dead air cutoff for a given category."""
    return DEAD_AIR_THRESHOLDS.get(category, DEFAULT_DEAD_AIR)
