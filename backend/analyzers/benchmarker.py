"""
═══════════════════════════════════════════════════════════════
  benchmarker.py — Historical Comparison Engine
  OWNER: PIYUSH (piyush/visual)
  DO NOT EDIT if you are not Piyush.
═══════════════════════════════════════════════════════════════

  This file handles:
  - F20: Historical Trend Benchmarking
  - F21: Content DNA Profiling
  - F22: Momentum Tracker
  - F23: Predictive Retention Curve

  Called by: Stavan's main.py API routes
  See implement-piyush.md for exact build instructions.
"""

import numpy as np
from db.database import get_all_results, save_result


def compute_benchmark(current_result: dict, history: list[dict] = None) -> dict:
    """
    F20: Compare current video against historical data.

    Returns: {
        "relative_score": "+12" or "-8",
        "percentile": 75,
        "insights": ["Your energy is 15% lower than average", ...],
        "history": [{"video_id", "filename", "overall_score", "date"}, ...]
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
