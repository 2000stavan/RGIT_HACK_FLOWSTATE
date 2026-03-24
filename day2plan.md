# Day 2 Plan — Hook Architect Overhaul

> **Goal:** Transform the tabbed UI into a single scrollable dashboard with category-aware analysis, YouTube viral comparison, and before/after viral scoring.

---

## 🎯 New User Flow

```
1. Landing Page → User selects CATEGORY (Gaming / Sports / Education / Travel)
2. User enters VIDEO TITLE + uploads video
3. Video is analyzed using CATEGORY-SPECIFIC FACTORS
4. Single scrollable dashboard shows all results with sticky nav buttons
5. "Compare with Viral" section → YouTube API finds similar viral videos
6. AI Coach gives category-aware recommendations
7. Before/After Viral Score shown based on AI recommendations
```

---

## 📊 Category-Specific Analysis Factors

### Base Factors (Already Exist — All Categories)

These come from the existing DrillDown panel and analyzers:

| Factor | Source | Description |
|--------|--------|-------------|
| Audio Energy | `AudioFrame.energy` | RMS loudness (0-1) |
| Pitch Mean | `AudioFrame.pitch_mean` | Average vocal Hz |
| Pitch Variance | `AudioFrame.pitch_var` | Vocal dynamism |
| Speech Pace | `AudioFrame.speech_pace` | Words per second |
| Semantic Novelty | `AudioFrame.semantic_novelty` | Repetitive speech detection |
| Silence Detection | `AudioFrame.is_silence` | Dead silence zones |
| Transcript | `AudioFrame.transcript` | Whisper STT |
| Motion Density | `VisualFrame.motion_density` | Pixel change ratio |
| Scene Change | `VisualFrame.scene_change` | Cut detection |
| Visual Complexity | `VisualFrame.visual_complexity` | Edge density + color |
| Dominant Color | `VisualFrame.dominant_color` | Hex color per second |
| Excitement Index | `AttentionFrame.excitement_index` | Fused 0-100 score |
| Content Smells | `AttentionFrame.content_smells` | Named anti-patterns |
| Audio/Visual Mismatch | `AttentionFrame.mismatch` | Cross-modal divergence |

---

### 🎮 Gaming — Category-Specific Factors

| Factor | Weight Boost | Why It Matters |
|--------|-------------|----------------|
| **Reaction Intensity** | High Energy bursts + Pitch spikes | Viewers watch gaming for reactions — flat reactions = instant drop |
| **Commentary Pace** | Higher speech pace expected (3+ w/s) | Dead commentary kills gaming videos faster than any other category |
| **Scene Change Frequency** | Very High (expect cuts every 2-3s) | Gaming montages need rapid cuts; long static gameplay = death |
| **Audio Variety** | Music + SFX + Voice layering | Top gaming videos layer game audio + commentary + BGM |
| **Hook Strength (0-3s)** | First 3 seconds excitement ≥ 60 | Gaming viewers decide in <3 seconds |
| **Highlight Density** | % of clip that's highlight vs filler | Gaming shorts should be 80%+ highlights |
| **Color Vibrancy** | High visual complexity expected | Flat/dark gameplay without overlays = low engagement |

**Category-Specific Content Smells:**
- `flat_reaction` — energy < 0.3 during gameplay moments
- `commentary_gap` — silence > 3s (much stricter than general 5s)
- `slow_gameplay` — motion < 0.05 for 5s (vs 10s general)

---

### ⚽ Sports — Category-Specific Factors

| Factor | Weight Boost | Why It Matters |
|--------|-------------|----------------|
| **Action Density** | Motion bursts above 0.7 | Sports = action. Low motion sections = crowd shots or replays |
| **Energy Peaks** | Audio energy spikes during key moments | Commentary excitement should match action |
| **Pacing Rhythm** | Consistent high tempo expected | Build-up → climax → celebration rhythm |
| **Scene Variety** | Multiple angles per highlight | Single-angle clips feel amateur |
| **Crowd Energy** (audio) | Background noise intensity | Crowd roar = viral signal in sports |
| **Climax Structure** | Does the video build to a peak? | Best sports clips crescendo to the key moment |
| **Opening Impact** | First 2s must show action/tease | Sports viewers swipe fastest |

**Category-Specific Content Smells:**
- `dead_buildup` — buildup section > 40% of clip with no payoff
- `single_angle` — no scene changes for 8s+ 
- `flat_commentary` — monotone during action (pitch_var < 15)

---

### 📚 Education — Category-Specific Factors

