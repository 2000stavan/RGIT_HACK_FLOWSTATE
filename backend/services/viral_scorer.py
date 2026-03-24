"""
═══════════════════════════════════════════════════════════════
  viral_scorer.py — Viral Score Calculator + Comparison Engine
  Computes before/after viral potential scores and generates
  comparison insights from YouTube viral videos.
═══════════════════════════════════════════════════════════════
"""

import logging
from analyzers.category_weights import get_weights, get_thresholds, CATEGORY_INFO

logger = logging.getLogger("hook_architect")


def compute_viral_score(analysis_result: dict, category: str) -> dict:
    """
    B3: Compute a 0-100 viral potential score based on category-weighted factors.

    Returns: {
        "score": int,
        "breakdown": { factor: {score, weight, contribution} },
        "penalties": [str],
    }
    """
    attention_frames = analysis_result.get("attention_frames", [])
    audio_frames = analysis_result.get("audio_frames", [])
    visual_frames = analysis_result.get("visual_frames", [])

    if not attention_frames:
        return {"score": 0, "breakdown": {}, "penalties": []}

    weights = get_weights(category)
    thresholds = get_thresholds(category)

    n = len(attention_frames)

    # === Factor scores (0-1 each) ===

    # 1. Overall excitement average
    if hasattr(attention_frames[0], 'excitement_index'):
        avg_excitement = sum(f.excitement_index for f in attention_frames) / n / 100
    else:
        avg_excitement = sum(f.get("excitement_index", 0) for f in attention_frames) / n / 100

    # 2. Hook strength (first 3 seconds)
    hook_secs = min(thresholds.get("opening_weak_seconds", 3), n)
    if hasattr(attention_frames[0], 'excitement_index'):
        hook_score = sum(attention_frames[i].excitement_index for i in range(hook_secs)) / hook_secs / 100
    else:
        hook_score = sum(attention_frames[i].get("excitement_index", 0) for i in range(hook_secs)) / hook_secs / 100

    # 3. Pacing score (scene change frequency)
    if visual_frames:
        if hasattr(visual_frames[0], 'scene_change'):
            scene_changes = sum(1 for f in visual_frames if f.scene_change)
        else:
            scene_changes = sum(1 for f in visual_frames if f.get("scene_change", False))
        pacing_score = min(scene_changes / max(n / 5, 1), 1.0)  # expect ~1 cut per 5 sec
    else:
        pacing_score = 0.0

    # 4. Highlight density
    if hasattr(attention_frames[0], 'segment_type'):
        highlight_count = sum(1 for f in attention_frames if f.segment_type == "highlight")
    else:
        highlight_count = sum(1 for f in attention_frames if f.get("segment_type") == "highlight")
    highlight_density = highlight_count / n

    # 5. Energy consistency (low variance = consistent)
    if hasattr(attention_frames[0], 'excitement_index'):
        scores = [f.excitement_index for f in attention_frames]
    else:
        scores = [f.get("excitement_index", 0) for f in attention_frames]
    if len(scores) > 1:
        mean = sum(scores) / len(scores)
        variance = sum((s - mean) ** 2 for s in scores) / len(scores)
        std_dev = variance ** 0.5
        consistency = max(0, 1.0 - std_dev / 50)  # Lower std = more consistent
    else:
        consistency = 0.5

    # 6. Engagement ratio (no content smells)
    if hasattr(attention_frames[0], 'content_smells'):
        smell_count = sum(len(f.content_smells) for f in attention_frames)
    else:
        smell_count = sum(len(f.get("content_smells", [])) for f in attention_frames)
    smell_penalty = min(smell_count / max(n, 1), 1.0)
    cleanliness = 1.0 - smell_penalty

    # === Weighted viral score ===
    breakdown = {
        "excitement": {"score": round(avg_excitement, 3), "weight": 0.25, "contribution": round(avg_excitement * 0.25 * 100, 1)},
        "hook_strength": {"score": round(hook_score, 3), "weight": 0.20, "contribution": round(hook_score * 0.20 * 100, 1)},
        "pacing": {"score": round(pacing_score, 3), "weight": 0.15, "contribution": round(pacing_score * 0.15 * 100, 1)},
        "highlight_density": {"score": round(highlight_density, 3), "weight": 0.15, "contribution": round(highlight_density * 0.15 * 100, 1)},
        "consistency": {"score": round(consistency, 3), "weight": 0.10, "contribution": round(consistency * 0.10 * 100, 1)},
        "cleanliness": {"score": round(cleanliness, 3), "weight": 0.15, "contribution": round(cleanliness * 0.15 * 100, 1)},
    }

    raw_score = sum(b["contribution"] for b in breakdown.values())
    viral_score = int(min(max(round(raw_score), 0), 100))

    # === Penalties ===
    penalties = []
    if hook_score < 0.4:
        penalties.append("Weak opening hook — first few seconds lack energy")
    if pacing_score < 0.2:
        penalties.append("Slow pacing — not enough scene changes")
    if highlight_density < 0.5:
        penalties.append("Too much dead air — less than 50% highlight content")
    if smell_penalty > 0.3:
        penalties.append("Multiple content smells detected")

    return {
        "score": viral_score,
        "breakdown": breakdown,
        "penalties": penalties,
    }


