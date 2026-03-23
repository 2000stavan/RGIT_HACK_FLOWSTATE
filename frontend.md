# Frontend Specification — Project Hook Architect

> Page-wise features, API calls, and response contracts

---

## Pages & Views

The app is a **single-page application** with 3 view states:

| State | Trigger | What's Shown |
|-------|---------|-------------|
| **Upload** | App loads / no analysis | UploadZone centered |
| **Analysis** | After successful upload | Full dashboard with all components |
| **Compare** | User clicks "Compare" | Side-by-side analysis of two videos |

---

## Page 1: Upload View

### Components
- `UploadZone` — drag-and-drop video upload area

### Features
| Feature | Description |
|---------|-------------|
| Drag & drop upload | Dashed border glows accent on drag-over |
| File validation | Accept `.mp4`, `.webm`, `.mov` only |
| Upload progress | Animated progress bar during upload |
| Analyzing state | Pulse spinner with "Analyzing your video..." text |
| Error handling | Toast notification on failure |

### API Call

**On file drop/select:**

```
POST /api/analyze
Content-Type: multipart/form-data

Body: { file: <video file> }
```

**Response (200 OK):**

```json
{
  "video_id": "a1b2c3d4",
  "filename": "my_video.mp4",
  "duration": 62.5,
  "overall_score": 58,
  "highlight_percentage": 42.0,
  "dead_air_percentage": 31.5,
  "audio_frames": [
    {
      "timestamp": 0.0,
      "energy": 0.72,
      "pitch_mean": 185.3,
      "pitch_var": 42.1,
      "speech_pace": 3.1,
      "is_silence": false,
      "transcript": "Hey everyone welcome back",
      "semantic_novelty": 0.95
    }
    // ... one per second for entire duration
  ],
  "visual_frames": [
    {
      "timestamp": 0.0,
      "motion_density": 0.55,
      "scene_change": false,
      "visual_complexity": 0.68,
      "dominant_color": "#3a5f8c"
    }
    // ... one per second
  ],
  "attention_frames": [
    {
      "timestamp": 0.0,
      "excitement_index": 72,
      "audio_pulse": 0.72,
      "visual_pulse": 0.55,
      "segment_type": "highlight",
      "content_smells": [],
      "mismatch": false
    }
    // ... one per second
  ],
  "recommendations": [
    {
      "timestamp": 12.0,
      "end_timestamp": 18.0,
      "type": "fix",
      "severity": "critical",
      "title": "Dead Air Zone",
      "suggestion": "Add a visual cut or B-roll between 0:12-0:18",
      "explanation": "Both audio energy (0.15) and visual motion (0.08) drop below engagement threshold for 6 consecutive seconds."
    },
    {
      "timestamp": 8.0,
      "end_timestamp": 10.0,
      "type": "strength",
      "severity": "info",
      "title": "Strong Transition",
      "suggestion": "This scene change + energy spike is a signature move. Use this pattern more.",
      "explanation": "Excitement index peaks at 89 here — top 10% of the video."
    },
    {
      "timestamp": 5.0,
      "end_timestamp": 5.0,
      "type": "restructure",
      "severity": "info",
      "title": "Build from Best Moment",
      "suggestion": "Your strongest moment is at 0:05. Consider opening your video with this energy level.",
      "explanation": "Peak excitement of 92 found at this timestamp."
    }
  ]
}
```

**Error Response (422):**
```json
{ "detail": "Unsupported file format. Use .mp4, .webm, or .mov" }
```

**After receiving response:** Transition to Analysis View with the full `AnalysisResult`.

---

## Page 2: Analysis View (Main Dashboard)

### Layout

```
┌────────────────────────────────────────────────────────┐
│  Header: "Hook Architect" | Score Badge | View Toggle  │
├───────────────────────────┬────────────────────────────┤
│  VideoPlayer              │  ScoreOverview             │
│  (60% width)              │  (40% width)               │
├───────────────────────────┴────────────────────────────┤
│  View: [Heatmap] [Traffic Light] [Vitals Dashboard]    │
├────────────────────────────────────────────────────────┤
│  TimelineHeatmap / TrafficLightView / VitalsDashboard  │
│  + HeartbeatOverlay (layered on heatmap)               │
├───────────────────────────┬────────────────────────────┤
│  RecommendationCards      │  DrillDownPanel             │
│  (50% width)              │  (50% width)               │
└───────────────────────────┴────────────────────────────┘
```

