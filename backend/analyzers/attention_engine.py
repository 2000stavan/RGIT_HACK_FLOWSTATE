"""
═══════════════════════════════════════════════════════════════
  attention_engine.py — Cross-Modal Attention Engine
  OWNER: STAVAN (stavan/core)
  DO NOT EDIT if you are not Stavan.
═══════════════════════════════════════════════════════════════

  This file handles:
  - F7: Content Heartbeat Monitor (dual pulse zones)
  - F8: Excitement Index (0-100 unified score)
  - F9: Engagement Mismatch Detector
  - F10: Content Smell Catalog (6 named patterns)
  - F11: Auto-Segmentation (highlight vs dead_air)

  Called by: main.py after audio + visual analysis
  Input: list[AudioFrame] + list[VisualFrame]
  Output: list[AttentionFrame]

  See implement-stavan.md for exact build instructions.
"""

import numpy as np
from models.schemas import AudioFrame, VisualFrame, AttentionFrame

# ─── Scoring Weights ───

WEIGHTS = {
    "audio_energy": 0.25,
    "pitch_var": 0.15,
    "speech_pace": 0.10,
    "motion_density": 0.25,
    "scene_changes": 0.15,
    "visual_complexity": 0.10,
}

DEAD_AIR_THRESHOLD = 35

# ─── Normalization helpers ───

# Reasonable upper bounds for normalization (speech-oriented content)
MAX_PITCH_VAR = 80.0    # Hz — highly dynamic speech
MAX_SPEECH_PACE = 5.0   # words per second — fast talker


def _normalize(value: float, max_val: float) -> float:
    """Clamp and normalize a value to 0.0-1.0."""
    if max_val <= 0:
        return 0.0
    return min(max(value / max_val, 0.0), 1.0)


# ─── Phase 1: Core Fusion ───

def compute_attention(
    audio_frames: list[AudioFrame],
    visual_frames: list[VisualFrame],
) -> list[AttentionFrame]:
    """
    Fuse audio + visual signals into per-second AttentionFrames.

    For each second t:
    1. excitement_index = weighted sum of audio + visual features × 100
    2. segment_type = "dead_air" if score < 35 else "highlight"
    3. audio_pulse = audio.energy
    4. visual_pulse = visual.motion_density
    """
    n = min(len(audio_frames), len(visual_frames))
    attention_frames: list[AttentionFrame] = []

    for t in range(n):
        audio = audio_frames[t]
        visual = visual_frames[t]

        # Weighted sum of all 6 signals
        raw_score = (
            audio.energy * WEIGHTS["audio_energy"]
            + _normalize(audio.pitch_var, MAX_PITCH_VAR) * WEIGHTS["pitch_var"]
            + _normalize(audio.speech_pace, MAX_SPEECH_PACE) * WEIGHTS["speech_pace"]
            + visual.motion_density * WEIGHTS["motion_density"]
            + (1.0 if visual.scene_change else 0.0) * WEIGHTS["scene_changes"]
            + visual.visual_complexity * WEIGHTS["visual_complexity"]
        )

        # Scale to 0-100 and clamp
        excitement_index = int(min(max(round(raw_score * 100), 0), 100))

        segment_type = "dead_air" if excitement_index < DEAD_AIR_THRESHOLD else "highlight"

        frame = AttentionFrame(
            timestamp=audio.timestamp,
            excitement_index=excitement_index,
            audio_pulse=audio.energy,
            visual_pulse=visual.motion_density,
            segment_type=segment_type,
        )
        attention_frames.append(frame)

    return attention_frames


# ─── Phase 2: Heartbeat Zones ───

def compute_heartbeat_zones(attention_frames: list[AttentionFrame]) -> list[dict]:
    """
    F7: Identify flatline and mismatch zones.
    - Both pulses < 0.2 = "flatline"
    - Pulses diverge > 0.5 = "mismatch"
    - Otherwise = "sync" (healthy)

    Returns list of {"start", "end", "type"}
    """
    if not attention_frames:
        return []

    zones: list[dict] = []

    def _classify(frame: AttentionFrame) -> str:
        if frame.audio_pulse < 0.2 and frame.visual_pulse < 0.2:
            return "flatline"
        if abs(frame.audio_pulse - frame.visual_pulse) > 0.5:
            return "mismatch"
        return "sync"

    current_type = _classify(attention_frames[0])
    zone_start = attention_frames[0].timestamp

    for i in range(1, len(attention_frames)):
        frame_type = _classify(attention_frames[i])

        if frame_type != current_type:
            # Close previous zone
            zones.append({
                "start": zone_start,
                "end": attention_frames[i - 1].timestamp,
                "type": current_type,
            })
            current_type = frame_type
            zone_start = attention_frames[i].timestamp

    # Close final zone
    zones.append({
        "start": zone_start,
        "end": attention_frames[-1].timestamp,
        "type": current_type,
    })

    return zones


# ─── Phase 3: Content Smells (TODO) ───

def detect_content_smells(
    attention_frames: list[AttentionFrame],
    audio_frames: list[AudioFrame],
    visual_frames: list[VisualFrame],
) -> list[AttentionFrame]:
    """
    Post-process: scan for named patterns and add to content_smells[]:
    - "static_frame": motion < 0.05 for 10+ sec
    - "monotone_valley": pitch_var < 10 Hz for 8+ sec
    - "pacing_stall": no scene_change for 15+ sec
    - "energy_mismatch": audio/visual diverge > 0.5
    - "silent_dead_zone": silence for 5+ sec
    - "opening_weak": first 3 sec excitement < 40

    TODO (Stavan): Implement in Phase 3
    See implement-stavan.md Step 3.2
    """
    pass
