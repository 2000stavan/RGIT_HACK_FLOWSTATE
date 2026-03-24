"""
═══════════════════════════════════════════════════════════════
  recommender.py — Recommendation Engine
  OWNER: STAVAN (stavan/core)
  DO NOT EDIT if you are not Stavan.
═══════════════════════════════════════════════════════════════

  This file handles:
  - F16: Timestamped Fix Suggestions
  - F17: "What's Working" Mode
  - F18: "Build from Best Moment"
  - F19: AI Video Coach (Gemini integration)

  Called by: main.py after attention engine
  Input: list[AttentionFrame] + list[AudioFrame] + list[VisualFrame]
  Output: list[Recommendation]

  See implement-stavan.md for exact build instructions.
"""

import os
import logging
from models.schemas import AttentionFrame, AudioFrame, VisualFrame, Recommendation

logger = logging.getLogger("hook_architect")


# ─── Category-Specific Suggestion Templates ───

CATEGORY_SUGGESTIONS = {
    "gaming": {
        "both_weak": "Add reaction highlights, quick cuts, and commentary energy. Gaming viewers need constant stimulation.",
        "visual_weak": "Add gameplay montage cuts, zoom-ins on key moments, or overlay effects. Your commentary is fine but visuals are flat.",
        "audio_weak": "Boost your commentary energy — react louder, add sound effects, or layer game audio. Visuals are OK but audio falls flat.",
        "moderate": "Speed up the pacing — add cuts every 2-3 seconds and increase commentary intensity.",
    },
    "sports": {
        "both_weak": "This looks like dead footage — cut to close-up action shots, add crowd audio, and use dramatic replays.",
        "visual_weak": "Switch to a different angle, add slow-motion, or cut to crowd reaction. Audio energy is there but visuals don't match.",
        "audio_weak": "Add crowd roar, impactful commentary, or dramatic music build-up. The action is visible but audio doesn't sell it.",
        "moderate": "Add multi-angle cuts and sync audio peaks with visual highlights. Build a climax structure.",
    },
    "education": {
        "both_weak": "Switch to a visual aid (diagram, slide, screen share) and vary your vocal tone. Talking head without visuals loses viewers.",
        "visual_weak": "Add a relevant diagram, text overlay, or screen recording. Educational content needs visual reinforcement.",
        "audio_weak": "Emphasize key points with vocal variation. Ask a question to re-engage, or add a brief transition.",
        "moderate": "Break up this section with a quick summary graphic or a 'key takeaway' text overlay.",
    },
    "travel": {
        "both_weak": "Switch to a different location shot, add cinematic music, and use smooth transitions. This section lacks visual wow.",
        "visual_weak": "Cut to a new scenic angle, add a drone shot, or use a smooth pan. Music energy is fine but visuals are stale.",
        "audio_weak": "Add ambient music that matches the mood, or reduce narration to let the visuals breathe.",
        "moderate": "Add a scene transition with a beat drop. Travel content thrives on visual variety synced to music.",
    },
}

DEFAULT_SUGGESTIONS = {
    "both_weak": "This section needs a complete rework — both audio and visual are flat. Add energy, cuts, and vocal variation.",
    "visual_weak": "Add a visual cut, zoom, or B-roll — your audio carries energy but the visual is static.",
    "audio_weak": "Increase vocal energy, add background music, or vary your tone — the visual is fine but audio drops.",
    "moderate": "Both signals are moderate but combined score is low. Try adding a scene change or increasing pace.",
}


# ─── Phase 2: Core Recommendation Engine ───

