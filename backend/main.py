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

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uuid
import os
import shutil
import subprocess
import logging
from dotenv import load_dotenv

load_dotenv()  # Load API keys from .env file

from models.schemas import (
    AudioFrame, VisualFrame, AttentionFrame,
    Recommendation, AnalysisResult, ComparisonResult,
)
from analyzers.attention_engine import compute_attention, compute_heartbeat_zones, detect_content_smells
from recommender.recommender import generate_recommendations, find_strengths, suggest_restructure, ai_coach_explain
from analyzers.audio_analyzer import analyze_audio, summarize_audio_insights, get_whisper_model, get_semantic_model
from analyzers.visual_analyzer import analyze_visual, detect_static_frames
from db.database import init_db, save_result
from analyzers.benchmarker import compute_benchmark, compute_momentum, predict_retention_curve, compute_content_dna
from services.youtube_service import search_viral_videos
from services.viral_scorer import compute_viral_score, compute_projected_score, generate_viral_insights
from services.history_service import save_to_history, get_history, get_history_summary, detect_repeated_mistakes

# ─── Logging Setup ───

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("hook_architect")

# ─── Constants ───

ALLOWED_EXTENSIONS = {".mp4", ".mov", ".avi", ".mkv", ".webm", ".flv", ".wmv"}
MAX_FILE_SIZE_MB = 500  # 500 MB limit for hackathon

# ─── App Setup ───

