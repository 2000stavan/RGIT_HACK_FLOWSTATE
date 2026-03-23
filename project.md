# Project Hook Architect — Master Reference

> **This document is the single source of truth for the entire project.**
> Give this to any AI assistant to ensure it never loses context.

---

## What This Project Is

**Hook Architect** is a multi-modal attention intelligence system for short-form video content retention. It analyzes video files to detect attention drop zones, explains their causes, and provides targeted recommendations for improvement.

**Core philosophy:** Privacy-First. All analysis is content-side only — the system analyzes the video file itself, never the viewer. No biometric data, no tracking, no surveillance.

**Hackathon challenge:** Design a system covering 5 key deliverables + brownie points.

---

## Architecture

```
Video Upload → FFmpeg Split → Audio Track (.wav) → Audio Analyzer (librosa + Whisper)
                            → Video Frames       → Visual Analyzer (OpenCV)
                                                           ↓
                                        Cross-Modal Attention Engine (fusion)
                                                           ↓
                                        [Excitement Index | Segmentation | Smells]
                                                           ↓
                                              Recommendation Engine
                                                           ↓
                                           Interactive Timeline UI (React)
```

**Backend:** Python 3.11+, FastAPI, SQLite
**Frontend:** Vite 5, React 18, Tailwind CSS 3.4, Recharts, wavesurfer.js, Framer Motion

---

## Team & File Ownership

| Member | Role | Branch | Files |
|--------|------|--------|-------|
| **Stavan** | Lead + Engine + Recommender | `stavan/core` | `main.py`, `attention_engine.py`, `recommender.py`, `schemas.py` |
| **Yash** | Audio Analyzer | `yash/audio` | `audio_analyzer.py`, `audio_utils.py` |
| **Piyush** | Visual Analyzer + Benchmarker | `piyush/visual` | `visual_analyzer.py`, `benchmarker.py`, `database.py`, `video_utils.py` |
| **Amit** | Frontend (all UI) | `amit/frontend` | `frontend/*` |

---

## All 26 Features — Detailed Specification

---

### F1: Audio Energy Pulse
**Owner:** Yash · **Priority:** 🔴 Must · **Phase:** 1
**Deliverable:** Audio Signal Analyzer

**What it does:** Measures RMS energy (volume/loudness) of the audio track at every second of the video. Outputs a normalized 0.0-1.0 value representing how "loud" or "energetic" the audio is at each timestamp.

**How it works:**
1. FFmpeg extracts the audio as a 16kHz mono `.wav` file
2. librosa loads the audio and processes it in 1-second windows
3. For each window: compute `np.sqrt(np.mean(segment**2))` → RMS energy
4. Normalize to 0.0-1.0 by dividing by a max constant (~0.1 for speech)

**Input:** `.wav` audio file path
**Output:** `AudioFrame.energy` (float 0.0-1.0) for each second

**Why it matters:** Audio energy is one of the two "pulses" in the Content Heartbeat. Low energy = potential drop zone. Combined with visual activity, it forms the foundation of the Excitement Index.

---

### F2: Semantic Speech Analysis
**Owner:** Yash · **Priority:** 🟡 Should · **Phase:** 2
**Deliverable:** Audio Signal Analyzer

**What it does:** Detects when the creator is *saying repetitive content* even if their delivery sounds energetic. Catches "invisible monotony" — the creator sounds active but isn't providing new information.

**How it works:**
1. Whisper transcribes audio with word-level timestamps
2. Group transcript into 5-second sliding text windows
3. Encode each window using sentence-transformers (`all-MiniLM-L6-v2`)
4. Cosine similarity between consecutive windows → if similarity > 0.7, the content is repetitive
5. `semantic_novelty = 1.0 - similarity` (0.0 = identical, 1.0 = completely new)

**Input:** Whisper transcript with timestamps
**Output:** `AudioFrame.semantic_novelty` (float 0.0-1.0) for each second

**Why it matters:** This is a key differentiator. Most tools only measure HOW something is said (volume, pace). This measures WHAT is being said and whether it adds new value. A creator could be yelling the same point 3 times — traditional audio analysis won't catch it, but F2 will.

---

