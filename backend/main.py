"""
═══════════════════════════════════════════════════════════════
  main.py — FastAPI Application & Routes
  OWNER: STAVAN (stavan/core)
  DO NOT EDIT if you are not Stavan.
═══════════════════════════════════════════════════════════════

  This file handles:
  - FastAPI app setup with CORS
  - Video upload & FFmpeg audio extraction
  - Orchestrating the analysis pipeline:
    1. Yash's audio_analyzer → list[AudioFrame]
    2. Piyush's visual_analyzer → list[VisualFrame]
    3. Stavan's attention_engine → list[AttentionFrame]
    4. Stavan's recommender → list[Recommendation]
  - All API routes (12 endpoints)

  See implement-stavan.md for exact build instructions.
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uuid
import os
import shutil
import subprocess

from models.schemas import (
    AudioFrame, VisualFrame, AttentionFrame,
    Recommendation, AnalysisResult, ComparisonResult,
)
from analyzers.attention_engine import compute_attention, compute_heartbeat_zones, detect_content_smells
from recommender.recommender import generate_recommendations, find_strengths, suggest_restructure, ai_coach_explain
from analyzers.audio_analyzer import analyze_audio
from analyzers.visual_analyzer import analyze_visual
from db.database import init_db, save_result
from analyzers.benchmarker import compute_benchmark, compute_momentum, predict_retention_curve

# ─── App Setup ───

app = FastAPI(title="Hook Architect API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Amit's Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
RESULTS_STORE = {}  # in-memory for hackathon: dict[str, AnalysisResult]


@app.on_event("startup")
def on_startup():
    """Initialize database on app startup."""
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    init_db()


# ─── Helper: Extract audio from video ───

def extract_audio(video_path: str, output_path: str):
    """ffmpeg -i video.mp4 -ac 1 -ar 16000 -vn audio.wav"""
    subprocess.run([
        "ffmpeg", "-i", video_path,
        "-ac", "1", "-ar", "16000", "-vn",
        output_path, "-y"
    ], check=True, capture_output=True)


# ─── Core Endpoints ───

@app.post("/api/analyze")
async def analyze_video(file: UploadFile = File(...)):
    """
    Main analysis endpoint — the full pipeline.
    1. Save uploaded video
    2. Extract audio via FFmpeg
    3. Run audio + visual analyzers
    4. Fuse via attention engine
    5. Detect content smells
    6. Generate recommendations + strengths + restructure
    7. Build & store AnalysisResult
    """
    # 1. Generate unique video ID and save uploaded file
    video_id = str(uuid.uuid4())
    video_dir = os.path.join(UPLOAD_DIR, video_id)
    os.makedirs(video_dir, exist_ok=True)

    video_path = os.path.join(video_dir, file.filename)
    with open(video_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    # 2. Extract audio to .wav
    audio_path = os.path.join(video_dir, "audio.wav")
    try:
        extract_audio(video_path, audio_path)
    except subprocess.CalledProcessError as e:
        raise HTTPException(status_code=500, detail=f"FFmpeg audio extraction failed: {e}")

    # 3. Call Yash's audio analyzer and Piyush's visual analyzer (LIVE)
    audio_frames = analyze_audio(audio_path)
    visual_frames = analyze_visual(video_path)

    # Get duration from the actual frames
    duration = max(
        audio_frames[-1].timestamp if audio_frames else 0,
        visual_frames[-1].timestamp if visual_frames else 0,
    ) + 1.0

    # 4. Fuse into attention frames (LIVE — Stavan's engine)
    attention_frames = compute_attention(audio_frames, visual_frames)

    # 4b. Post-process: detect content smells (Phase 3)
    attention_frames = detect_content_smells(attention_frames, audio_frames, visual_frames) or attention_frames

    # 5. Generate recommendations (LIVE — Phase 2)
    recommendations = generate_recommendations(attention_frames, audio_frames, visual_frames)

    # 5b. Add strengths + restructure suggestions (Phase 3)
    strengths = find_strengths(attention_frames)
    recommendations.extend(strengths)
    restructure = suggest_restructure(attention_frames)
    if restructure:
        recommendations.append(restructure)

    # 5c. Compute heartbeat zones (LIVE — Phase 2)
    heartbeat_zones = compute_heartbeat_zones(attention_frames)

    # 6. Compute summary stats and build result
    scores = [af.excitement_index for af in attention_frames]
    overall_score = int(round(sum(scores) / len(scores))) if scores else 0
    highlight_count = sum(1 for af in attention_frames if af.segment_type == "highlight")
    total = len(attention_frames) or 1

    result = AnalysisResult(
        video_id=video_id,
        filename=file.filename,
        duration=duration,
        audio_frames=audio_frames,
        visual_frames=visual_frames,
        attention_frames=attention_frames,
        recommendations=recommendations,
        overall_score=overall_score,
        highlight_percentage=round(float(highlight_count / total) * 100, 1),
        dead_air_percentage=round(float((total - highlight_count) / total) * 100, 1),
    )

    RESULTS_STORE[video_id] = result

    # 7. Persist to SQLite for benchmarking
    try:
        save_result(video_id, {
            "filename": file.filename, "duration": duration,
            "overall_score": overall_score,
            "highlight_percentage": result.highlight_percentage,
            "dead_air_percentage": result.dead_air_percentage,
            "audio_frames": audio_frames, "visual_frames": visual_frames,
            "attention_frames": attention_frames, "recommendations": recommendations,
        })
    except Exception:
        pass  # Don't fail the request if DB save fails

    return result


def _get_video_duration(video_path: str) -> float:
    """Use ffprobe to get video duration in seconds."""
    try:
        result = subprocess.run(
            [
                "ffprobe", "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                video_path,
            ],
            capture_output=True,
            text=True,
            check=True,
        )
        return float(result.stdout.strip())
    except Exception:
        return 0.0


@app.get("/api/results/{video_id}")
async def get_results(video_id: str):
    """Return stored AnalysisResult by video_id."""
    if video_id not in RESULTS_STORE:
        raise HTTPException(status_code=404, detail="Video not found")
    return RESULTS_STORE[video_id]


@app.post("/api/compare")
async def compare_videos(file_a: UploadFile = File(...), file_b: UploadFile = File(...)):
    """Analyze both videos and return ComparisonResult."""
    # TODO (Stavan): Analyze both, compute diff
    pass


@app.get("/api/results/{video_id}/recommendations")
async def get_recommendations(video_id: str):
    """Return only the recommendations list for a video."""
    if video_id not in RESULTS_STORE:
        raise HTTPException(status_code=404, detail="Video not found")
    return RESULTS_STORE[video_id].recommendations


# ─── Phase 3 Endpoints ───

@app.post("/api/coach/{video_id}")
async def coach(video_id: str):
    """F19: AI Video Coach — send analysis to Gemini for coaching narrative."""
    if video_id not in RESULTS_STORE:
        raise HTTPException(status_code=404, detail="Video not found")

    result = RESULTS_STORE[video_id]
    summary = {
        "overall_score": result.overall_score,
        "highlight_percentage": result.highlight_percentage,
        "dead_air_percentage": result.dead_air_percentage,
        "duration": result.duration,
    }
    return ai_coach_explain(result.recommendations, summary)


@app.get("/api/benchmark/{video_id}")
async def benchmark(video_id: str):
    """F20: Historical benchmarking — compare against past videos."""
    if video_id not in RESULTS_STORE:
        raise HTTPException(status_code=404, detail="Video not found")
    result = RESULTS_STORE[video_id]
    return compute_benchmark(result.dict())


@app.get("/api/momentum/{video_id}")
async def momentum(video_id: str):
    """F22: Momentum tracker — actual vs expected pace."""
    if video_id not in RESULTS_STORE:
        raise HTTPException(status_code=404, detail="Video not found")
    result = RESULTS_STORE[video_id]
    return compute_momentum(result.attention_frames)


@app.get("/api/retention/{video_id}")
async def retention(video_id: str):
    """F23: Predictive retention curve."""
    if video_id not in RESULTS_STORE:
        raise HTTPException(status_code=404, detail="Video not found")
    result = RESULTS_STORE[video_id]
    return predict_retention_curve(result.attention_frames)


@app.post("/api/ab-test")
async def ab_test(clips: list[UploadFile] = File(...)):
    """F24: A/B test multiple intro clips."""
    # TODO (Stavan): Analyze each clip, compare scores
    pass


@app.post("/api/analyze-url")
async def analyze_url(body: dict):
    """F25: Download + analyze video from public URL."""
    # TODO (Stavan): Download from URL, run pipeline
    pass


@app.get("/api/auto-edit/{video_id}")
async def auto_edit(video_id: str):
    """F26: Auto-edit suggestions — cuts, zooms, B-roll zones."""
    # TODO (Stavan): Convert recommendations to edit timeline
    pass


@app.get("/api/auto-edit/{video_id}/export.edl")
async def export_edl(video_id: str):
    """F26: Export edit decision list as .edl file."""
    # TODO (Stavan): Generate EDL format
    pass
