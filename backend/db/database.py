"""
═══════════════════════════════════════════════════════════════
  database.py — SQLite Database Operations
  OWNER: PIYUSH (piyush/visual)
  DO NOT EDIT if you are not Piyush.
═══════════════════════════════════════════════════════════════

  Handles storage and retrieval of analysis results for benchmarking.
  See implement-piyush.md for exact build instructions.
"""

import sqlite3
import json
import os

DB_PATH = "hook_architect.db"


def init_db():
    """Create tables for storing analysis results and historical data."""
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("""
        CREATE TABLE IF NOT EXISTS analysis_results (
            video_id TEXT PRIMARY KEY,
            filename TEXT,
            duration REAL,
            overall_score INTEGER,
            highlight_pct REAL,
            dead_air_pct REAL,
            audio_data TEXT,      -- JSON serialized
            visual_data TEXT,     -- JSON serialized
            attention_data TEXT,  -- JSON serialized
            recommendations TEXT, -- JSON serialized
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    c.execute("""
        CREATE TABLE IF NOT EXISTS content_dna (
            video_id TEXT PRIMARY KEY,
            dna_profile TEXT,     -- JSON serialized DNA fingerprint
            FOREIGN KEY (video_id) REFERENCES analysis_results(video_id)
        )
    """)
    conn.commit()
    conn.close()


def save_result(video_id: str, result_dict: dict):
    """Save an AnalysisResult to the database."""
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("""
        INSERT OR REPLACE INTO analysis_results 
        (video_id, filename, duration, overall_score, highlight_pct, dead_air_pct,
         audio_data, visual_data, attention_data, recommendations)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        video_id, result_dict["filename"], result_dict["duration"],
        result_dict["overall_score"], result_dict["highlight_percentage"],
        result_dict["dead_air_percentage"],
        json.dumps([f.dict() for f in result_dict["audio_frames"]]),
        json.dumps([f.dict() for f in result_dict["visual_frames"]]),
        json.dumps([f.dict() for f in result_dict["attention_frames"]]),
        json.dumps([r.dict() for r in result_dict["recommendations"]]),
    ))
    conn.commit()
    conn.close()


def get_all_results() -> list[dict]:
    """Get all stored analysis results for benchmarking."""
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT video_id, filename, overall_score, highlight_pct, duration FROM analysis_results ORDER BY created_at DESC")
    rows = c.fetchall()
    conn.close()
    return [{"video_id": r[0], "filename": r[1], "overall_score": r[2], "highlight_pct": r[3], "duration": r[4]} for r in rows]