def generate_recommendations(
    attention_frames: list[AttentionFrame],
    audio_frames: list[AudioFrame],
    visual_frames: list[VisualFrame],
    history: dict = None,
    category: str = "gaming",
) -> list[Recommendation]:
    """
    F16: Generate timestamped fix suggestions for dead air zones.
    Uses category-specific suggestion templates.
    """
    if not attention_frames:
        return []

    suggestions = CATEGORY_SUGGESTIONS.get(category, DEFAULT_SUGGESTIONS)
    recommendations: list[Recommendation] = []
    n = len(attention_frames)
    i = 0

    # Find consecutive dead_air blocks
    dead_air_blocks: list[dict] = []
    while i < n:
        if attention_frames[i].segment_type == "dead_air":
            block_start = i
            while i < n and attention_frames[i].segment_type == "dead_air":
                i += 1
            dead_air_blocks.append({"start_idx": block_start, "end_idx": i - 1})
        else:
            i += 1

    # Diagnose each block
    for block in dead_air_blocks:
        s, e = block["start_idx"], block["end_idx"]
        start_ts = attention_frames[s].timestamp
        end_ts = attention_frames[e].timestamp
        duration = end_ts - start_ts + 1

        avg_audio = sum(audio_frames[t].energy for t in range(s, e + 1)) / (e - s + 1)
        avg_visual = sum(visual_frames[t].motion_density for t in range(s, e + 1)) / (e - s + 1)

        severity = "critical" if duration >= 5 else "warning"
        audio_weak = avg_audio < 0.3
        visual_weak = avg_visual < 0.2

        if audio_weak and visual_weak:
            title = f"Dead Air Zone ({int(duration)}s)"
            suggestion = suggestions["both_weak"]
            explanation = f"Both audio energy ({avg_audio:.2f}) and visual motion ({avg_visual:.2f}) are critically low for {int(duration)} seconds."
        elif visual_weak:
            title = f"Visual Flatline ({int(duration)}s)"
            suggestion = suggestions["visual_weak"]
            explanation = f"Visual motion is only {avg_visual:.2f} while audio is {avg_audio:.2f}."
        elif audio_weak:
            title = f"Audio Dip ({int(duration)}s)"
            suggestion = suggestions["audio_weak"]
            explanation = f"Audio energy is only {avg_audio:.2f} while visual motion is {avg_visual:.2f}."
        else:
            title = f"Low Engagement Zone ({int(duration)}s)"
            suggestion = suggestions["moderate"]
            explanation = f"Neither audio ({avg_audio:.2f}) nor visual ({avg_visual:.2f}) are critically low, but together they lack excitement."

        # Enrich with content smell advice
        smells_in_block = set()
        for t in range(s, e + 1):
            smells_in_block.update(attention_frames[t].content_smells)
        if "energy_mismatch" in smells_in_block:
            suggestion += " Also detected energy mismatch — match your audio/visual energy levels."

        recommendations.append(Recommendation(
            timestamp=start_ts, end_timestamp=end_ts, type="fix",
            severity=severity, title=title, suggestion=suggestion, explanation=explanation,
        ))

    return sorted(recommendations, key=lambda r: r.timestamp)


# ─── Phase 3: "What's Working" Mode ───