def compute_projected_score(analysis_result: dict, recommendations: list, category: str) -> dict:
    """
    B3: Compute projected viral score assuming recommendations are applied.
    Simulates improvements based on recommendation types.

    Returns: same format as compute_viral_score but with projected improvements
    """
    base = compute_viral_score(analysis_result, category)
    base_score = base["score"]

    # Simulate improvement per recommendation type
    improvement = 0
    fix_count = sum(1 for r in recommendations if (r.type if hasattr(r, 'type') else r.get("type")) == "fix")
    strength_count = sum(1 for r in recommendations if (r.type if hasattr(r, 'type') else r.get("type")) == "strength")

    # Each fix applied gives diminishing returns
    for i in range(fix_count):
        improvement += max(8 - i * 1.5, 1)  # 8, 6.5, 5, 3.5, 2, 1, 1...

    # Restructure bonus
    has_restructure = any((r.type if hasattr(r, 'type') else r.get("type")) == "restructure" for r in recommendations)
    if has_restructure:
        improvement += 5

    projected_score = int(min(base_score + improvement, 98))  # Cap at 98

    # Build improved breakdown
    improved_breakdown = {}
    for k, v in base["breakdown"].items():
        boost = min(improvement / 100 * v["weight"], 0.15)  # proportional boost
        new_score = min(v["score"] + boost, 1.0)
        improved_breakdown[k] = {
            "score": round(new_score, 3),
            "weight": v["weight"],
            "contribution": round(new_score * v["weight"] * 100, 1),
        }

    return {
        "score": projected_score,
        "breakdown": improved_breakdown,
        "penalties": [],  # Assuming all fixed
        "improvements_applied": fix_count,
    }