### Components & Features

---

#### `ScoreOverview`

| Feature | Description |
|---------|-------------|
| Overall score gauge | Circular ring 0-100, animated fill on load |
| Highlight % bar | Green progress bar showing highlight percentage |
| Dead air % bar | Red progress bar showing dead air percentage |
| Duration display | Video length in MM:SS |
| Recommendation count | Badge: "5 suggestions available" |

**Data source:** Uses `analysisResult` from the POST response (no additional API call).

**Fields used:**
- `overall_score` → gauge value and color (red <40, yellow 40-70, green >70)
- `highlight_percentage` → green bar width
- `dead_air_percentage` → red bar width
- `duration` → formatted display
- `recommendations.length` → count badge

---

#### `VideoPlayer`

| Feature | Description |
|---------|-------------|
| Video playback | Plays uploaded video from blob URL |
| Timestamp display | Current time in MM:SS |
| Play/pause toggle | Button with icon |
| Scrubber | Progress bar that syncs with timeline |
| Seek sync | When timeline is clicked, player seeks to that time |
| Time broadcast | Sends `currentTime` to parent every 100ms for timeline sync |

**Data source:** Local blob URL of the uploaded file (no API call).

---

#### `TimelineHeatmap` (Default View)

| Feature | Description |
|---------|-------------|
| Color-coded bar | Each second colored by excitement_index |
| Playback marker | White vertical line at currentTime |
| Hover tooltip | Shows timestamp, score, segment_type |
| Click to seek | Clicks on bar seek the video player |
| Dead air pulse | Red segments have subtle pulse animation |
| Recommendation markers | Small icons at recommendation timestamps |
| Time labels | Markers every 5 seconds below the bar |

**Color mapping:**
| Score Range | Color | Hex |
|-------------|-------|-----|
| 0–30 | Red | `#ef4444` |
| 31–50 | Orange | `#f97316` |
| 51–70 | Yellow | `#eab308` |
| 71–85 | Light Green | `#84cc16` |
| 86–100 | Green | `#22c55e` |

**Data source:** `analysisResult.attention_frames[]` — uses `excitement_index` and `segment_type`.

---

#### `HeartbeatOverlay` (Layered on Heatmap)

| Feature | Description |
|---------|-------------|
| Audio pulse line | Indigo `#6366f1` waveform from `audio_pulse` values |
| Visual pulse line | Cyan `#06b6d4` waveform from `visual_pulse` values |
| Flatline zones | Red background when both pulses < 0.2 |
| Mismatch zones | Orange background when pulses diverge > 0.5 |
| Legend | "Audio Energy" (indigo) · "Visual Activity" (cyan) |

**Data source:** `analysisResult.attention_frames[]` — uses `audio_pulse` and `visual_pulse`.

---

#### `TrafficLightView` (Toggle View)

| Feature | Description |
|---------|-------------|
| Simplified blocks | Green (≥60), Yellow (35-59), Red (<35) segments |
| Click red → tooltip | Shows first recommendation for that zone |
| Summary line | "X% Green · Y% Yellow · Z% Red" |

**Data source:** `analysisResult.attention_frames[]` — uses `excitement_index`.

---

#### `ContentVitalsDashboard` (Toggle View)

| Feature | Description |
|---------|-------------|
| Layer 1: Heartbeat | Audio + Visual pulse area chart |
| Layer 2: Heatmap | Excitement Index color bar |
| Layer 3: DNA | Content DNA comparison (if history) |
| Side stats panel | Real-time values for currentTime |
| Glassmorphic cards | Dark cards with backdrop-blur |

**Data source:** `analysisResult` (all fields). For DNA comparison, makes an additional call:

```
GET /api/results/{video_id}
```

**Response:** Same `AnalysisResult` schema as above.

---

#### `RecommendationCards`

