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


def generate_recommendations(
    attention_frames: list[AttentionFrame],
    audio_frames: list[AudioFrame],
    visual_frames: list[VisualFrame],
    history: dict = None,
) -> list[Recommendation]:
    """
    F16: Generate timestamped fix suggestions for dead air zones.

    ALGORITHM:
    1. Find consecutive dead_air segments
    2. For each: diagnose PRIMARY cause (audio? visual? both?)
    3. Generate recommendation with type="fix"
    4. Severity: <5 sec → "warning", ≥5 sec → "critical"

    TODO (Stavan): Implement in Phase 2
    See implement-stavan.md Step 2.2
    """
    pass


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