def generate_viral_insights(analysis_result: dict, viral_videos: list, category: str) -> list[dict]:
    """
    B2: Use Llama to generate personalized viral insights by comparing
    the user's video metrics against the top viral videos found on YouTube.

    Returns: list of insight dicts [{title, description, type: "tip"|"warning"|"strength"}]
    """
    if not viral_videos:
        return []

    import os
    import requests as req
    import json

    attention_frames = analysis_result.get("attention_frames", [])
    duration = analysis_result.get("duration", 0)
    n = len(attention_frames) or 1

    # Build user video stats summary
    if attention_frames:
        if hasattr(attention_frames[0], 'excitement_index'):
            scores = [f.excitement_index for f in attention_frames]
            highlight_count = sum(1 for f in attention_frames if f.segment_type == "highlight")
        else:
            scores = [f.get("excitement_index", 0) for f in attention_frames]
            highlight_count = sum(1 for f in attention_frames if f.get("segment_type") == "highlight")
        avg_excitement = round(sum(scores) / len(scores), 1)
        highlight_pct = round(highlight_count / n * 100, 1)
    else:
        avg_excitement = 0
        highlight_pct = 0

    visual_frames = analysis_result.get("visual_frames", [])
    if visual_frames:
        if hasattr(visual_frames[0], 'scene_change'):
            scene_changes = sum(1 for f in visual_frames if f.scene_change)
        else:
            scene_changes = sum(1 for f in visual_frames if f.get("scene_change", False))
        cuts_per_min = round(scene_changes / max(duration / 60, 0.1), 1)
    else:
        cuts_per_min = 0

    user_title = analysis_result.get("video_title", analysis_result.get("filename", "Unknown"))

    # Build viral videos summary for Llama
    viral_summary = []
    for v in viral_videos[:5]:
        viral_summary.append({
            "title": v.get("title", ""),
            "views": v.get("views", 0),
            "likes": v.get("likes", 0),
            "duration_seconds": v.get("duration_seconds", 0),
            "tags": v.get("tags", [])[:5],
        })

    avg_viral_views = sum(v["views"] for v in viral_summary) / len(viral_summary) if viral_summary else 0
    avg_viral_duration = sum(v["duration_seconds"] for v in viral_summary) / len(viral_summary) if viral_summary else 0

    prompt = f"""You are a video content strategist. Analyze how this user's video compares to the top viral videos in its niche, and generate exactly 4 personalized insights.

USER'S VIDEO:
- Title: "{user_title}"
- Category: {category}
- Duration: {int(duration)} seconds
- Average Excitement Score: {avg_excitement}/100
- Highlight Coverage: {highlight_pct}%
- Cuts per Minute: {cuts_per_min}

TOP VIRAL VIDEOS IN THIS NICHE:
{json.dumps(viral_summary, indent=2)}

Average Viral Video Views: {int(avg_viral_views):,}
Average Viral Video Duration: {int(avg_viral_duration)} seconds

Generate EXACTLY 4 insights as a JSON array. Each insight must have:
- "title": a short specific title (not generic)
- "description": 1-2 sentences of actionable, personalized advice referencing actual numbers
- "type": one of "strength", "warning", or "tip"

At least one must be a "strength" (something the user is doing right).
At least one must be a "warning" (something that needs fixing).
Be specific — reference the user's actual metrics and the viral video data. Do NOT be generic.

Return ONLY the raw JSON array, no markdown formatting, no explanation."""

    ollama_url = os.environ.get("OLLAMA_URL", "http://localhost:11434/api/generate")
    ollama_model = os.environ.get("OLLAMA_MODEL", "llama3.2:latest")

    try:
        payload = {
            "model": ollama_model,
            "prompt": prompt,
            "stream": False,
            "options": {"temperature": 0.3},
        }
        response = req.post(ollama_url, json=payload, timeout=30)
        if response.status_code == 200:
            raw = response.json().get("response", "").strip()
            # Try to parse the JSON from Llama's response
            # Strip any markdown fences if present
            if raw.startswith("```"):
                raw = raw.split("\n", 1)[1] if "\n" in raw else raw[3:]
                raw = raw.rsplit("```", 1)[0]
            raw = raw.strip()

            insights = json.loads(raw)
            if isinstance(insights, list) and len(insights) > 0:
                # Validate each insight has required fields
                valid = []
                for ins in insights[:4]:
                    if isinstance(ins, dict) and "title" in ins and "description" in ins:
                        valid.append({
                            "title": ins["title"],
                            "description": ins["description"],
                            "type": ins.get("type", "tip"),
                        })
                if valid:
                    logger.info(f"Llama generated {len(valid)} personalized viral insights.")
                    return valid

    except Exception as e:
        logger.error(f"Llama viral insights failed: {type(e).__name__}: {e}")

    # Minimal fallback if Llama is completely unreachable
    logger.warning("Using minimal fallback for viral insights (Llama unavailable).")
    fallback = []
    if viral_videos:
        top = viral_videos[0]
        fallback.append({
            "title": f"Study: {top.get('title', 'Top Video')[:50]}",
            "description": f"This viral video has {top.get('views', 0):,} views. Study its hook, pacing, and thumbnail for ideas.",
            "type": "tip",
        })
    if duration > avg_viral_duration * 1.3:
        fallback.append({
            "title": "Consider trimming your video",
            "description": f"Your video is {int(duration)}s but viral videos average {int(avg_viral_duration)}s.",
            "type": "warning",
        })
    return fallback