| Feature | Description |
|---------|-------------|
| Card list | Scrollable list of recommendation cards |
| Severity border | Left border: red (critical), yellow (warning), blue (info) |
| Timestamp range | "0:12 – 0:18" at the top of each card |
| Title + suggestion | Bold title, body text suggestion |
| "Why?" expander | Collapsible section showing explanation |
| Click to seek | Clicking card seeks video to that timestamp |
| Strength cards | Green border + ⭐ icon for type="strength" |
| Hover animation | Scale-up on hover with Framer Motion |

**Data source:** `analysisResult.recommendations[]`

**Fields used per card:**
- `timestamp` + `end_timestamp` → formatted range
- `severity` → border color
- `type` → card style ("fix" = red/yellow, "strength" = green, "restructure" = blue)
- `title` → bold heading
- `suggestion` → body text
- `explanation` → collapsible section

---

#### `DrillDownPanel`

| Feature | Description |
|---------|-------------|
| Trigger | Click on any timestamp in timeline or recommendation card |
| Slide-in | Panel slides from right with Framer Motion |
| Audio section | Energy bar, Pitch, Speech pace, Transcript |
| Visual section | Motion bar, Scene change badge, Complexity bar, Color swatch |
| Fused section | Excitement gauge, Segment badge, Content smells list |
| Bar visualization | Each metric as a labeled horizontal progress bar |

**Data source:** For the selected second `t`:
- `analysisResult.audio_frames[t]` → all audio metrics
- `analysisResult.visual_frames[t]` → all visual metrics
- `analysisResult.attention_frames[t]` → fused metrics

No additional API call — data already loaded from initial analysis.

---

## Page 3: Compare View (Brownie Points)

### Components
- Two `VideoPlayer` instances side-by-side
- Two `TimelineHeatmap` instances
- Comparison summary card

### Features
| Feature | Description |
|---------|-------------|
| Dual upload | Upload two videos to compare |
| Side-by-side heatmaps | Both timelines shown in parallel |
| Score diff | Shows "+12" or "-8" difference |
| Improvement areas | List of what differs between the two |

### API Call

```
POST /api/compare
Content-Type: multipart/form-data

Body: { file_a: <video 1>, file_b: <video 2> }
```

**Response (200 OK):**

```json
{
  "video_a": { /* full AnalysisResult for video A */ },
  "video_b": { /* full AnalysisResult for video B */ },
  "score_diff": 12,
  "improvement_areas": [
    "Video A has 20% more scene changes in the first 10 seconds",
    "Video B has stronger vocal energy throughout",
    "Video A has a 8-second dead zone absent in Video B"
  ]
}
```

---

## Page 4: AI Video Coach (F19)

### Component
- `CoachPanel` — conversational coaching panel (slide-out drawer)

### Features
| Feature | Description |
|---------|-------------|
| Coach toggle | Button in header: "🎙️ Ask Coach" opens the drawer |
| Coaching narrative | Gemini-generated friendly coaching text |
| Timestamp links | Clickable timestamps within the coaching text |
| Regenerate button | "Give me different advice" re-calls the API |
| Loading state | Typing animation ("Coach is thinking...") |

### API Call

```
POST /api/coach/{video_id}
Content-Type: application/json

Body: {} (no extra input needed — backend uses stored analysis)
```

**Response (200 OK):**

```json
{
  "coaching_text": "Great video! You've got strong energy in the opening 5 seconds — that's your signature move. However, between 0:12 and 0:18, both your vocal energy and visual activity drop significantly. Try adding a B-roll cut or asking a rhetorical question at 0:12 to bridge this gap. Your best moment is at 0:05 — consider restructuring to open with that level of intensity.",
  "highlights": [
    {"timestamp": 5.0, "label": "Your best moment"},
    {"timestamp": 12.0, "label": "Energy drop starts"}
  ]
}
```

---

## Page 5: Historical Benchmarking Dashboard (F20)

### Component
- `BenchmarkPanel` — shows relative scoring against previous videos

### Features
| Feature | Description |
|---------|-------------|
| Relative score badge | "+12 above average" or "-8 below average" |
| Percentile rank | "This video is in your top 25%" |
| Insight cards | List of comparison insights |
| History list | Previous videos with scores (click to compare) |
| Trend line | Recharts line chart showing score over time |

### API Call

```
GET /api/benchmark/{video_id}
```

**Response (200 OK):**

