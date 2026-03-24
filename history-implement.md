# History Feature — Implementation Plan

## Goal

Allow FlowState to remember a user's past video uploads and their analysis results. When a new video is uploaded, the system cross-references the current analysis with historical data to **highlight repeated mistakes** (e.g., consistently weak hooks, recurring dead air zones, same pacing issues across uploads).

---

## Architecture Overview

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────────┐
│  Frontend    │────▶│  Backend API │────▶│  History Store       │
│  HistoryTab  │◀────│  /api/history│◀────│  (JSON file / SQLite)│
└─────────────┘     └──────────────┘     └─────────────────────┘
                           │
                           ▼
                    ┌──────────────────┐
                    │  Repeated Mistake │
                    │  Detector (Llama) │
                    └──────────────────┘
```

---

## Storage

Since this project has no database, use a **local JSON file** (`backend/data/history.json`) to persist upload history. Structure:

```json
{
  "uploads": [
    {
      "video_id": "abc123",
      "video_title": "My Gaming Video",
      "category": "Gaming",
      "uploaded_at": "2026-03-24T05:40:00Z",
      "duration": 45,
      "overall_score": 52,
      "highlight_percentage": 35,
      "dead_air_percentage": 40,
      "hook_score": 0.3,
      "pacing_score": 0.5,
      "consistency_score": 0.6,
      "penalties": ["Weak opening hook", "Slow pacing"],
      "coaching_pairs": [
        { "timestamp": "0-3s", "problem": "Static opening", "severity": "critical" }
      ],
      "top_issues": ["weak_hook", "dead_air", "low_pacing"]
    }
  ]
}
```

> **Alternative**: Use SQLite via `sqlite3` (stdlib) if JSON scaling becomes a concern. No extra dependency needed.

---

## Backend Changes

### 1. History Service — `backend/services/history_service.py` [NEW]

| Function | Purpose |
|---|---|
| `save_to_history(video_id, analysis_result)` | Extract key metrics from analysis, append to `history.json` |
| `get_history()` | Return all past uploads (sorted by date, newest first) |
| `get_history_summary()` | Return aggregate stats: avg score, total uploads, most common issues |
| `detect_repeated_mistakes(current_result)` | Compare current analysis against history, return list of repeated patterns |

#### Repeated Mistake Detection Logic

Compare the **current upload's issues** against all past uploads:

```python
TRACKABLE_ISSUES = [
    "weak_hook",       # hook_score < 0.4
    "dead_air",        # dead_air_percentage > 30%
    "low_pacing",      # pacing_score < 0.3
    "low_energy",      # avg excitement < 40
    "monotone",        # monotone zones > 2
    "too_long",        # duration > avg viral duration
    "poor_consistency" # consistency_score < 0.4
]
```

For each issue in the current upload:
1. Count how many past uploads had the **same issue**
2. If an issue appears in **≥50%** of past uploads AND the current upload, flag it as a **repeated mistake**
3. Send the repeated issues + history context to **Llama** to generate a personalized "pattern alert" message

#### Llama Prompt for Pattern Detection

```
You are a video improvement coach. This creator has uploaded {n} videos before.
The following mistakes keep repeating across their uploads:
- {issue}: appeared in {count}/{total} past videos, and again in current video

Give 2-3 sentences of specific advice addressing WHY this pattern persists
and ONE concrete exercise or change to permanently break the habit.
Keep it under 80 words. Be direct and constructive.
```

---

### 2. API Endpoints — `backend/main.py` [MODIFY]

| Endpoint | Method | Purpose |
|---|---|---|
| `GET /api/history` | GET | Return full upload history list |
| `GET /api/history/summary` | GET | Return aggregate stats |
| `GET /api/history/{video_id}/patterns` | GET | Return repeated mistakes for a specific upload |

Also modify the existing **`POST /api/analyze`** endpoint:
- After analysis completes, call `save_to_history(video_id, result)`
- Call `detect_repeated_mistakes(result)` and include `repeated_patterns` in the response

---

## Frontend Changes

### 3. History Panel — `frontend/src/components/HistoryPanel.jsx` [NEW]

A new section/tab in the dashboard showing:

- **Upload Timeline**: List of past uploads with score, date, category
- **Score Trend**: A sparkline or mini chart showing score progression over time
- **Most Common Issues**: Badge list of the user's most recurring problems

### 4. Repeated Mistake Alert — in Results Dashboard [MODIFY]

When the analysis returns `repeated_patterns`, show a prominent alert card:

```
┌──────────────────────────────────────────────┐
│ 🔁 REPEATED PATTERN DETECTED                │
│                                              │
│ "Weak Hook" — found in 4 of your last 5     │
│ uploads. Your openings consistently score    │
│ below 40/100.                                │
│                                              │
│ 💡 Llama says: "Start every video with a     │
│ question or bold claim in the first 1.5s..." │
└──────────────────────────────────────────────┘
```

Color-coded by frequency:
- 🔴 **Chronic** (≥75% of past uploads)
- 🟡 **Recurring** (50-74% of past uploads)
- 🔵 **Emerging** (appeared 2+ times recently)

### 5. API Utility — `frontend/src/utils/api.js` [MODIFY]

Add:
```js
export const getHistory = () => api.get("/api/history").then(r => r.data);
export const getHistorySummary = () => api.get("/api/history/summary").then(r => r.data);
```

---

## Data Flow on Upload

```
1. User uploads video
2. Backend runs full analysis (existing flow)
3. Backend calls save_to_history(video_id, result)  ← NEW
4. Backend calls detect_repeated_mistakes(result)   ← NEW
5. Backend returns analysis + repeated_patterns to frontend
6. Frontend shows results + repeated mistake alerts  ← NEW
```

---

## File Summary

| File | Action | What Changes |
|---|---|---|
| `backend/data/history.json` | NEW | Persistent storage file |
| `backend/services/history_service.py` | NEW | Save, load, detect repeated mistakes |
| `backend/main.py` | MODIFY | Add 3 endpoints, call history on analyze |
| `frontend/src/components/HistoryPanel.jsx` | NEW | Upload history timeline UI |
| `frontend/src/components/RepeatedPatternAlert.jsx` | NEW | Alert card for repeated mistakes |
| `frontend/src/utils/api.js` | MODIFY | Add history API calls |
| `frontend/src/App.jsx` | MODIFY | Wire in HistoryPanel + alerts |

---

## Verification

1. Upload 3+ videos sequentially
2. Intentionally use videos with similar weak hooks
3. After 3rd upload, verify the "Repeated Pattern" alert appears
4. Check `GET /api/history` returns all past uploads
5. Verify Llama generates specific pattern-breaking advice
6. Confirm history persists across server restarts (JSON file check)
