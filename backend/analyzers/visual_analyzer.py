"""
═══════════════════════════════════════════════════════════════
  visual_analyzer.py — Visual Analysis Pipeline
  OWNER: PIYUSH (piyush/visual)
  DO NOT EDIT if you are not Piyush.
═══════════════════════════════════════════════════════════════

  This file handles:
  - F4: Visual Activity Pulse (motion density via OpenCV)
  - F5: Static Frame Detection (low-motion sequences)
  - F6: Scene Change Frequency Mapper (histogram correlation)

  Called by: Stavan's main.py → analyze_visual(video_path)
  Returns: list[VisualFrame] — one per second of video

  See implement-piyush.md for exact build instructions.
"""

import cv2
import numpy as np
from models.schemas import VisualFrame


def analyze_visual(video_path: str, fps_sample: int = 2) -> list[VisualFrame]:
    """
    Analyze a video file and return per-second VisualFrame features.

    ALGORITHM:
    1. Open video with OpenCV
    2. Sample frames at {fps_sample} fps (2 fps = 2 frames per second)
    3. For each second, compare consecutive frames:
       a. Convert to grayscale
       b. Compute absolute pixel difference → motion_density
       c. Detect scene changes via histogram comparison
       d. Compute visual_complexity via Canny edge detection
    4. Return list of VisualFrame, one per second
    """

    cap = cv2.VideoCapture(video_path)
    original_fps = cap.get(cv2.CAP_PROP_FPS)
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    duration = total_frames / original_fps

    # Calculate frame interval for sampling
    frame_interval = int(original_fps / fps_sample)

    frames = []
    prev_gray = None
    prev_hist = None

    for sec in range(int(duration)):
        # Seek to the middle of this second
        frame_num = int((sec + 0.5) * original_fps)
        cap.set(cv2.CAP_PROP_POS_FRAMES, frame_num)
        ret, frame = cap.read()

        if not ret:
            continue

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        # --- Motion Density ---
        if prev_gray is not None:
            diff = cv2.absdiff(gray, prev_gray)
            motion_pixels = np.sum(diff > 25)  # threshold for "meaningful" change
            total_pixels = diff.shape[0] * diff.shape[1]
            motion_density = float(motion_pixels / total_pixels)
        else:
            motion_density = 0.0

        # --- Scene Change Detection ---
        hist = cv2.calcHist([gray], [0], None, [256], [0, 256])
        hist = cv2.normalize(hist, hist).flatten()

        scene_change = False
        if prev_hist is not None:
            correlation = cv2.compareHist(hist, prev_hist, cv2.HISTCMP_CORREL)
            scene_change = correlation < 0.5  # low correlation = scene change

        # --- Visual Complexity (Edge Density) ---
        edges = cv2.Canny(gray, 50, 150)
        edge_density = float(np.sum(edges > 0) / (edges.shape[0] * edges.shape[1]))

        # Color variance (in HSV space)
        hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
        color_var = float(np.std(hsv[:, :, 0]) / 180.0)  # normalize hue std

        visual_complexity = min((edge_density * 0.6 + color_var * 0.4) * 3.0, 1.0)

        # --- Dominant Color ---
        avg_color = frame.mean(axis=0).mean(axis=0).astype(int)  # BGR
        dominant_color = "#{:02x}{:02x}{:02x}".format(avg_color[2], avg_color[1], avg_color[0])

        frames.append(VisualFrame(
            timestamp=float(sec),
            motion_density=min(motion_density * 5.0, 1.0),  # scale up
            scene_change=scene_change,
            visual_complexity=visual_complexity,
            dominant_color=dominant_color,
        ))

        prev_gray = gray
        prev_hist = hist

    cap.release()
    return frames


def detect_static_frames(
    frames: list[VisualFrame],
    threshold: float = 0.05,
    min_duration: int = 10,
) -> list[dict]:
    """
    F5: Find sequences where motion_density stays below threshold
    for min_duration consecutive seconds.
    Returns list of {start: float, end: float, duration: int}
    """
    static_zones = []
    streak_start = None

    for frame in frames:
        if frame.motion_density < threshold:
            if streak_start is None:
                streak_start = frame.timestamp
        else:
            if streak_start is not None:
                duration = frame.timestamp - streak_start
                if duration >= min_duration:
                    static_zones.append({
                        "start": streak_start,
                        "end": frame.timestamp,
                        "duration": int(duration)
                    })
                streak_start = None

    # Handle case where video ends during a static streak
    if streak_start is not None and len(frames) > 0:
        duration = frames[-1].timestamp - streak_start
        if duration >= min_duration:
            static_zones.append({
                "start": streak_start,
                "end": frames[-1].timestamp,
                "duration": int(duration)
            })

    return static_zones