```json
{
  "relative_score": "+12",
  "percentile": 75,
  "insights": [
    "This video scores 12 points ABOVE your average — great job!",
    "Highlight percentage is 8% lower than your norm.",
    "Your pacing rhythm (7.2s between cuts) is faster than your usual 9.1s"
  ],
  "history": [
    {"video_id": "abc", "filename": "vid1.mp4", "overall_score": 58, "date": "2026-03-20"},
    {"video_id": "def", "filename": "vid2.mp4", "overall_score": 45, "date": "2026-03-18"}
  ]
}
```

---

## Page 6: Momentum Tracker (F22)

### Component
- `MomentumChart` — tab within the Analysis view timeline section

### Features
| Feature | Description |
|---------|-------------|
| Dual line chart | "Actual pace" (solid) vs "Expected pace" (dashed) |
| Status shading | Green when ahead, red when behind, neutral when on pace |
| Current indicator | Vertical line at currentTime |
| Hover tooltip | Shows actual vs expected values + status |
| Sync with player | Chart scrolls with video playback |

### API Call

```
GET /api/momentum/{video_id}
```

**Response (200 OK):**

```json
{
  "momentum": [
    {"timestamp": 0.0, "actual_pace": 72.0, "expected_pace": 50.0, "status": "ahead"},
    {"timestamp": 1.0, "actual_pace": 68.5, "expected_pace": 50.0, "status": "ahead"},
    {"timestamp": 12.0, "actual_pace": 48.2, "expected_pace": 50.0, "status": "behind"}
  ]
}
```

---

## Page 7: Predictive Retention Curve (F23)

### Component
- `RetentionCurve` — tab within the Analysis view, below the timeline

### Features
| Feature | Description |
|---------|-------------|
| Retention line chart | Starts at 100%, drops based on engagement |
| Danger zones | Red shaded areas where retention drops steeply |
| Comparison overlay | Dashed line showing "average creator" retention |
| Final retention badge | "Predicted: 34% viewers at end" |
| Hover tooltip | Shows predicted retention % and engagement at each second |

### API Call

```
GET /api/retention/{video_id}
```

**Response (200 OK):**

```json
{
  "retention_curve": [
    {"timestamp": 0.0, "predicted_retention": 100.0, "engagement": 72},
    {"timestamp": 1.0, "predicted_retention": 99.9, "engagement": 68},
    {"timestamp": 12.0, "predicted_retention": 85.2, "engagement": 28},
    {"timestamp": 18.0, "predicted_retention": 73.1, "engagement": 35}
  ],
  "final_retention": 34.2
}
```

---

## Page 8: A/B Hook Testing (F24)

### Component
- `ABTestPanel` — separate view accessible from header nav

### Features
| Feature | Description |
|---------|-------------|
| Multi-upload | Upload 2-3 intro clips (first 10 seconds each) |
| Side-by-side heatmaps | Heatmaps for each clip shown in parallel |
| Score comparison | Bar chart comparing excitement scores |
| Winner badge | Green "Recommended" badge on the best-scoring hook |
| Detail expand | Click any clip to see its full analysis |

### API Call

```
POST /api/ab-test
Content-Type: multipart/form-data

Body: { clips: [<video_a>, <video_b>, <video_c>] }
```

**Response (200 OK):**

```json
{
  "results": [
    {
      "clip_index": 0,
      "filename": "intro_v1.mp4",
      "avg_excitement": 74,
      "first_3sec_score": 82,
      "energy_variance": 0.35,
      "recommendation": "Strong opener — high energy variance keeps attention"
    },
    {
      "clip_index": 1,
      "filename": "intro_v2.mp4",
      "avg_excitement": 55,
      "first_3sec_score": 48,
      "energy_variance": 0.12,
      "recommendation": "Weak hook — flat energy in first 3 seconds"
    }
  ],
  "winner": 0,
  "winner_reason": "Intro V1 has 40% more energy variance and scores 34 points higher in the first 3 seconds"
}
```

---

## Page 9: "Learn Why This Went Viral" (F25)

### Component
- `ViralAnalyzer` — separate view accessible from header nav

