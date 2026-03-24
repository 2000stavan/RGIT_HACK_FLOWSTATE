"""
═══════════════════════════════════════════════════════════════
  history_service.py — Upload History & Repeated Mistake Detector
  Tracks past uploads and identifies recurring creator patterns.
═══════════════════════════════════════════════════════════════
"""

import json
import os
import logging
from datetime import datetime, timezone

logger = logging.getLogger("hook_architect")

HISTORY_FILE = os.path.join(os.path.dirname(__file__), "..", "data", "history.json")

# Issues we track across uploads
TRACKABLE_ISSUES = {
    "weak_hook": lambda r: r.get("hook_score", 1) < 0.4,
    "dead_air": lambda r: r.get("dead_air_percentage", 0) > 30,
    "low_pacing": lambda r: r.get("pacing_score", 1) < 0.3,
    "low_energy": lambda r: r.get("overall_score", 100) < 40,
    "poor_consistency": lambda r: r.get("consistency_score", 1) < 0.4,
    "too_short": lambda r: r.get("duration", 0) < 10,
}


def _load_history() -> dict:
    """Load history from JSON file."""
    try:
        if os.path.exists(HISTORY_FILE):
            with open(HISTORY_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
    except (json.JSONDecodeError, IOError) as e:
        logger.warning(f"History load failed: {e}. Starting fresh.")
    return {"uploads": []}


def _save_history(data: dict):
    """Save history to JSON file."""
    os.makedirs(os.path.dirname(HISTORY_FILE), exist_ok=True)
    with open(HISTORY_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, default=str)


def _compute_metrics(result) -> dict:
    """Extract trackable metrics from an AnalysisResult."""
    # Handle both Pydantic models and dicts
    if hasattr(result, "dict"):
        r = result.dict() if hasattr(result, "dict") else result.model_dump()
    elif isinstance(result, dict):
        r = result
    else:
        r = {}

    attention_frames = r.get("attention_frames", [])
    n = len(attention_frames) or 1

    # Hook score (first 3 seconds)
    hook_frames = attention_frames[:3]
    if hook_frames:
        if isinstance(hook_frames[0], dict):
            hook_score = sum(f.get("excitement_index", 0) for f in hook_frames) / len(hook_frames) / 100
        else:
            hook_score = sum(f.excitement_index for f in hook_frames) / len(hook_frames) / 100
    else:
        hook_score = 0

    # Pacing score (scene changes)
    visual_frames = r.get("visual_frames", [])
    if visual_frames:
        if isinstance(visual_frames[0], dict):
            scene_changes = sum(1 for f in visual_frames if f.get("scene_change", False))
        else:
            scene_changes = sum(1 for f in visual_frames if f.scene_change)
        pacing_score = min(scene_changes / max(n / 5, 1), 1.0)
    else:
        pacing_score = 0.5

    # Consistency
    if attention_frames:
        if isinstance(attention_frames[0], dict):
            scores = [f.get("excitement_index", 0) for f in attention_frames]
        else:
            scores = [f.excitement_index for f in attention_frames]
        if len(scores) > 1:
            mean = sum(scores) / len(scores)
            variance = sum((s - mean) ** 2 for s in scores) / len(scores)
            consistency_score = max(0, 1.0 - (variance ** 0.5) / 50)
        else:
            consistency_score = 0.5
    else:
        consistency_score = 0.5

    # Penalties from recommendations
    recommendations = r.get("recommendations", [])
    penalties = []
    for rec in recommendations:
        if isinstance(rec, dict):
            sev = rec.get("severity", "")
            title = rec.get("title", "")
        else:
            sev = rec.severity if hasattr(rec, "severity") else ""
            title = rec.title if hasattr(rec, "title") else ""
        if sev in ("critical", "high"):
            penalties.append(title)

    return {
        "hook_score": round(hook_score, 3),
        "pacing_score": round(pacing_score, 3),
        "consistency_score": round(consistency_score, 3),
        "overall_score": r.get("overall_score", 0),
        "highlight_percentage": r.get("highlight_percentage", 0),
        "dead_air_percentage": r.get("dead_air_percentage", 0),
        "duration": r.get("duration", 0),
        "penalties": penalties[:5],
    }


def save_to_history(video_id: str, result) -> dict:
    """
    Extract key metrics from analysis result and append to history.
    Returns the saved entry.
    """
    metrics = _compute_metrics(result)

    # Determine which trackable issues apply
    detected_issues = [key for key, check_fn in TRACKABLE_ISSUES.items() if check_fn(metrics)]

    # Get title and category
    if hasattr(result, "video_title"):
        title = result.video_title
        category = result.category
    elif isinstance(result, dict):
        title = result.get("video_title", result.get("filename", "Unknown"))
        category = result.get("category", "gaming")
    else:
        title = "Unknown"
        category = "gaming"

    entry = {
        "video_id": video_id,
        "video_title": title,
        "category": category,
        "uploaded_at": datetime.now(timezone.utc).isoformat(),
        **metrics,
        "top_issues": detected_issues,
    }

    history = _load_history()
    history["uploads"].append(entry)
    _save_history(history)

    logger.info(f"[{video_id}] Saved to history. Issues: {detected_issues}")
    return entry


def get_history() -> list:
    """Return all past uploads, newest first."""
    history = _load_history()
    return sorted(history.get("uploads", []), key=lambda x: x.get("uploaded_at", ""), reverse=True)


def get_history_summary() -> dict:
    """Return aggregate stats across all uploads."""
    uploads = get_history()
    if not uploads:
        return {"total_uploads": 0, "avg_score": 0, "most_common_issues": [], "score_trend": []}

    total = len(uploads)
    avg_score = round(sum(u.get("overall_score", 0) for u in uploads) / total, 1)

    # Count issue frequency
    issue_counts = {}
    for u in uploads:
        for issue in u.get("top_issues", []):
            issue_counts[issue] = issue_counts.get(issue, 0) + 1

    most_common = sorted(issue_counts.items(), key=lambda x: x[1], reverse=True)

    # Score trend (last 10)
    score_trend = [
        {"title": u.get("video_title", ""), "score": u.get("overall_score", 0), "date": u.get("uploaded_at", "")}
        for u in uploads[:10]
    ]

    return {
        "total_uploads": total,
        "avg_score": avg_score,
        "most_common_issues": [{"issue": k, "count": v, "percentage": round(v / total * 100)} for k, v in most_common[:6]],
        "score_trend": score_trend,
    }


def detect_repeated_mistakes(result) -> list:
    """
    Compare current upload's issues against history.
    Returns list of repeated patterns with context.
    """
    metrics = _compute_metrics(result)
    current_issues = [key for key, check_fn in TRACKABLE_ISSUES.items() if check_fn(metrics)]

    if not current_issues:
        return []

    uploads = get_history()
    # Exclude the current video if it was already saved
    video_id = result.video_id if hasattr(result, "video_id") else result.get("video_id", "")
    past_uploads = [u for u in uploads if u.get("video_id") != video_id]

    if not past_uploads:
        return []

    total_past = len(past_uploads)
    repeated = []

    for issue in current_issues:
        past_count = sum(1 for u in past_uploads if issue in u.get("top_issues", []))
        frequency_pct = round(past_count / total_past * 100) if total_past > 0 else 0

        if past_count >= 1 and frequency_pct >= 40:
            severity = "chronic" if frequency_pct >= 75 else ("recurring" if frequency_pct >= 50 else "emerging")
            repeated.append({
                "issue": issue,
                "label": issue.replace("_", " ").title(),
                "past_count": past_count,
                "total_past": total_past,
                "frequency_pct": frequency_pct,
                "severity": severity,
            })

    # Sort by frequency
    repeated.sort(key=lambda x: x["frequency_pct"], reverse=True)

    # If repeated patterns found, ask Llama for personalized advice
    if repeated:
        repeated = _enrich_with_llama(repeated, metrics)

    return repeated


def _enrich_with_llama(patterns: list, metrics: dict) -> list:
    """Ask Llama for personalized advice on repeated mistakes."""
    import requests as req

    ollama_url = os.environ.get("OLLAMA_URL", "http://localhost:11434/api/generate")
    ollama_model = os.environ.get("OLLAMA_MODEL", "llama3.2:latest")

    issues_text = "\n".join(
        f"- {p['label']}: appeared in {p['past_count']}/{p['total_past']} past videos ({p['frequency_pct']}%)"
        for p in patterns
    )

    prompt = f"""You are a video improvement coach. This creator has uploaded {patterns[0]['total_past']} videos before.
The following mistakes keep repeating across their uploads AND appear again in their latest video:

{issues_text}

Current video stats: Score {metrics.get('overall_score', 0)}/100, Hook {metrics.get('hook_score', 0):.0%}, Dead Air {metrics.get('dead_air_percentage', 0)}%

For EACH repeated issue, give ONE specific, actionable sentence on how to permanently break this habit.
Return as a JSON array of objects with "issue" (the snake_case key) and "advice" (the sentence).
Return ONLY the JSON array, no markdown or explanation."""

    try:
        payload = {
            "model": ollama_model,
            "prompt": prompt,
            "stream": False,
            "options": {"temperature": 0.3},
        }
        response = req.post(ollama_url, json=payload, timeout=20)
        if response.status_code == 200:
            raw = response.json().get("response", "").strip()
            if raw.startswith("```"):
                raw = raw.split("\n", 1)[1] if "\n" in raw else raw[3:]
                raw = raw.rsplit("```", 1)[0]
            raw = raw.strip()
            advice_list = json.loads(raw)
            if isinstance(advice_list, list):
                advice_map = {a["issue"]: a["advice"] for a in advice_list if isinstance(a, dict) and "issue" in a}
                for p in patterns:
                    p["llama_advice"] = advice_map.get(p["issue"], "")
    except Exception as e:
        logger.warning(f"Llama repeated-mistake advice failed: {e}")

    return patterns
