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

    ALGORITHM:
    1. Find consecutive dead_air segments → group into blocks
    2. For each block: diagnose PRIMARY cause (audio? visual? both?)
    3. Generate recommendation with type="fix"
    4. Severity: <5 sec → "warning", ≥5 sec → "critical"
    """
    if not attention_frames:
        return []

    recommendations: list[Recommendation] = []

    # --- Step 1: Find consecutive dead_air blocks ---
    dead_air_blocks: list[dict] = []
    n = len(attention_frames)
    i = 0

    while i < n:
        if attention_frames[i].segment_type == "dead_air":
            block_start = i
            while i < n and attention_frames[i].segment_type == "dead_air":
                i += 1
            block_end = i - 1  # inclusive
            dead_air_blocks.append({"start_idx": block_start, "end_idx": block_end})
        else:
            i += 1

    # --- Step 2 & 3: Diagnose each block and generate recommendations ---
    for block in dead_air_blocks:
        s, e = block["start_idx"], block["end_idx"]
        start_ts = attention_frames[s].timestamp
        end_ts = attention_frames[e].timestamp
        duration = end_ts - start_ts + 1  # +1 because each frame is 1 second

        # Average audio and visual energy across the block
        avg_audio = sum(audio_frames[t].energy for t in range(s, e + 1)) / (e - s + 1)
        avg_visual = sum(visual_frames[t].motion_density for t in range(s, e + 1)) / (e - s + 1)

        # Severity based on duration
        severity = "critical" if duration >= 5 else "warning"

        # Diagnose primary cause
        audio_weak = avg_audio < 0.3
        visual_weak = avg_visual < 0.2

        if audio_weak and visual_weak:
            title = f"Dead Air Zone ({int(duration)}s)"
            suggestion = "This section needs a complete rework — both audio and visual are flat. Add energy, cuts, and vocal variation."
            explanation = (
                f"Both audio energy ({avg_audio:.2f}) and visual motion ({avg_visual:.2f}) are critically low "
                f"for {int(duration)} seconds. Viewers will leave during this stretch."
            )
        elif visual_weak:
            title = f"Visual Flatline ({int(duration)}s)"
            suggestion = "Add a visual cut, zoom, or B-roll — your audio carries energy but the visual is static."
            explanation = (
                f"Visual motion is only {avg_visual:.2f} while audio is {avg_audio:.2f}. "
                f"The mismatch causes viewer fatigue even though you sound engaged."
            )
        elif audio_weak:
            title = f"Audio Dip ({int(duration)}s)"
            suggestion = "Increase vocal energy, add background music, or vary your tone — the visual is fine but audio drops."
            explanation = (
                f"Audio energy is only {avg_audio:.2f} while visual motion is {avg_visual:.2f}. "
                f"Quiet or monotone audio undercuts the visual interest."
            )
        else:
            title = f"Low Engagement Zone ({int(duration)}s)"
            suggestion = "Both signals are moderate but combined score is low. Try adding a scene change or increasing pace."
            explanation = (
                f"Neither audio ({avg_audio:.2f}) nor visual ({avg_visual:.2f}) are critically low, "
                f"but together they don't generate enough excitement."
            )

        # Check for content smells in this block and add smell-specific advice
        smells_in_block = set()
        for t in range(s, e + 1):
            smells_in_block.update(attention_frames[t].content_smells)

        if "energy_mismatch" in smells_in_block:
            suggestion += " Also detected energy mismatch — match your audio/visual energy levels."

        recommendations.append(Recommendation(
            timestamp=start_ts,
            end_timestamp=end_ts,
            type="fix",
            severity=severity,
            title=title,
            suggestion=suggestion,
            explanation=explanation,
        ))

    return sorted(recommendations, key=lambda r: r.timestamp)


# ─── Phase 3: Strengths (TODO) ───

def find_strengths(attention_frames: list[AttentionFrame]) -> list[Recommendation]:
    """
    F17: Find top 20% excitement moments.
    Returns recommendations with type="strength".

    TODO (Stavan): Implement in Phase 3
    See implement-stavan.md Step 3.3
    """
    pass


def suggest_restructure(attention_frames: list[AttentionFrame]) -> Recommendation:
    """
    F18: Find highest excitement moment and suggest opening with it.
    Returns single recommendation with type="restructure".

    TODO (Stavan): Implement in Phase 3
    See implement-stavan.md Step 3.3
    """
    pass


def ai_coach_explain(
    recommendations: list[Recommendation],
    attention_summary: dict,
) -> dict:
    """
    F19: Send top recommendations + summary to Gemini for coaching narrative.

    Returns: {"coaching_text": str, "highlights": [{"timestamp", "label"}]}

    TODO (Stavan): Implement in Phase 3
    See implement-stavan.md Step 3.4
    """
    pass