### Features
| Feature | Description |
|---------|-------------|
| URL input | Text field to paste a public video URL |
| Download + analyze | System downloads the video and runs full analysis |
| Technique breakdown | Shows which attention techniques the video uses |
| Pattern catalog | Lists all "content smells" (positive ones) with timestamps |
| "Apply to my video" | Button linking back to recommendations with viral patterns |

### API Call

```
POST /api/analyze-url
Content-Type: application/json

Body: { "url": "https://youtube.com/watch?v=xyz" }
```

**Response (200 OK):**

```json
{
  "analysis": { /* full AnalysisResult */ },
  "viral_techniques": [
    {"technique": "Pattern Interrupt", "frequency": "every 4.2 seconds", "timestamps": [0.0, 4.2, 8.4, 12.6]},
    {"technique": "Energy Spike", "frequency": "3 per 30 seconds", "timestamps": [3.0, 14.0, 22.0]},
    {"technique": "Scene Change Burst", "frequency": "rapid cuts at hooks", "timestamps": [0.0, 0.5, 1.0, 1.5]}
  ],
  "key_insight": "This video never drops below 60 on the excitement index and uses scene changes every 4 seconds on average."
}
```

**Error Response (400):**
```json
{ "detail": "Could not download video from URL. Please check the link." }
```

---

## Page 10: Auto-Edit Suggestions (F26)

### Component
- `AutoEditPanel` — tab within the Recommendations section of Analysis view

### Features
| Feature | Description |
|---------|-------------|
| Edit timeline | Visual timeline showing proposed cuts, zooms, B-roll points |
| Cut markers | Red scissors icons at suggested cut points |
| Zoom markers | Blue magnifier icons at suggested zoom points |
| B-roll zones | Orange bars showing where to insert B-roll |
| Export button | Download as `.edl` (Edit Decision List) for Premiere/DaVinci |
| Before/After preview | Toggle between original timeline and edited version |

### API Call

```
GET /api/auto-edit/{video_id}
```

**Response (200 OK):**

```json
{
  "edit_suggestions": [
    {"timestamp": 12.0, "type": "cut", "description": "Cut away from static talking head"},
    {"timestamp": 12.5, "type": "broll", "end_timestamp": 16.0, "description": "Insert B-roll footage here to cover dead zone"},
    {"timestamp": 22.0, "type": "zoom", "description": "Add slow zoom-in to emphasize key point"},
    {"timestamp": 30.0, "type": "cut", "description": "Scene change needed — energy is dropping"}
  ],
  "estimated_improvement": "+15 points on excitement index",
  "edl_download_url": "/api/auto-edit/abc123/export.edl"
}
```

---

## API Call Summary (All Calls)

| Page | Trigger | Method | Endpoint | Request | Response |
|------|---------|--------|----------|---------|----------|
| Upload | File drop | `POST` | `/api/analyze` | `multipart: file` | `AnalysisResult` |
| Analysis | Page load | `GET` | `/api/results/{id}` | — | `AnalysisResult` |
| Analysis | Recs tab | `GET` | `/api/results/{id}/recommendations` | — | `Recommendation[]` |
| Compare | Two files | `POST` | `/api/compare` | `multipart: file_a, file_b` | `ComparisonResult` |
| Coach | "Ask Coach" click | `POST` | `/api/coach/{id}` | `{}` | `CoachResponse` |
| Benchmark | Auto-load | `GET` | `/api/benchmark/{id}` | — | `BenchmarkResult` |
| Momentum | Tab click | `GET` | `/api/momentum/{id}` | — | `MomentumData` |
| Retention | Tab click | `GET` | `/api/retention/{id}` | — | `RetentionCurve` |
| A/B Test | Multi-upload | `POST` | `/api/ab-test` | `multipart: clips[]` | `ABTestResult` |
| Viral | URL submit | `POST` | `/api/analyze-url` | `{url: string}` | `ViralAnalysis` |
| Auto-Edit | Tab click | `GET` | `/api/auto-edit/{id}` | — | `EditSuggestions` |
| Auto-Edit | Export click | `GET` | `/api/auto-edit/{id}/export.edl` | — | `.edl` file |

> **Note:** Core analysis (Upload → Analysis view) requires only `POST /api/analyze`. All other endpoints are for Phase 3 Nice-to-Have features and are loaded on-demand when the user navigates to those tabs/views.
