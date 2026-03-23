# Amit's Implementation Plan — Project Hook Architect

> **Role:** Frontend — Full Interactive UI
> **Branch:** `amit/frontend`

---

## Context for AI Assistant

You are helping Amit build the **entire frontend** for Project Hook Architect — a multi-modal attention intelligence system for video content retention. The frontend is a React + Tailwind CSS single-page application that lets users upload videos, view analysis results on an interactive timeline, and read recommendations.

**How your code fits in the system:**
1. User uploads a video through your UI
2. Your `api.js` sends it to `POST /api/analyze` (Stavan's FastAPI backend at `http://localhost:8000`)
3. The backend returns an `AnalysisResult` JSON object
4. Your components render the timeline heatmap, heartbeat overlay, recommendations, and drill-down panels

**You do NOT need to handle:** any backend logic, video processing, audio analysis, or scoring. You only consume the API.

**API Data Contract — the backend returns this JSON:**

```json
{
  "video_id": "abc123",
  "filename": "video.mp4",
  "duration": 60.0,
  "overall_score": 62,
  "highlight_percentage": 45.0,
  "dead_air_percentage": 30.0,
  "audio_frames": [
    {"timestamp": 0.0, "energy": 0.8, "pitch_mean": 180.0, "pitch_var": 45.0, "speech_pace": 3.2, "is_silence": false, "transcript": "Hey everyone", "semantic_novelty": 0.9}
  ],
  "visual_frames": [
    {"timestamp": 0.0, "motion_density": 0.6, "scene_change": false, "visual_complexity": 0.7, "dominant_color": "#3a5f8c"}
  ],
  "attention_frames": [
    {"timestamp": 0.0, "excitement_index": 72, "audio_pulse": 0.8, "visual_pulse": 0.6, "segment_type": "highlight", "content_smells": [], "mismatch": false}
  ],
  "recommendations": [
    {"timestamp": 12.0, "end_timestamp": 18.0, "type": "fix", "severity": "critical", "title": "Dead Air Zone", "suggestion": "Add a visual cut or B-roll here", "explanation": "Both audio and visual energy drop below threshold for 6 seconds"}
  ]
}
```

**API Endpoints:**
| Method | URL | Description |
|--------|-----|-------------|
| `POST` | `http://localhost:8000/api/analyze` | Upload video (multipart form data) |
| `GET` | `http://localhost:8000/api/results/{id}` | Get analysis by ID |
| `GET` | `http://localhost:8000/api/results/{id}/recommendations` | Get recommendations only |
| `POST` | `http://localhost:8000/api/compare` | Compare two videos |
| `POST` | `http://localhost:8000/api/coach/{id}` | AI Coach narrative |
| `GET` | `http://localhost:8000/api/benchmark/{id}` | Historical benchmarking |
| `GET` | `http://localhost:8000/api/momentum/{id}` | Momentum tracker data |
| `GET` | `http://localhost:8000/api/retention/{id}` | Predictive retention curve |
| `POST` | `http://localhost:8000/api/ab-test` | A/B test intro clips |
| `POST` | `http://localhost:8000/api/analyze-url` | Analyze public video URL |
| `GET` | `http://localhost:8000/api/auto-edit/{id}` | Auto-edit suggestions |
| `GET` | `http://localhost:8000/api/auto-edit/{id}/export.edl` | Export edit decision list |

---

## Files You Own (ONLY edit these)

```
frontend/
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── index.html
├── src/
│   ├── App.jsx              # Main app with routing/state
│   ├── index.css            # Tailwind imports + custom styles
│   ├── components/
│   │   ├── UploadZone.jsx         # Drag-and-drop video upload
│   │   ├── VideoPlayer.jsx        # Synced video playback
│   │   ├── TimelineHeatmap.jsx    # Color-coded engagement bar
│   │   ├── HeartbeatOverlay.jsx   # Dual-pulse animation
│   │   ├── TrafficLightView.jsx   # Simplified 🟢🟡🔴 mode
│   │   ├── RecommendationCards.jsx # Timestamped suggestion cards
│   │   ├── DrillDownPanel.jsx     # Per-second breakdown
│   │   ├── ContentVitalsDashboard.jsx # Tri-layer dashboard
│   │   ├── ScoreOverview.jsx      # Overall score + stats
│   │   ├── CoachPanel.jsx         # AI Video Coach drawer (F19)
│   │   ├── BenchmarkPanel.jsx     # Historical benchmarking (F20)
│   │   ├── MomentumChart.jsx      # Momentum tracker (F22)
│   │   ├── RetentionCurve.jsx     # Predictive retention (F23)
│   │   ├── ABTestPanel.jsx        # A/B hook testing (F24)
│   │   ├── ViralAnalyzer.jsx      # "Why This Went Viral" (F25)
│   │   └── AutoEditPanel.jsx      # Auto-edit suggestions (F26)
│   └── utils/
│       └── api.js            # All API calls (12 endpoints)
└── public/
```

---

## Design System

**Theme:** Dark mode, premium feel. Think Bloomberg Terminal meets Spotify Wrapped.

**Color Palette:**
```
Background:     #0f0f14 (near-black)
Surface:        #1a1a24 (dark card)
Surface-hover:  #252532
Border:         #2a2a3a
Text primary:   #e4e4e7
Text secondary: #a1a1aa
Accent:         #6366f1 (Indigo-500)
Success/Green:  #22c55e
Warning/Yellow: #eab308
Danger/Red:     #ef4444
Highlight glow: #6366f1/20 (accent with 20% opacity)
```

**Font:** Inter (from Google Fonts)

---

## Phase 1: Scaffold + Core Components (Hours 0-8)

### Step 1.1 — Vite + React + Tailwind Scaffold (Hour 0-2)

> **✅ THIS STEP IS ALREADY DONE FOR YOU!**
> The project has been fully scaffolded with Vite, React, Tailwind, and all required packages (Recharts, react-player, wavesurfer.js, framer-motion, lucide-react, axios).
> `App.jsx`, `main.jsx`, `index.css`, `index.html`, `tailwind.config.js`, and `vite.config.js` are already created.
> `api.js` is also fully created with all 12 API endpoints.

```bash
# You just need to install and run:
cd frontend
npm install
npm run dev
```

**File: `tailwind.config.js`**
```javascript
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0f0f14",
        surface: "#1a1a24",
        "surface-hover": "#252532",
        border: "#2a2a3a",
        accent: "#6366f1",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
```

**File: `index.html`** — add Inter font:
```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
```

**File: `src/index.css`**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #0f0f14;
  color: #e4e4e7;
  font-family: "Inter", sans-serif;
}
```

### Step 1.2 — UploadZone Component (Hour 2-3)

**File: `src/components/UploadZone.jsx`**

```jsx
// Build a premium drag-and-drop upload zone:
// - Dashed border container that glows accent color on drag-over
// - Upload icon (Lucide: Upload) centered
// - Text: "Drop your video here or click to browse"
// - Accepted formats: .mp4, .webm, .mov
// - On file select → call api.analyzeVideo(file)
// - Show upload progress bar during upload
// - After upload, show "Analyzing..." spinner with pulse animation
// - On success → pass AnalysisResult to parent via onAnalysisComplete callback
```

### Step 1.3 — VideoPlayer Component (Hour 3-5)

**File: `src/components/VideoPlayer.jsx`**

```jsx
// Build a synced video player:
// - Use react-player to play the uploaded video (from local blob URL)
// - Show current timestamp (MM:SS format)
// - Expose currentTime state to parent for timeline sync
// - Accept a seekTo prop — when parent sets it, player seeks to that time
// - Play/pause control
// - Progress bar that doubles as scrubber
// - Dark themed to match design system
```

### Step 1.4 — TimelineHeatmap Component (Hour 5-8)

**File: `src/components/TimelineHeatmap.jsx`**

```jsx
// THE MOST IMPORTANT UI COMPONENT. Build a color-coded engagement bar:
// 
// Props: { attentionFrames: AttentionFrame[], duration: number, currentTime: number, onSeek: (time) => void }
//
// DESIGN:
// - Horizontal bar spanning full width of container
// - Each second is a segment, colored by excitement_index:
//   0-30: Red (#ef4444) — danger zone
//   31-50: Orange (#f97316) — low engagement
//   51-70: Yellow (#eab308) — moderate
//   71-85: Light green (#84cc16) — good
//   86-100: Green (#22c55e) — excellent
// - Current playback position shown as a white vertical line
// - Hover over any segment → tooltip showing: timestamp, score, segment_type
// - Click on segment → call onSeek(timestamp) to sync video player
// - "Dead Air" segments have a subtle red pulse animation
// - Smooth gradient transitions between segments using Recharts AreaChart
//   or custom SVG rendering
//
// Below the heatmap bar, show:
// - Time markers every 5 seconds (0:05, 0:10, 0:15, ...)
// - Recommendation markers as small icons at their timestamps
```

**File: `src/utils/api.js`**

```javascript
import axios from "axios";