app = FastAPI(
    title="Hook Architect API",
    version="1.0.0",
    description="Multi-modal attention intelligence system for video content retention.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
RESULTS_STORE = {}  # in-memory for hackathon: dict[str, AnalysisResult]


# ─── Global Exception Handler ───

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Catch-all error handler so the frontend always gets a clean JSON error."""
    logger.error(f"Unhandled error on {request.method} {request.url}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {type(exc).__name__}: {str(exc)}"},
    )


# ─── Startup ───

@app.on_event("startup")
def on_startup():
    """Initialize database and uploads directory on app startup."""
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    init_db()
    logger.info("Pre-loading ML Models into RAM to prevent first-request lag...")
    get_whisper_model()
    get_semantic_model()
    logger.info("Hook Architect API started. DB initialized. Ready to analyze videos.")


# ─── Health Check ───

@app.get("/api/health")
async def health_check():
    """Health check endpoint for monitoring."""
    return {
        "status": "healthy",
        "version": "1.0.0",
        "videos_analyzed": len(RESULTS_STORE),
    }


# ─── Helper: Extract audio from video ───

def extract_audio(video_path: str, output_path: str):
    """ffmpeg -i video.mp4 -ac 1 -ar 16000 -vn audio.wav"""
    subprocess.run([
        "ffmpeg", "-i", video_path,
        "-ac", "1", "-ar", "16000", "-vn",
        output_path, "-y"
    ], check=True, capture_output=True)


def validate_video_file(filename: str) -> None:
    """Validate that the uploaded file has an allowed video extension."""
    if not filename:
        raise HTTPException(status_code=400, detail="No filename provided.")
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}",
        )


# ─── Core Endpoints ───

@app.post("/api/analyze")
async def analyze_video(
    file: UploadFile = File(...),
    category: str = Form("gaming"),
    title: str = Form(""),
):
    """
    Main analysis endpoint — the full pipeline.
    1. Validate & save uploaded video
    2. Extract audio via FFmpeg
    3. Run audio + visual analyzers
    4. Fuse via attention engine (category-weighted)
    5. Detect content smells (category thresholds)
    6. Generate recommendations + strengths + restructure
    7. Build & store AnalysisResult
    8. Persist to SQLite
    """
    # 0. Validate file type and category
    validate_video_file(file.filename)
    valid_categories = {"gaming", "sports", "education", "travel"}
    if category not in valid_categories:
        category = "gaming"

    # 1. Generate unique video ID and save uploaded file
    video_id = str(uuid.uuid4())
    video_dir = os.path.join(UPLOAD_DIR, video_id)
    os.makedirs(video_dir, exist_ok=True)

    video_path = os.path.join(video_dir, file.filename)
    try:
        with open(video_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save uploaded file: {e}")

    # Check file size
    file_size_mb = os.path.getsize(video_path) / (1024 * 1024)
    if file_size_mb > MAX_FILE_SIZE_MB:
        shutil.rmtree(video_dir, ignore_errors=True)
        raise HTTPException(
            status_code=413,
            detail=f"File too large ({file_size_mb:.0f} MB). Maximum allowed: {MAX_FILE_SIZE_MB} MB.",
        )

    logger.info(f"[{video_id}] Analyzing '{file.filename}' ({file_size_mb:.1f} MB) | Category: {category} | Title: {title}")

    # 2. Extract audio to .wav
    audio_path = os.path.join(video_dir, "audio.wav")
    try:
        extract_audio(video_path, audio_path)
    except subprocess.CalledProcessError as e:
        raise HTTPException(status_code=500, detail=f"FFmpeg audio extraction failed: {e}")

    # 3. Call Yash's audio analyzer and Piyush's visual analyzer (LIVE)
    try:
        audio_frames = analyze_audio(audio_path)
    except Exception as e:
        logger.error(f"[{video_id}] Audio analysis failed: {e}")
        audio_frames = []

    try:
        visual_frames = analyze_visual(video_path)
    except Exception as e:
        logger.error(f"[{video_id}] Visual analysis failed: {e}")
        visual_frames = []

    # Edge case: both analyzers returned nothing
    if not audio_frames and not visual_frames:
        raise HTTPException(
            status_code=422,
            detail="Could not extract any audio or visual data from this video. It may be corrupt or too short.",
        )

    # Get duration from the actual frames
    duration = max(
        audio_frames[-1].timestamp if audio_frames else 0,
        visual_frames[-1].timestamp if visual_frames else 0,
    ) + 1.0

    # 4. Fuse into attention frames with CATEGORY-SPECIFIC weights
    attention_frames = compute_attention(audio_frames, visual_frames, category=category)

    # 4b. Post-process: detect content smells with category thresholds
    attention_frames = detect_content_smells(attention_frames, audio_frames, visual_frames, category=category) or attention_frames

    # 5. Generate recommendations (category-aware)
    recommendations = generate_recommendations(attention_frames, audio_frames, visual_frames, category=category)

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
        category=category,
        video_title=title or file.filename,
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
    except Exception as e:
        logger.warning(f"[{video_id}] DB save failed (non-fatal): {e}")

    # 8. Save to upload history & detect repeated mistakes
    try:
        save_to_history(video_id, result)
        repeated_patterns = detect_repeated_mistakes(result)
        logger.info(f"[{video_id}] Repeated patterns: {len(repeated_patterns)}")
    except Exception as e:
        logger.warning(f"[{video_id}] History save failed (non-fatal): {e}")
        repeated_patterns = []

    logger.info(f"[{video_id}] Analysis complete. Score: {overall_score}/100, {len(recommendations)} recommendations.")

    # Return result with repeated patterns attached
    result_dict = result.dict() if hasattr(result, 'dict') else result.model_dump()
    result_dict["repeated_patterns"] = repeated_patterns
    return result_dict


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
    raise HTTPException(status_code=501, detail="Compare endpoint coming in Phase 4+. Use /api/analyze for each video separately.")


@app.get("/api/results/{video_id}/recommendations")
async def get_recommendations(video_id: str):
    """Return only the recommendations list for a video."""
    if video_id not in RESULTS_STORE:
        raise HTTPException(status_code=404, detail="Video not found")
    return RESULTS_STORE[video_id].recommendations


# ─── Phase 3 Endpoints ───

@app.post("/api/coach/{video_id}")
async def coach(video_id: str):
    """F19: AI Video Coach — deep disengagement analysis via Llama."""
    if video_id not in RESULTS_STORE:
        raise HTTPException(status_code=404, detail="Video not found")

    result = RESULTS_STORE[video_id]
    # Build enriched summary using Yash's audio insights
    audio_insights = summarize_audio_insights(result.audio_frames)
    summary = {
        "overall_score": result.overall_score,
        "highlight_percentage": result.highlight_percentage,
        "dead_air_percentage": result.dead_air_percentage,
        "duration": result.duration,
        "video_title": result.video_title,
        "category": result.category,
        "avg_energy": audio_insights.get("avg_energy", 0),
        "avg_speech_pace": audio_insights.get("avg_speech_pace", 0),
        "total_silence_pct": audio_insights.get("total_silence_pct", 0),
        "low_energy_zones": len(audio_insights.get("low_energy_zones", [])),
        "monotone_zones": len(audio_insights.get("monotone_zones", [])),
        "repetitive_zones": len(audio_insights.get("repetitive_zones", [])),
    }
    return ai_coach_explain(
        result.recommendations, summary,
        category=result.category,
        attention_frames=result.attention_frames,
    )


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
    momentum_data = compute_momentum(result.attention_frames)
    return {"momentum": momentum_data}


@app.get("/api/retention/{video_id}")
async def retention(video_id: str):
    """F23: Predictive retention curve."""
    if video_id not in RESULTS_STORE:
        raise HTTPException(status_code=404, detail="Video not found")
    result = RESULTS_STORE[video_id]
    curve = predict_retention_curve(result.attention_frames)
    final_retention = curve[-1]["predicted_retention"] if curve else 0.0
    return {"retention_curve": curve, "final_retention": final_retention}


@app.post("/api/ab-test")
async def ab_test(clips: list[UploadFile] = File(...)):
    """F24: A/B test multiple intro clips."""
    raise HTTPException(status_code=501, detail="A/B Test endpoint coming soon.")


@app.post("/api/analyze-url")
async def analyze_url(body: dict):
    """F25: Download + analyze video from public URL."""
    raise HTTPException(status_code=501, detail="URL analysis endpoint coming soon.")


@app.get("/api/auto-edit/{video_id}")
async def auto_edit(video_id: str):
    """F26: Auto-edit suggestions — cuts, zooms, B-roll zones."""
    raise HTTPException(status_code=501, detail="Auto-edit endpoint coming soon.")


@app.get("/api/auto-edit/{video_id}/export.edl")
async def export_edl(video_id: str):
    """F26: Export edit decision list as .edl file."""
    raise HTTPException(status_code=501, detail="EDL export coming soon.")


# ─── Viral Comparison Endpoints ───

@app.get("/api/viral-compare/{video_id}")
async def viral_compare(video_id: str):
    """
    YouTube viral comparison + before/after viral score.
    Uses content keywords from transcript + title for search.
    Returns: viral_videos[], insights[], before_score{}, after_score{}
    """
    if video_id not in RESULTS_STORE:
        raise HTTPException(status_code=404, detail="Video not found")

    result = RESULTS_STORE[video_id]
    result_dict = result.dict() if hasattr(result, 'dict') else result.model_dump()

    # Search YouTube using STRICTLY title and category via LLM optimized query
    viral_videos = search_viral_videos(
        category=result.category,
        title=result.video_title,
        duration=result.duration,
    )

    # Generate comparison insights
    insights = generate_viral_insights(result_dict, viral_videos, result.category)

    # Compute before/after viral scores
    before_score = compute_viral_score(result_dict, result.category)
    after_score = compute_projected_score(result_dict, result.recommendations, result.category)

    return {
        "viral_videos": viral_videos,
        "insights": insights,
        "before_score": before_score,
        "after_score": after_score,
        "category": result.category,
        "video_title": result.video_title,
    }


# ─── History Endpoints ───

@app.get("/api/history")
async def history_list():
    """Return all past uploads, newest first."""
    return get_history()


@app.get("/api/history/summary")
async def history_summary():
    """Return aggregate stats across all uploads."""
    return get_history_summary()


@app.get("/api/history/{video_id}/patterns")
async def history_patterns(video_id: str):
    """Return repeated mistakes for a specific upload."""
    if video_id not in RESULTS_STORE:
        raise HTTPException(status_code=404, detail="Video not found")
    result = RESULTS_STORE[video_id]
    return detect_repeated_mistakes(result)