### F3: Vocal Dynamics Scoring
**Owner:** Yash · **Priority:** 🔴 Must · **Phase:** 1
**Deliverable:** Audio Signal Analyzer

**What it does:** Measures pitch variation (how dynamic the creator's voice is) and speech pace (words per second) at every timestamp.

**How it works:**
1. librosa `pyin()` computes fundamental frequency (pitch) for each second
2. Pitch mean = average Hz for that second
3. Pitch variance = how much the pitch changes within that second (higher = more dynamic)
4. Speech pace = word count from Whisper transcript for that second

**Input:** Audio segment + Whisper word timestamps
**Output:** `AudioFrame.pitch_mean`, `AudioFrame.pitch_var`, `AudioFrame.speech_pace`

**Why it matters:** High pitch variance = dynamic, engaging speech. Low pitch variance = monotone. Combined with energy, this determines whether the audio is engaging or flat. The "monotone_valley" content smell triggers when pitch_var stays below 10 Hz for 8+ consecutive seconds.

---

### F4: Visual Activity Pulse
**Owner:** Piyush · **Priority:** 🔴 Must · **Phase:** 1
**Deliverable:** Visual Activity Analyzer

**What it does:** Measures how much visual motion exists in each second of the video. Detects pixel-level changes between consecutive frames.

**How it works:**
1. OpenCV opens the video and samples frames at 2 fps
2. Convert each frame to grayscale
3. `cv2.absdiff(current_gray, previous_gray)` → pixel difference map
4. Count pixels where difference > 25 (threshold for "meaningful" change)
5. `motion_density = changed_pixels / total_pixels` → normalize to 0.0-1.0

**Input:** Video file path
**Output:** `VisualFrame.motion_density` (float 0.0-1.0) for each second

**Why it matters:** Visual activity is the second "pulse" of the Content Heartbeat. A talking head with no motion, no cuts, and no visual change will score near 0 — a dead visual. Combined with audio energy, it feeds the Excitement Index.

---

### F5: Static Frame Detection
**Owner:** Piyush · **Priority:** 🟡 Should · **Phase:** 2
**Deliverable:** Visual Activity Analyzer

**What it does:** Finds sequences where the visual barely changes for extended periods — the "talking head problem." Detects when the creator sits still in one shot for too long.

**How it works:**
1. Scan `motion_density` values for consecutive seconds below 0.05
2. If 10+ consecutive seconds have motion_density < 0.05 → flag as "static frame zone"
3. Output: list of `{start, end, duration}` for each static zone

**Input:** `list[VisualFrame]`
**Output:** List of static zones with timestamps

**Why it matters:** Feeds the "static_frame" content smell. Even if the audio is energetic, a static visual for 10+ seconds causes viewer fatigue. This is one of the most common problems in creator content.

---

### F6: Scene Change Frequency Mapper
**Owner:** Piyush · **Priority:** 🔴 Must · **Phase:** 1
**Deliverable:** Visual Activity Analyzer

**What it does:** Detects every scene change (cut/transition) in the video and measures how frequently they occur.

**How it works:**
1. For each pair of consecutive frames, compute histogram correlation using `cv2.compareHist()`
2. If correlation < 0.5 → scene change detected
3. Track all scene change timestamps
4. Compute per-second `scene_change: bool`

**Input:** Video frames
**Output:** `VisualFrame.scene_change` (bool) for each second

**Why it matters:** Scene change frequency is a key pacing indicator. Viral short-form videos typically have cuts every 3-5 seconds. A video with no cuts for 15+ seconds triggers the "pacing_stall" content smell. Scene changes also contribute 15% weight to the Excitement Index.

---

### F7: Content Heartbeat Monitor
**Owner:** Stavan · **Priority:** 🔴 Must · **Phase:** 2
**Deliverable:** Cross-Modal Attention Engine

**What it does:** Creates a dual-pulse "heartbeat" visualization by overlaying audio energy and visual activity as two synchronized waveforms. When both flatline → death zone. When they diverge → engagement mismatch.

**How it works:**
1. `audio_pulse = AudioFrame.energy` (already 0-1)
2. `visual_pulse = VisualFrame.motion_density` (already 0-1)
3. Both flatline (< 0.2): zone type = "flatline" → highest danger
4. Diverge by > 0.5: zone type = "mismatch" → moderate danger
5. Both strong and in sync: zone type = "sync" → healthy

**Input:** `list[AudioFrame]` + `list[VisualFrame]`
**Output:** `AttentionFrame.audio_pulse`, `AttentionFrame.visual_pulse`, heartbeat zone data

**Why it matters:** This is the signature visualization of the system. It treats the content as a living organism with vital signs. Flatlines are immediately intuitive — even non-technical creators understand "both pulses dying = bad."

---

### F8: Excitement Index (0-100)
**Owner:** Stavan · **Priority:** 🔴 Must · **Phase:** 1
**Deliverable:** Cross-Modal Attention Engine

**What it does:** A single unified engagement score for every second of the video. Combines 6 signals from audio and visual analyzers into one 0-100 number.

**Formula:**
```
score = (audio_energy × 0.25 +
         normalize(pitch_var) × 0.15 +
         normalize(speech_pace) × 0.10 +
         motion_density × 0.25 +
         scene_change × 0.15 +
         visual_complexity × 0.10) × 100
```

**Input:** `AudioFrame` + `VisualFrame` for each second
**Output:** `AttentionFrame.excitement_index` (int 0-100)

**Why it matters:** This is the core metric. Everything else builds on it. The heatmap, segmentation, recommendations, and scores all derive from this number. It hits the brownie point requirement of a "unified engagement scoring system."

---

### F9: Engagement Mismatch Detector
**Owner:** Stavan · **Priority:** 🟡 Should · **Phase:** 3
**Deliverable:** Cross-Modal Attention Engine

**What it does:** Flags moments where audio and visual energy are mismatched — e.g., high-energy speech over a static visual, or exciting visuals with silent/monotone audio.

**How it works:**
```
mismatch_score = abs(audio_pulse - visual_pulse)
If mismatch_score > 0.5 for 3+ consecutive seconds → flag
```

**Output:** `AttentionFrame.mismatch` (bool)

**Why it matters:** Mismatch causes cognitive dissonance for viewers. The audio says "exciting" but the visual says "boring" — the viewer's brain gets confused and disengages. This is a subtle signal that no other tool detects.

---

### F10: Content Smell Catalog
**Owner:** Stavan · **Priority:** 🟢 Nice · **Phase:** 3
**Deliverable:** Cross-Modal Attention Engine

**What it does:** Named pattern library of disengagement signals, inspired by "code smells" in software engineering. Each smell has a name, detection condition, and fix suggestion.

**Catalog:**

| Smell | Condition | Fix |
|-------|-----------|-----|
| `static_frame` | motion < 0.05 for 10+ sec | Add visual variety — cut, zoom, or B-roll |
| `monotone_valley` | pitch_var < 10 Hz for 8+ sec | Vary vocal tone — ask a question, emphasize |
| `pacing_stall` | no scene_change for 15+ sec | Break up the shot with a transition |
| `energy_mismatch` | audio/visual diverge > 0.5 | Match your energy across modalities |
| `silent_dead_zone` | silence for 5+ sec | Add music, SFX, or voiceover |
| `opening_weak` | first 3 sec excitement < 40 | Start with your most energetic moment |

**Output:** `AttentionFrame.content_smells` (list of smell names)

**Why it matters:** Gives creators a vocabulary for their problems. "You have a static_frame smell at 0:22" is more actionable than "low engagement at 0:22" because it tells them what TYPE of problem exists.

---

### F11: Auto-Segmentation (Highlights vs Dead Air)
**Owner:** Stavan · **Priority:** 🔴 Must · **Phase:** 1
**Deliverable:** Cross-Modal Attention Engine

**What it does:** Classifies every second as either "highlight" or "dead_air" based on the Excitement Index.

**How it works:**
```
if excitement_index < 35 → "dead_air"
else → "highlight"
```

**Output:** `AttentionFrame.segment_type` ("highlight" | "dead_air"), `AnalysisResult.highlight_percentage`, `AnalysisResult.dead_air_percentage`

**Why it matters:** The simplest and most powerful output. Creators get: "45% of your video is highlight, 30% is dead air." This directly answers "where is the problem?"

---

### F12: Attention Heatmap Timeline
**Owner:** Amit · **Priority:** 🔴 Must · **Phase:** 1
**Deliverable:** Interactive Timeline Interface

**What it does:** A color-coded horizontal bar spanning the full video duration. Each second is colored by excitement_index: red (0-30) → orange → yellow → light green → green (86-100). Synced with video playback.

**UI features:** Hover tooltips, click-to-seek, dead air pulse animation, recommendation markers, time labels every 5 seconds.

**Data source:** `analysisResult.attention_frames[].excitement_index`

---

### F13: Traffic Light Mode
**Owner:** Amit · **Priority:** 🟡 Should · **Phase:** 3
**Deliverable:** Interactive Timeline Interface

**What it does:** Radically simplified view. Timeline shows only three colors: 🟢 Green (score ≥ 60), 🟡 Yellow (35-59), 🔴 Red (< 35). Click red → shows the first recommendation for that zone. No charts, no numbers.

**Why it matters:** Maximum accessibility. Overwhelmed creators can switch to this mode and instantly see "fix the red parts."

---

### F14: Content Vitals Dashboard
**Owner:** Amit · **Priority:** 🟡 Should · **Phase:** 3
**Deliverable:** Interactive Timeline Interface

**What it does:** Premium tri-layer dashboard showing: (1) heartbeat pulses, (2) heatmap, (3) DNA comparison — all time-synced on one screen. Side panel shows real-time stats for the current playback timestamp.

**Design:** Glassmorphic dark cards with backdrop-blur. 70/30 grid layout (timeline | stats).

---

### F15: Per-Second Drill-Down
**Owner:** Amit · **Priority:** 🟢 Nice · **Phase:** 3
**Deliverable:** Interactive Timeline Interface

**What it does:** Click any timestamp → slide-in panel shows all raw metrics for that exact second: audio energy bar, pitch, speech pace, transcript, motion density, scene change badge, complexity bar, dominant color swatch, excitement gauge, segment badge, content smells.

---

### F16: Timestamped Fix Suggestions
**Owner:** Stavan · **Priority:** 🔴 Must · **Phase:** 2
**Deliverable:** Recommendation Engine

**What it does:** For each dead air segment, diagnose the PRIMARY cause (audio? visual? both?) and generate a plain-English suggestion with exact timestamps.

**Algorithm:**
1. Find all consecutive "dead_air" segments
2. For each: check which signal is lowest
3. Generate recommendation: type="fix", severity based on duration (<5s → warning, ≥5s → critical)
4. Attach explanation of why this matters

**Output:** `list[Recommendation]` with `type="fix"`

---

### F17: "What's Working" Mode
**Owner:** Stavan · **Priority:** 🟡 Should · **Phase:** 3
**Deliverable:** Recommendation Engine

**What it does:** Reverse analysis — highlights the top 20% of the video by excitement index. Tells creators what they're doing RIGHT. "Your transition at 0:08 is in the top 10% — this is a signature move. Do this MORE."

**Output:** `list[Recommendation]` with `type="strength"`

**Why it matters:** Psychological shift from criticism to empowerment. Creators are more likely to use a tool that makes them feel good.

---

### F18: "Build from Best Moment"
**Owner:** Stavan · **Priority:** 🟡 Should · **Phase:** 3
**Deliverable:** Recommendation Engine

**What it does:** Finds the single highest excitement moment and suggests restructuring: "Your strongest 3 seconds are at 0:18. What if your video OPENED with this energy?"

**Output:** Single `Recommendation` with `type="restructure"`

---

### F19: AI Video Coach
**Owner:** Stavan (with Yash support) · **Priority:** 🟢 Nice · **Phase:** 3
**Deliverable:** Recommendation Engine

**What it does:** Sends the top recommendations + analysis summary to Gemini API. Gemini returns a friendly, conversational coaching narrative with timestamps.

**API:** `POST /api/coach/{video_id}` → `{coaching_text, highlights[]}`

---

### F20: Historical Trend Benchmarking
**Owner:** Piyush · **Priority:** 🟡 Should · **Phase:** 2
**Deliverable:** Comparative Analysis (Brownie Point)

**What it does:** Compares the current video's scores against the creator's previously analyzed videos. Returns relative scoring ("+12 above your average"), percentile rank, and insight text.

**API:** `GET /api/benchmark/{video_id}` → `{relative_score, percentile, insights[], history[]}`

---

### F21: Content DNA Profiling
**Owner:** Piyush · **Priority:** 🟢 Nice · **Phase:** 3
**Deliverable:** Comparative Analysis (Brownie Point)

**What it does:** Creates a "DNA fingerprint" for the video: avg excitement, excitement variance, scene change frequency, avg motion, energy pattern (5-sec summaries: high/medium/low), pacing rhythm. Compare DNA across videos.

---

### F22: Momentum Tracker
**Owner:** Piyush · **Priority:** 🟢 Nice · **Phase:** 3
**Deliverable:** Comparative Analysis (Brownie Point)

**What it does:** Cricket run-rate inspired pacing tracker. Shows "actual engagement pace" vs "expected pace" (from history or baseline). Status: ahead / behind / on_pace.

**API:** `GET /api/momentum/{video_id}` → per-second `{actual_pace, expected_pace, status}`

---

### F23: Predictive Retention Curve
**Owner:** Piyush · **Priority:** 🟢 Nice · **Phase:** 3
**Deliverable:** Comparative Analysis (Brownie Point)

**What it does:** Predicts viewer retention curve before publishing. Starts at 100%, drops faster during dead_air (2%/sec), slowly during highlights (0.1%/sec).

**API:** `GET /api/retention/{video_id}` → `{retention_curve[], final_retention}`

---

### F24: A/B Hook Testing
**Owner:** Amit · **Priority:** 🟢 Nice · **Phase:** 3
**Deliverable:** Optimization Tools (Brownie Point)

**What it does:** Upload 2-3 different intro clips. System scores all against each other and recommends the best hook based on first-3-second scores and energy variance.

**API:** `POST /api/ab-test` → `{results[], winner, winner_reason}`

---

### F25: "Learn Why This Went Viral"
**Owner:** Amit · **Priority:** 🟢 Nice · **Phase:** 3
**Deliverable:** Educational Tools (Brownie Point)

**What it does:** Paste a public video URL. System downloads, analyzes, and explains the attention techniques used (pattern interrupts, energy spikes, rapid cuts).

**API:** `POST /api/analyze-url` → `{analysis, viral_techniques[], key_insight}`

---

### F26: Auto-Edit Suggestions
**Owner:** Amit · **Priority:** 🟢 Nice · **Phase:** 3
**Deliverable:** Optimization Tools (Brownie Point)

**What it does:** Goes beyond text suggestions — generates a visual edit timeline showing proposed cuts (scissors icons), zoom points (magnifier icons), and B-roll zones (orange bars). Exportable as `.edl` for Premiere/DaVinci.

**API:** `GET /api/auto-edit/{video_id}` → `{edit_suggestions[], estimated_improvement, edl_download_url}`

---

## Shared Schemas

All backend data flows through these Pydantic models (defined by Stavan in `schemas.py`):

| Schema | Key Fields | Produced By |
|--------|-----------|-------------|
| `AudioFrame` | timestamp, energy, pitch_mean, pitch_var, speech_pace, is_silence, transcript, semantic_novelty | Yash |
| `VisualFrame` | timestamp, motion_density, scene_change, visual_complexity, dominant_color | Piyush |
| `AttentionFrame` | timestamp, excitement_index, audio_pulse, visual_pulse, segment_type, content_smells, mismatch | Stavan |
| `Recommendation` | timestamp, end_timestamp, type, severity, title, suggestion, explanation | Stavan |
| `AnalysisResult` | video_id, filename, duration, audio_frames, visual_frames, attention_frames, recommendations, overall_score, highlight_percentage, dead_air_percentage | Stavan (combines all) |

---

## Related Documents

| Document | Purpose |
|----------|---------|
| `featurelist.md` | Priority-tiered feature table |
| `techstack.md` | Exact packages and versions |
| `frontend.md` | Page-wise UI specs with API contracts |
| `final_implementation.md` | Architecture + schemas + API design |
| `implement-{name}.md` | Individual member build instructions |
| `git-structure.md` | Push/pull order for zero conflicts |
| `implementationplan.md` | Phase-wise schedule with task assignments |