| Factor | Weight Boost | Why It Matters |
|--------|-------------|----------------|
| **Clarity Score** | Moderate speech pace (2-3 w/s) | Too fast = confusing; too slow = boring |
| **Semantic Progression** | Novelty should steadily increase | Repeating the same point kills educational content |
| **Visual Aids Usage** | Scene changes for diagrams/slides | Talking head without visuals = low retention |
| **Pause Effectiveness** | Strategic silences (1-2s) OK | Unlike other categories, brief pauses aid comprehension |
| **Hook as Question** | First 5s should contain a question/curiosity gap | "Did you know..." or "What if..." hooks |
| **Info Density** | Balanced word count per section | Too dense → overwhelmed; too sparse → bored |
| **Vocal Authority** | Pitch mean in confident range | Upward inflection (uncertainty) reduces trust |

**Category-Specific Content Smells:**
- `info_dump` — speech pace > 4 w/s for 10s+ (too fast)
- `repetitive_point` — semantic_novelty < 0.3 for 10s+ 
- `talking_head_syndrome` — no scene change for 20s+ (lenient vs general)
- `no_visual_aid` — motion < 0.1 for 15s (no slides/graphics)

---

### ✈️ Travel — Category-Specific Factors

| Factor | Weight Boost | Why It Matters |
|--------|-------------|----------------|
| **Visual Wow Factor** | High visual complexity + color variance | Travel = eye candy. Dull visuals = no engagement |
| **Scene Diversity** | Frequent scene changes with varied locations | Montage-style = viral; single-location = boring |
| **Music-Visual Sync** | Audio energy matching visual transitions | Beat drops synced with cuts = engagement multiplier |
| **Color Palette Variety** | Diverse dominant colors across clip | Monochrome travel clips underperform |
| **Pacing Flow** | Smooth tempo with rhythmic cuts | Travel is cinematic — pacing should feel musical |
| **Motion Smoothness** | Steady motion (not jerky) | Smooth pans/drone > shaky handheld |
| **Narration Balance** | Not too much talking over scenery | Over-narration kills travel visuals |

**Category-Specific Content Smells:**
- `visual_monotony` — same dominant color for 10s+
- `shaky_footage` — erratic motion spikes (variance check)
- `over_narration` — speech pace > 2.5 w/s for 15s+ (covering visuals)
- `no_music_sync` — scene changes not aligned with energy peaks

---

## 🔍 YouTube Viral Comparison Feature

**Search Parameters:**
- Category keyword (gaming/sports/education/travel)
- Video title keywords (extracted from user-provided title)
- Duration filter: similar duration (±30% of uploaded video)
- Sort by: viewCount (most views = most viral)
- Max results: 5

**What we extract from viral videos:**
1. View count, like count, duration
2. Title patterns (what hooks work in titles)
3. Tags/keywords (trending topics)

**What we recommend:**
- "Viral videos in this category average X scene changes — yours has Y"
- "Top titles use power words like: [...]"
- "Similar viral videos are X seconds long — consider trimming/extending"
- Title optimization suggestions

---

## 📈 Before/After Viral Score

**Current Viral Score (Before):**
- Weighted Excitement Index based on category
- Hook strength (first 3s)
- Pacing match to category norms
- Content smell penalty

**Projected Viral Score (After AI Recommendations):**
- Simulate applying each recommendation
- Re-weight scores assuming fixes are applied
- Show delta: "Your viral potential increases from 42 → 71 (+29)"

---

## 🔧 Bugs to Fix

1. **Retention Curve shows nothing** — Backend returns `list[dict]` but frontend expects `{retention_curve: [...], final_retention: ...}`. Need to wrap the backend response.

2. **AI Coach always falls back** — ✅ (Fixed in previous session — model name corrected to `llama3.2:latest`)

---

## 📐 New UI Layout (Single Scrollable Dashboard)

```
┌──────────────────────────────────────────────┐
│  STICKY HEADER with section jump buttons:     │
│  [Overview] [Timeline] [Recommendations]      │
│  [AI Coach] [Viral Compare] [Retention]       │
├──────────────────────────────────────────────┤
│                                              │
│  § OVERVIEW (Video + Score + Category Badge)  │
│                                              │
│  § TIMELINE (Heatmap + Heartbeat + Traffic)  │
│                                              │
│  § FRAME BREAKDOWN (Per-Second Metrics)      │
│                                              │
│  § RECOMMENDATIONS (Fix/Strength/Restructure)│
│                                              │
│  § AI COACH (Llama-powered coaching)         │
│                                              │
│  § VIRAL COMPARE (YouTube similar videos)    │
│                                              │
│  § RETENTION PREDICTION (Curve + Tips)       │
│                                              │
│  § VIRAL SCORE (Before/After Comparison)     │
│                                              │
└──────────────────────────────────────────────┘
```
