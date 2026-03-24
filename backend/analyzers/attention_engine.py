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
from analyzers.category_weights import get_weights, get_thresholds, get_dead_air_threshold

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
    category: str = "gaming",
) -> list[AttentionFrame]:
    """
    Fuse audio + visual signals into per-second AttentionFrames.
    Uses CATEGORY-SPECIFIC weights for the Excitement Index.

    For each second t:
    1. excitement_index = category-weighted sum of audio + visual features × 100
    2. segment_type = "dead_air" if score < threshold else "highlight"
    3. audio_pulse = audio.energy
    4. visual_pulse = visual.motion_density
    """
    weights = get_weights(category)
    dead_air_threshold = get_dead_air_threshold(category)

    n = min(len(audio_frames), len(visual_frames))
    attention_frames: list[AttentionFrame] = []

    for t in range(n):
        audio = audio_frames[t]
        visual = visual_frames[t]

        # Category-weighted sum of all 6 signals
        raw_score = (
            audio.energy * weights["audio_energy"]
            + _normalize(audio.pitch_var, MAX_PITCH_VAR) * weights["pitch_var"]
            + _normalize(audio.speech_pace, MAX_SPEECH_PACE) * weights["speech_pace"]
            + visual.motion_density * weights["motion_density"]
            + (1.0 if visual.scene_change else 0.0) * weights["scene_change"]
            + visual.visual_complexity * weights["visual_complexity"]
        )

        # Scale to 0-100 and clamp
        excitement_index = int(min(max(round(raw_score * 100), 0), 100))

        segment_type = "dead_air" if excitement_index < dead_air_threshold else "highlight"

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


# ─── Phase 3: Content Smells ───

def detect_content_smells(
    attention_frames: list[AttentionFrame],
    audio_frames: list[AudioFrame],
    visual_frames: list[VisualFrame],
    category: str = "gaming",
) -> list[AttentionFrame]:
    """
    Post-process: scan for named patterns and add to content_smells[].
    Uses CATEGORY-SPECIFIC thresholds for detection.
    Also sets mismatch=True for energy_mismatch frames.
    """
    thresholds = get_thresholds(category)
    n = min(len(attention_frames), len(audio_frames), len(visual_frames))
    if n == 0:
        return attention_frames

    # Helper to apply a smell to a streak
    def _apply_smell(name: str, start: int, end: int, set_mismatch: bool = False):
        for j in range(start, end):
            if name not in attention_frames[j].content_smells:
                attention_frames[j].content_smells.append(name)
            if set_mismatch:
                attention_frames[j].mismatch = True

    # --- 1. static_frame: motion < 0.05 for N+ consecutive sec ---
    static_dur = thresholds["static_frame_duration"]
    streak = 0
    for i in range(n):
        if visual_frames[i].motion_density < 0.05:
            streak += 1
        else:
            if streak >= static_dur:
                _apply_smell("static_frame", i - streak, i)
            streak = 0
    if streak >= static_dur:
        _apply_smell("static_frame", n - streak, n)

    # --- 2. monotone_valley: pitch_var < 10 Hz for N+ consecutive sec ---
    mono_dur = thresholds["monotone_valley_duration"]
    streak = 0
    for i in range(n):
        if audio_frames[i].pitch_var < 10:
            streak += 1
        else:
            if streak >= mono_dur:
                _apply_smell("monotone_valley", i - streak, i)
            streak = 0
    if streak >= mono_dur:
        _apply_smell("monotone_valley", n - streak, n)

    # --- 3. pacing_stall: no scene_change for N+ consecutive sec ---
    pacing_dur = thresholds["pacing_stall_duration"]
    streak = 0
    for i in range(n):
        if not visual_frames[i].scene_change:
            streak += 1
        else:
            if streak >= pacing_dur:
                _apply_smell("pacing_stall", i - streak, i)
            streak = 0
    if streak >= pacing_dur:
        _apply_smell("pacing_stall", n - streak, n)

    # --- 4. energy_mismatch: audio/visual diverge > threshold for 3+ sec ---
    mismatch_thresh = thresholds["energy_mismatch_threshold"]
    streak = 0
    for i in range(n):
        if abs(attention_frames[i].audio_pulse - attention_frames[i].visual_pulse) > mismatch_thresh:
            streak += 1
        else:
            if streak >= 3:
                _apply_smell("energy_mismatch", i - streak, i, set_mismatch=True)
            streak = 0
    if streak >= 3:
        _apply_smell("energy_mismatch", n - streak, n, set_mismatch=True)

    # --- 5. silent_dead_zone: is_silence for N+ consecutive sec ---
    silence_dur = thresholds["silence_duration"]
    streak = 0
    for i in range(n):
        if audio_frames[i].is_silence:
            streak += 1
        else:
            if streak >= silence_dur:
                _apply_smell("silent_dead_zone", i - streak, i)
            streak = 0
    if streak >= silence_dur:
        _apply_smell("silent_dead_zone", n - streak, n)

    # --- 6. opening_weak: first N sec excitement < category threshold ---
    opening_secs = thresholds["opening_weak_seconds"]
    opening_thresh = thresholds["opening_weak_threshold"]
    if n >= opening_secs:
        avg_opening = sum(attention_frames[i].excitement_index for i in range(opening_secs)) / opening_secs
        if avg_opening < opening_thresh:
            _apply_smell("opening_weak", 0, min(opening_secs, n))

    return attention_frames
