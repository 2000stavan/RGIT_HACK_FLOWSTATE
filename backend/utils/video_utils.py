"""
═══════════════════════════════════════════════════════════════
  video_utils.py — Video Processing Helpers
  OWNER: PIYUSH (piyush/visual)
  DO NOT EDIT if you are not Piyush.
═══════════════════════════════════════════════════════════════

  See implement-piyush.md for details.
"""

import cv2


def get_video_metadata(video_path: str) -> dict:
    """
    Extract video metadata: duration, fps, resolution.

    TODO (Piyush): Implement in Phase 1
    See implement-piyush.md Step 1.2
    """
    cap = cv2.VideoCapture(video_path)
    fps = cap.get(cv2.CAP_PROP_FPS)
    frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    duration = frame_count / fps if fps > 0 else 0
    cap.release()
    return {
        "fps": fps,
        "frame_count": frame_count,
        "width": width,
        "height": height,
        "duration": duration,
    }