def find_strengths(attention_frames: list[AttentionFrame]) -> list[Recommendation]:
    """
    F17: Find top 20% excitement moments.
    Returns recommendations with type="strength".
    """
    if not attention_frames:
        return []

    scores = [(i, af.excitement_index) for i, af in enumerate(attention_frames)]
    scores.sort(key=lambda x: x[1], reverse=True)

    # Top 20%
    top_count = max(1, len(scores) // 5)
    top_frames = scores[:top_count]

    strengths: list[Recommendation] = []
    for idx, score in top_frames:
        ts = attention_frames[idx].timestamp
        minutes = int(ts) // 60
        seconds = int(ts) % 60
        time_label = f"{minutes}:{seconds:02d}"

        strengths.append(Recommendation(
            timestamp=ts,
            end_timestamp=ts,
            type="strength",
            severity="info",
            title=f"Peak Moment at {time_label}",
            suggestion=f"Your energy at {time_label} scored {score}/100 — this is in your top {int(100 * (top_frames.index((idx, score)) + 1) / len(attention_frames))}%. Do this MORE.",
            explanation=f"Excitement index {score} is in the top 20% of your video. This segment demonstrates what's working well.",
        ))

    return strengths


# ─── Phase 3: "Build from Best Moment" ───

def suggest_restructure(attention_frames: list[AttentionFrame]) -> Recommendation | None:
    """
    F18: Find the single highest excitement moment and suggest opening with it.
    """
    if not attention_frames:
        return None

    peak_idx = max(range(len(attention_frames)), key=lambda i: attention_frames[i].excitement_index)
    peak = attention_frames[peak_idx]
    ts = peak.timestamp
    minutes = int(ts) // 60
    seconds = int(ts) % 60

    return Recommendation(
        timestamp=ts,
        end_timestamp=ts + 3,
        type="restructure",
        severity="info",
        title=f"Open with your best moment ({minutes}:{seconds:02d})",
        suggestion=f"Your strongest moment is at {minutes}:{seconds:02d} (score: {peak.excitement_index}). What if your video OPENED with this energy? The first 3 seconds determine whether viewers stay.",
        explanation=f"The peak excitement index of {peak.excitement_index} at {minutes}:{seconds:02d} is the single most engaging moment. Leading with your strongest content maximizes hook retention.",
    )


# ─── Phase 3: AI Video Coach ───

def _safe_float(value, decimals=2):
    """Safely format a value as float string, returning 'N/A' if not numeric."""
    try:
        return f"{float(value):.{decimals}f}"
    except (ValueError, TypeError):
        return "N/A"


def ai_coach_explain(
    recommendations: list[Recommendation],
    attention_summary: dict,
    category: str = "gaming",
    attention_frames: list = None,
) -> dict:
    """
    F19: Deep disengagement analysis via Llama.
    Identifies exact viewer drop-off points and provides personalized fixes.
    Returns: {"coaching_text": str, "highlights": [{"timestamp", "label"}], "source": "llama" | "fallback"}
    """
    try:
        import requests

        ollama_url = os.environ.get("OLLAMA_URL", "http://localhost:11434/api/generate")
        ollama_model = os.environ.get("OLLAMA_MODEL", "llama3.2:latest")

        logger.info(f"AI Coach: Connecting to Ollama at {ollama_url} with model '{ollama_model}'")

        # === Build disengagement analysis from attention_frames ===
        disengagement_zones = []
        engagement_timeline = []

        if attention_frames:
            # Identify dead air zones and excitement drops
            prev_excitement = None
            zone_start = None
            zone_type = None

            for i, frame in enumerate(attention_frames):
                exc = frame.excitement_index if hasattr(frame, 'excitement_index') else frame.get("excitement_index", 0)
                seg = frame.segment_type if hasattr(frame, 'segment_type') else frame.get("segment_type", "")
                ts = frame.timestamp if hasattr(frame, 'timestamp') else frame.get("timestamp", i)
                smells = frame.content_smells if hasattr(frame, 'content_smells') else frame.get("content_smells", [])

                # Track engagement every 5 seconds for timeline
                if i % 5 == 0:
                    engagement_timeline.append(f"{int(ts)}s: {exc}/100 ({seg})")

                # Detect dead air zone starts/ends
                if seg == "dead_air" and zone_start is None:
                    zone_start = ts
                    zone_type = "dead_air"
                elif seg != "dead_air" and zone_start is not None and zone_type == "dead_air":
                    disengagement_zones.append({
                        "start": zone_start, "end": ts,
                        "type": "Dead Air Zone",
                        "detail": f"Excitement dropped below threshold for {ts - zone_start:.0f}s"
                    })
                    zone_start = None
                    zone_type = None

                # Detect sharp excitement drops
                if prev_excitement is not None and prev_excitement - exc > 25:
                    disengagement_zones.append({
                        "start": ts - 1, "end": ts,
                        "type": "Sharp Drop",
                        "detail": f"Excitement plunged from {prev_excitement} to {exc} in 1 second"
                    })

                # Detect content smells
                if smells:
                    for smell in smells:
                        smell_label = smell.replace("_", " ").title()
                        disengagement_zones.append({
                            "start": ts, "end": ts + 1,
                            "type": f"Content Smell: {smell_label}",
                            "detail": f"{smell_label} detected at {ts:.0f}s (exc={exc})"
                        })

                prev_excitement = exc

            # Close any open zone
            if zone_start is not None:
                last_ts = attention_frames[-1].timestamp if hasattr(attention_frames[-1], 'timestamp') else len(attention_frames)
                disengagement_zones.append({
                    "start": zone_start, "end": last_ts,
                    "type": "Dead Air Zone",
                    "detail": f"Video ends in dead air from {zone_start:.0f}s"
                })

        # Deduplicate zones (keep unique by start time)
        seen_starts = set()
        unique_zones = []
        for z in disengagement_zones:
            key = f"{z['start']:.0f}-{z['type']}"
            if key not in seen_starts:
                seen_starts.add(key)
                unique_zones.append(z)
        disengagement_zones = unique_zones[:10]  # Cap at 10 most important

        # Format disengagement zones for prompt
        zones_text = "\n".join(
            f"- [{z['type']}] {z['start']:.0f}s–{z['end']:.0f}s: {z['detail']}"
            for z in disengagement_zones
        ) if disengagement_zones else "No major disengagement zones detected."

        # Format recommendations
        top_recs = sorted(recommendations, key=lambda r: r.timestamp)[:6]
        recs_text = "\n".join(
            f"- [{r.severity}] {r.timestamp:.0f}–{r.end_timestamp:.0f}s: {r.title} → {r.suggestion}"
            for r in top_recs
        )

        # Format timeline
        timeline_text = " | ".join(engagement_timeline[:20]) if engagement_timeline else "N/A"

        # Safe formatting
        avg_energy = _safe_float(attention_summary.get('avg_energy', 0), 2)
        avg_speech_pace = _safe_float(attention_summary.get('avg_speech_pace', 0), 1)
        total_silence_pct = _safe_float(attention_summary.get('total_silence_pct', 0), 1)
        video_title = attention_summary.get('video_title', 'Unknown')

        prompt = f"""You are a world-class video content coach. Analyze this video's viewer disengagement data and produce a structured diagnosis.

VIDEO: "{video_title}"
CATEGORY: {category.upper()}
DURATION: {attention_summary.get('duration', 0):.0f}s
OVERALL SCORE: {attention_summary.get('overall_score', 0)}/100
HIGHLIGHT: {attention_summary.get('highlight_percentage', 0)}% | DEAD AIR: {attention_summary.get('dead_air_percentage', 0)}%
AVG ENERGY: {avg_energy} | SPEECH PACE: {avg_speech_pace} wps | SILENCE: {total_silence_pct}%

ENGAGEMENT TIMELINE (every 5 seconds):
{timeline_text}

VIEWER DISENGAGEMENT ZONES:
{zones_text}

DETECTED ISSUES:
{recs_text}

Return a JSON object with this EXACT structure:
{{
  "summary": "2-3 sentence overall verdict on the video. Be specific with numbers.",
  "pairs": [
    {{
      "timestamp": "0-3s",
      "problem": "Specific problem description with data",
      "fix": "Specific actionable fix — say exactly what to do",
      "severity": "critical"
    }}
  ]
}}

Generate 4-6 pairs. Each pair must:
- Reference exact timestamps from the data above
- The "problem" column must describe WHAT is wrong and WHY viewers leave
- The "fix" column must say EXACTLY what to change (not vague advice)
- "severity" must be "critical", "warning", or "info"

Order by severity (critical first). Return ONLY the raw JSON, no markdown, no explanation."""

        import json as json_lib

        payload = {
            "model": ollama_model,
            "prompt": prompt,
            "stream": False,
            "options": {"temperature": 0.3},
        }

        response = requests.post(ollama_url, json=payload, timeout=120)
        response.raise_for_status()
        result_json = response.json()
        raw_text = result_json.get("response", "")

        if not raw_text or not raw_text.strip():
            logger.warning("AI Coach: Ollama returned empty response, using fallback.")
            return _fallback_coach(recommendations, attention_summary)

        # Parse JSON from Llama response
        coaching_pairs = []
        coaching_summary = ""
        try:
            raw = raw_text.strip()
            if raw.startswith("```"):
                raw = raw.split("\n", 1)[1] if "\n" in raw else raw[3:]
                raw = raw.rsplit("```", 1)[0]
            raw = raw.strip()
            parsed = json_lib.loads(raw)
            coaching_summary = parsed.get("summary", "")
            pairs_raw = parsed.get("pairs", [])
            for p in pairs_raw[:6]:
                if isinstance(p, dict) and "problem" in p and "fix" in p:
                    coaching_pairs.append({
                        "timestamp": p.get("timestamp", ""),
                        "problem": p["problem"],
                        "fix": p["fix"],
                        "severity": p.get("severity", "warning"),
                    })
        except (json_lib.JSONDecodeError, KeyError, TypeError) as e:
            logger.warning(f"AI Coach: Failed to parse Llama JSON ({e}), using raw text.")
            # If JSON parsing fails, return the raw text as a single pair
            coaching_summary = raw_text.strip()

        # Build highlights from disengagement zones + recommendations
        highlights = []
        for z in disengagement_zones[:5]:
            highlights.append({"timestamp": z["start"], "label": z["type"]})
        for r in top_recs:
            highlights.append({"timestamp": r.timestamp, "label": r.title})
        seen_ts = set()
        unique_highlights = []
        for h in highlights:
            if h["timestamp"] not in seen_ts:
                seen_ts.add(h["timestamp"])
                unique_highlights.append(h)

        logger.info(f"AI Coach: Generated {len(coaching_pairs)} problem/fix pairs, {len(disengagement_zones)} disengagement zones.")

        return {
            "coaching_text": coaching_summary,
            "coaching_pairs": coaching_pairs,
            "highlights": unique_highlights[:8],
            "source": "llama",
            "disengagement_zones": len(disengagement_zones),
        }

    except Exception as e:
        logger.error(f"AI Coach: Ollama call failed — {type(e).__name__}: {e}. Falling back to template coach.")
        return _fallback_coach(recommendations, attention_summary)


def _fallback_coach(recommendations: list[Recommendation], attention_summary: dict) -> dict:
    """Fallback when Gemini API is unavailable — generate a basic coaching response."""
    score = attention_summary.get("overall_score", 0)
    hl_pct = attention_summary.get("highlight_percentage", 0)

    if score >= 70:
        opening = "Great work! Your video has strong engagement overall."
    elif score >= 40:
        opening = "Your video has a solid foundation with room for improvement."
    else:
        opening = "Your video needs some attention — let's work on boosting engagement."

    fixes = [r for r in recommendations if r.type == "fix"]
    fix_lines = []
    for r in fixes[:3]:
        fix_lines.append(f"At {r.timestamp:.0f}-{r.end_timestamp:.0f}s: {r.suggestion}")

    coaching_text = f"{opening} Your overall score is {score}/100 with {hl_pct}% highlight content.\n\n"
    if fix_lines:
        coaching_text += "Here's what to focus on:\n" + "\n".join(f"• {line}" for line in fix_lines)
    else:
        coaching_text += "Keep doing what you're doing — the energy and pacing are working well!"

    highlights = [{"timestamp": r.timestamp, "label": r.title} for r in fixes[:5]]

    return {"coaching_text": coaching_text, "highlights": highlights, "source": "fallback"}
