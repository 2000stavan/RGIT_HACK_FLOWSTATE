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
    Main analysis endpoint.
    TODO (Stavan): Implement the full pipeline:
    1. Save uploaded video to UPLOAD_DIR/{video_id}/
    2. FFmpeg: extract audio to .wav
    3. Call audio_analyzer.analyze_audio(wav_path) → list[AudioFrame]
    4. Call visual_analyzer.analyze_visual(video_path) → list[VisualFrame]
    5. Call attention_engine.compute_attention(audio, visual) → list[AttentionFrame]
    6. Call recommender.generate_recommendations(attention) → list[Recommendation]
    7. Build AnalysisResult, store in RESULTS_STORE, return it
    """
    pass


@app.get("/api/results/{video_id}")
async def get_results(video_id: str):
    """Return stored AnalysisResult by video_id."""
    # TODO (Stavan): Lookup from RESULTS_STORE
    pass


@app.post("/api/compare")
async def compare_videos(file_a: UploadFile = File(...), file_b: UploadFile = File(...)):
    """Analyze both videos and return ComparisonResult."""
    # TODO (Stavan): Analyze both, compute diff
    pass


@app.get("/api/results/{video_id}/recommendations")
async def get_recommendations(video_id: str):
    """Return only the recommendations list for a video."""
    # TODO (Stavan): Extract from stored result
    pass


# ─── Phase 3 Endpoints (Nice-to-Have) ───

@app.post("/api/coach/{video_id}")
async def coach(video_id: str):
    """F19: AI Video Coach — send analysis to Gemini for coaching narrative."""
    # TODO (Stavan): Call recommender.ai_coach_explain()
    pass


@app.get("/api/benchmark/{video_id}")
async def benchmark(video_id: str):
    """F20: Historical benchmarking — compare against past videos."""
    # TODO (Stavan): Call benchmarker.compute_benchmark()
    pass


@app.get("/api/momentum/{video_id}")
async def momentum(video_id: str):
    """F22: Momentum tracker — actual vs expected pace."""
    # TODO (Stavan): Call benchmarker.compute_momentum()
    pass


@app.get("/api/retention/{video_id}")
async def retention(video_id: str):
    """F23: Predictive retention curve."""
    # TODO (Stavan): Call benchmarker.predict_retention_curve()
    pass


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
