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
from models.schemas import AttentionFrame, AudioFrame, VisualFrame, Recommendation


# ─── Phase 2: Core Recommendation Engine ───

def generate_recommendations(
    attention_frames: list[AttentionFrame],
    audio_frames: list[AudioFrame],
    visual_frames: list[VisualFrame],
    history: dict = None,
) -> list[Recommendation]:
    """
    F16: Generate timestamped fix suggestions for dead air zones.
    """
    if not attention_frames:
        return []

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
            suggestion = "This section needs a complete rework — both audio and visual are flat. Add energy, cuts, and vocal variation."
            explanation = f"Both audio energy ({avg_audio:.2f}) and visual motion ({avg_visual:.2f}) are critically low for {int(duration)} seconds."
        elif visual_weak:
            title = f"Visual Flatline ({int(duration)}s)"
            suggestion = "Add a visual cut, zoom, or B-roll — your audio carries energy but the visual is static."
            explanation = f"Visual motion is only {avg_visual:.2f} while audio is {avg_audio:.2f}."
        elif audio_weak:
            title = f"Audio Dip ({int(duration)}s)"
            suggestion = "Increase vocal energy, add background music, or vary your tone — the visual is fine but audio drops."
            explanation = f"Audio energy is only {avg_audio:.2f} while visual motion is {avg_visual:.2f}."
        else:
            title = f"Low Engagement Zone ({int(duration)}s)"
            suggestion = "Both signals are moderate but combined score is low. Try adding a scene change or increasing pace."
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

def ai_coach_explain(
    recommendations: list[Recommendation],
    attention_summary: dict,
) -> dict:
    """
    F19: Send top recommendations + summary to Gemini for coaching narrative.
    Returns: {"coaching_text": str, "highlights": [{"timestamp", "label"}]}
    """
    try:
        import google.generativeai as genai

        api_key = os.environ.get("GEMINI_API_KEY", "")
        if not api_key:
            return _fallback_coach(recommendations, attention_summary)

        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-pro")

        # Build the prompt
        top_recs = sorted(recommendations, key=lambda r: r.timestamp)[:5]
        recs_text = "\n".join(
            f"- [{r.severity}] {r.timestamp:.0f}-{r.end_timestamp:.0f}s: {r.title} → {r.suggestion}"
            for r in top_recs
        )

        prompt = f"""You are a friendly, encouraging video content coach. Given this analysis data, explain to the creator what they should change and why. Be specific with timestamps. Keep it under 200 words.

VIDEO SUMMARY:
- Overall Score: {attention_summary.get('overall_score', 'N/A')}/100
- Highlight: {attention_summary.get('highlight_percentage', 'N/A')}%
- Dead Air: {attention_summary.get('dead_air_percentage', 'N/A')}%
- Duration: {attention_summary.get('duration', 'N/A')}s

AUDIO INSIGHTS:
- Average Energy: {attention_summary.get('avg_energy', 'N/A'):.2f}
- Speech Pace: {attention_summary.get('avg_speech_pace', 'N/A'):.1f} words/sec
- Silence: {attention_summary.get('total_silence_pct', 'N/A'):.1f}%
- Low Energy Zones: {attention_summary.get('low_energy_zones', 0)}
- Monotone Zones: {attention_summary.get('monotone_zones', 0)}
- Repetitive Zones: {attention_summary.get('repetitive_zones', 0)}

TOP ISSUES:
{recs_text}

Respond in a warm, coach-like tone. Start with what's working, then address the issues."""

        response = model.generate_content(prompt)

        highlights = [
            {"timestamp": r.timestamp, "label": r.title}
            for r in top_recs
        ]

        return {
            "coaching_text": response.text,
            "highlights": highlights,
        }

    except Exception:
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

    return {"coaching_text": coaching_text, "highlights": highlights}
