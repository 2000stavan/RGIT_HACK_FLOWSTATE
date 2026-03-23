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


# ─── Phase 3: Content Smells ───

def detect_content_smells(
    attention_frames: list[AttentionFrame],
    audio_frames: list[AudioFrame],
    visual_frames: list[VisualFrame],
) -> list[AttentionFrame]:
    """
    Post-process: scan for named patterns and add to content_smells[].
    Also sets mismatch=True for energy_mismatch frames.
    """
    n = min(len(attention_frames), len(audio_frames), len(visual_frames))
    if n == 0:
        return attention_frames

    # --- 1. static_frame: motion < 0.05 for 10+ consecutive sec ---
    streak = 0
    for i in range(n):
        if visual_frames[i].motion_density < 0.05:
            streak += 1
        else:
            if streak >= 10:
                for j in range(i - streak, i):
                    if "static_frame" not in attention_frames[j].content_smells:
                        attention_frames[j].content_smells.append("static_frame")
            streak = 0
    if streak >= 10:
        for j in range(n - streak, n):
            if "static_frame" not in attention_frames[j].content_smells:
                attention_frames[j].content_smells.append("static_frame")

    # --- 2. monotone_valley: pitch_var < 10 Hz for 8+ consecutive sec ---
    streak = 0
    for i in range(n):
        if audio_frames[i].pitch_var < 10:
            streak += 1
        else:
            if streak >= 8:
                for j in range(i - streak, i):
                    if "monotone_valley" not in attention_frames[j].content_smells:
                        attention_frames[j].content_smells.append("monotone_valley")
            streak = 0
    if streak >= 8:
        for j in range(n - streak, n):
            if "monotone_valley" not in attention_frames[j].content_smells:
                attention_frames[j].content_smells.append("monotone_valley")

    # --- 3. pacing_stall: no scene_change for 15+ consecutive sec ---
    streak = 0
    for i in range(n):
        if not visual_frames[i].scene_change:
            streak += 1
        else:
            if streak >= 15:
                for j in range(i - streak, i):
                    if "pacing_stall" not in attention_frames[j].content_smells:
                        attention_frames[j].content_smells.append("pacing_stall")
            streak = 0
    if streak >= 15:
        for j in range(n - streak, n):
            if "pacing_stall" not in attention_frames[j].content_smells:
                attention_frames[j].content_smells.append("pacing_stall")

    # --- 4. energy_mismatch: audio/visual diverge > 0.5 for 3+ sec ---
    streak = 0
    for i in range(n):
        if abs(attention_frames[i].audio_pulse - attention_frames[i].visual_pulse) > 0.5:
            streak += 1
        else:
            if streak >= 3:
                for j in range(i - streak, i):
                    if "energy_mismatch" not in attention_frames[j].content_smells:
                        attention_frames[j].content_smells.append("energy_mismatch")
                    attention_frames[j].mismatch = True
            streak = 0
    if streak >= 3:
        for j in range(n - streak, n):
            if "energy_mismatch" not in attention_frames[j].content_smells:
                attention_frames[j].content_smells.append("energy_mismatch")
            attention_frames[j].mismatch = True

    # --- 5. silent_dead_zone: is_silence for 5+ consecutive sec ---
    streak = 0
    for i in range(n):
        if audio_frames[i].is_silence:
            streak += 1
        else:
            if streak >= 5:
                for j in range(i - streak, i):
                    if "silent_dead_zone" not in attention_frames[j].content_smells:
                        attention_frames[j].content_smells.append("silent_dead_zone")
            streak = 0
    if streak >= 5:
        for j in range(n - streak, n):
            if "silent_dead_zone" not in attention_frames[j].content_smells:
                attention_frames[j].content_smells.append("silent_dead_zone")

    # --- 6. opening_weak: first 3 sec excitement < 40 ---
    if n >= 3:
        avg_opening = sum(attention_frames[i].excitement_index for i in range(3)) / 3
        if avg_opening < 40:
            for i in range(min(3, n)):
                if "opening_weak" not in attention_frames[i].content_smells:
                    attention_frames[i].content_smells.append("opening_weak")

    return attention_frames