const API_BASE = "http://localhost:8000";

export async function analyzeVideo(file) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await axios.post(`${API_BASE}/api/analyze`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function getResults(videoId) {
  const response = await axios.get(`${API_BASE}/api/results/${videoId}`);
  return response.data;
}

export async function getRecommendations(videoId) {
  const response = await axios.get(`${API_BASE}/api/results/${videoId}/recommendations`);
  return response.data;
}

export async function getCoaching(videoId) {
  const response = await axios.post(`${API_BASE}/api/coach/${videoId}`, {});
  return response.data;
}

export async function getBenchmark(videoId) {
  const response = await axios.get(`${API_BASE}/api/benchmark/${videoId}`);
  return response.data;
}

export async function getMomentum(videoId) {
  const response = await axios.get(`${API_BASE}/api/momentum/${videoId}`);
  return response.data;
}

export async function getRetention(videoId) {
  const response = await axios.get(`${API_BASE}/api/retention/${videoId}`);
  return response.data;
}

export async function abTestClips(files) {
  const formData = new FormData();
  files.forEach(f => formData.append("clips", f));
  const response = await axios.post(`${API_BASE}/api/ab-test`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function analyzeUrl(url) {
  const response = await axios.post(`${API_BASE}/api/analyze-url`, { url });
  return response.data;
}

export async function getAutoEdit(videoId) {
  const response = await axios.get(`${API_BASE}/api/auto-edit/${videoId}`);
  return response.data;
}

export async function compareVideos(fileA, fileB) {
  const formData = new FormData();
  formData.append("file_a", fileA);
  formData.append("file_b", fileB);
  const response = await axios.post(`${API_BASE}/api/compare`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}
```

**File: `src/App.jsx`**

```jsx
// Main app structure:
// STATE:
//   analysisResult: null | AnalysisResult
//   currentTime: number (synced between player and timeline)
//   viewMode: "heatmap" | "traffic_light" | "vitals"
//   videoUrl: null | string (blob URL of uploaded video)
//
// LAYOUT (two-column on desktop):
// ┌─────────────────────────────────────────────┐
// │  Header: "Hook Architect" + logo + score    │
// ├──────────────────────┬──────────────────────┤
// │  VideoPlayer         │  ScoreOverview       │
// │  (left, 60%)         │  (right, 40%)        │
// ├──────────────────────┴──────────────────────┤
// │  TimelineHeatmap (full width)               │
// ├──────────────────────┬──────────────────────┤
// │  RecommendationCards │  DrillDownPanel       │
// │  (left, 50%)         │  (right, 50%)        │
// └──────────────────────┴──────────────────────┘
//
// If no analysisResult → show UploadZone centered
// View mode toggle: Heatmap | Traffic Light | Vitals Dashboard
```

---

## Phase 2: Integration + Interactive Components (Hours 8-14)

### Step 2.1 — Connect to Real API (Hour 8-10)

- Replace any mock data with real API calls
- Handle loading states (show skeleton loaders with pulse animation)
- Handle error states (show toast notifications)
- Verify JSON response shape matches expected types

### Step 2.2 — HeartbeatOverlay Component (Hour 10-12)

**File: `src/components/HeartbeatOverlay.jsx`**

```jsx
// Overlay on the TimelineHeatmap showing dual pulses:
//
// Props: { attentionFrames: AttentionFrame[], duration: number, currentTime: number }
//
// DESIGN:
// - Two semi-transparent waveform lines overlaid on the heatmap:
//   - Audio pulse (audio_pulse field): Indigo (#6366f1) line
//   - Visual pulse (visual_pulse field): Cyan (#06b6d4) line
// - Use Recharts AreaChart with two Area layers
// - When both lines drop below 0.2 → "flatline zone" highlighted with red background
// - When lines diverge by >0.5 → "mismatch zone" highlighted with orange background
// - Smooth animation using Framer Motion for the current-time indicator
// - Legend: "Audio Energy" (indigo) | "Visual Activity" (cyan)
```

### Step 2.3 — RecommendationCards Component (Hour 12-14)

**File: `src/components/RecommendationCards.jsx`**

```jsx
// Scrollable list of timestamped recommendation cards:
//
// Props: { recommendations: Recommendation[], onSeek: (time) => void }
//
// EACH CARD DESIGN:
// - Left border color based on severity:
//   "critical" → red, "warning" → yellow, "info" → blue
// - Top: timestamp range (e.g., "0:12 – 0:18") + severity badge
// - Title in bold (e.g., "Dead Air Zone")
// - Suggestion in body text
// - "Why?" collapsible section showing explanation
// - Click card → onSeek to that timestamp
// - Cards with type="strength" get green border and ⭐ icon
// - Hover: subtle scale-up animation with Framer Motion
```

---

## Phase 3: Advanced Views + Polish (Hours 14-20)

### Step 3.1 — TrafficLightView Component (Hour 14-16)

**File: `src/components/TrafficLightView.jsx`**

```jsx
// Simplified view: video timeline as Green/Yellow/Red segments
//
// Props: { attentionFrames: AttentionFrame[], onSeek: (time) => void }
//
// DESIGN:
// - Each segment is a colored block:
//   excitement >= 60: 🟢 Green
//   excitement 35-59: 🟡 Yellow  
//   excitement < 35: 🔴 Red
// - Clicking a red segment opens a simple tooltip:
//   "Low engagement detected. [first recommendation for this zone]"
// - No charts, no numbers — maximum simplicity
// - One line of text below: "X% Green · Y% Yellow · Z% Red"
```

### Step 3.2 — ContentVitalsDashboard Component (Hour 16-18)

**File: `src/components/ContentVitalsDashboard.jsx`**

```jsx
// Tri-layer premium dashboard:
//
// Props: { analysisResult: AnalysisResult, currentTime: number }
//
// THREE LAYERS stacked vertically, all time-synced:
// 1. HEARTBEAT LAYER: Audio + Visual pulses (Recharts AreaChart)
// 2. HEATMAP LAYER: Excitement Index color bar
// 3. DNA LAYER: Content DNA profile comparison (if available)
//
// SIDE PANEL shows real-time stats for currentTime:
// - Current Excitement: 72/100
// - Audio Energy: ████░░ 0.65
// - Visual Activity: ██████ 0.89
// - Segment: Highlight ✅
// - Content Smells: None
// 
// Use CSS grid: 3 columns (timeline 70% | stats 30%)
// Dark glassmorphic cards with backdrop-blur
```

### Step 3.3 — DrillDownPanel Component (Hour 18-20)

**File: `src/components/DrillDownPanel.jsx`**

```jsx
// Per-second breakdown when user clicks a specific timestamp:
//
// Props: { audioFrame: AudioFrame, visualFrame: VisualFrame, attentionFrame: AttentionFrame }
//
// DESIGN:
// - Appears as a slide-in panel from the right (Framer Motion)
// - Shows all raw metrics for the selected second:
//   AUDIO: Energy bar, Pitch, Speech pace, Transcript text
//   VISUAL: Motion bar, Scene change indicator, Complexity bar, Dominant color swatch
//   FUSED: Excitement Index gauge, Segment type badge, Content smells list
// - Each metric shown as a labeled horizontal bar (like progress bars)
// - Color-coded: green if healthy, red if problematic
```

### Step 3.4 — ScoreOverview Component (same phase)

**File: `src/components/ScoreOverview.jsx`**

```jsx
// Overall analysis summary card:
//
// Props: { analysisResult: AnalysisResult }
//
// DESIGN:
// - Large circular gauge showing overall_score (0-100)
//   Color: red <40, yellow 40-70, green >70
//   Animated ring filling on load (Framer Motion)
// - Below gauge:
//   "Highlight: 45%" with green bar
//   "Dead Air: 30%" with red bar
//   "Duration: 1:30"
// - Number of recommendations: "5 suggestions available"
```

---

### Step 3.5 — CoachPanel Component (F19)

**File: `src/components/CoachPanel.jsx`**
```jsx
// Slide-out drawer triggered by "🎙️ Ask Coach" button in header
// Calls POST /api/coach/{video_id} → shows coaching_text
// Clickable timestamp links within text → onSeek
// "Give me different advice" button re-calls API
// Typing animation while loading
```

### Step 3.6 — BenchmarkPanel Component (F20)

**File: `src/components/BenchmarkPanel.jsx`**
```jsx
// Tab within Analysis view showing historical comparison
// Calls GET /api/benchmark/{video_id}
// Relative score badge: "+12 above average"
// Percentile rank, insight cards, history list
// Recharts LineChart showing score trend over time
```

### Step 3.7 — MomentumChart Component (F22)

**File: `src/components/MomentumChart.jsx`**
```jsx
// Tab within Analysis timeline section
// Calls GET /api/momentum/{video_id}
// Recharts dual LineChart: actual_pace (solid) vs expected_pace (dashed)
// Green shading when ahead, red when behind
// Syncs with video player currentTime
```

### Step 3.8 — RetentionCurve Component (F23)

**File: `src/components/RetentionCurve.jsx`**
```jsx
// Tab below timeline in Analysis view
// Calls GET /api/retention/{video_id}
// Recharts AreaChart: retention % starting at 100%, dropping over time
// Red shaded danger zones where retention drops steeply
// Final retention badge: "Predicted: 34% viewers at end"
```

### Step 3.9 — ABTestPanel Component (F24)

**File: `src/components/ABTestPanel.jsx`**
```jsx
// Separate view from header nav
// Multi-upload zone for 2-3 intro clips
// Calls POST /api/ab-test with all clips
// Side-by-side heatmaps for each clip
// Bar chart comparing scores, green "Recommended" badge on winner
```

### Step 3.10 — ViralAnalyzer Component (F25)

**File: `src/components/ViralAnalyzer.jsx`**
```jsx
// Separate view from header nav
// URL input field to paste a public video link
// Calls POST /api/analyze-url with {url}
// Shows full analysis + viral_techniques cards
// "Apply to my video" button links back to recommendations
```

### Step 3.11 — AutoEditPanel Component (F26)

**File: `src/components/AutoEditPanel.jsx`**
```jsx
// Tab in Recommendations section of Analysis view
// Calls GET /api/auto-edit/{video_id}
// Visual edit timeline: scissors (cuts), magnifiers (zooms), orange bars (B-roll)
// Before/After heatmap toggle
// Export .edl button → downloads from /api/auto-edit/{id}/export.edl
```

---

## Phase 4: Final Polish (Hours 20-24)

- Dark mode polish: ensure all components look premium
- Loading states: skeleton screens with shimmer animation
- Error states: toast notifications for API failures
- Responsive: works on tablets (min-width 768px)
- Smooth transitions between views (heatmap ↔ traffic light ↔ vitals)
- Micro-animations: button hover effects, card entrance animations
- Header nav: Upload | Analysis | A/B Test | Viral | Compare
- Test with real analysis data from backend

---

## Git Commands

```bash
# You push LAST at every sync point (after Stavan, hour 8, 14, 20, 24)
git fetch origin
git rebase origin/main
git add .
git commit -m "feat(ui): <description>"
git push origin amit/frontend
# Create PR → amit/frontend → main → Merge
# Then tell everyone to pull
```
