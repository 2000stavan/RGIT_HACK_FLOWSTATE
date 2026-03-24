# Day 2 Tasks — Hook Architect

> Check off each task as completed. Do NOT start coding until plan is reviewed.

---

## Phase A: Backend Fixes & Category System (Priority: Critical)

- [ ] **A1: Fix Retention Endpoint**
  - File: `backend/main.py` (line 350-356)
  - Bug: `predict_retention_curve()` returns `list[dict]` but frontend expects `{retention_curve: [...], final_retention: float}`
  - Fix: Wrap the return in proper format with `final_retention` calculated from last item
  - Time: 5 min

- [ ] **A2: Add Category to Analysis Schema**
  - File: `backend/models/schemas.py`
  - Add `category: str` field to `AnalysisResult` (values: "gaming", "sports", "education", "travel")
  - Add `video_title: str` field to `AnalysisResult`
  - Time: 5 min

- [ ] **A3: Update Upload Endpoint to Accept Category + Title**
  - File: `backend/main.py`
  - Modify `POST /api/analyze` to accept `category` and `title` as form fields
  - Pass category through the pipeline so it's stored in `AnalysisResult`
  - Time: 10 min

- [ ] **A4: Create Category Weights Config**
  - File: `backend/analyzers/category_weights.py` (NEW)
  - Define per-category weight profiles for the Excitement Index formula
  - Define category-specific content smell thresholds
  - Define category-specific evaluation factors
  - Time: 20 min

- [ ] **A5: Update Attention Engine with Category Weights**
  - File: `backend/analyzers/attention_engine.py`
  - Modify `compute_attention()` to accept category and use category-specific weights
  - Modify `detect_content_smells()` to use category thresholds
  - Time: 20 min

- [ ] **A6: Update Recommender for Category-Aware Suggestions**
  - File: `backend/recommender/recommender.py`
  - Modify `generate_recommendations()` to produce category-relevant suggestions
  - Modify `ai_coach_explain()` prompt to include category context
  - Time: 15 min

---

## Phase B: YouTube Viral Comparison (Priority: High)

- [ ] **B1: Create YouTube API Service**
  - File: `backend/services/youtube_service.py` (NEW)
  - Function: `search_viral_videos(category, title, duration)` → calls YouTube Data API v3
  - Search by: category keyword + title keywords, filter by duration, sort by viewCount
  - Returns: top 5 viral videos with `{title, views, likes, duration, url, thumbnail, tags}`
  - Requires: YouTube API key in `.env`
  - Time: 25 min

- [ ] **B2: Create Viral Analysis Engine**
  - File: `backend/services/viral_analyzer.py` (NEW)
  - Function: `compare_with_viral(analysis_result, viral_videos)` → produces comparison insights
  - Compares: pacing, duration, scene changes, energy patterns
  - Generates: specific recommendations based on what made viral videos successful
  - Time: 25 min

- [ ] **B3: Create Viral Score Calculator**
  - File: `backend/services/viral_scorer.py` (NEW)
  - Function: `compute_viral_score(analysis_result, category)` → before score (0-100)
  - Function: `compute_projected_score(analysis_result, recommendations, category)` → after score
  - Category-weighted scoring with hook strength, pacing, content smell penalties
  - Time: 20 min

- [ ] **B4: Add Viral Comparison API Endpoints**
  - File: `backend/main.py`
  - `POST /api/viral-compare/{video_id}` → YouTube search + comparison + before/after score
  - Time: 15 min

- [ ] **B5: Add YouTube API Key to .env**
  - File: `backend/.env`
  - Add `YOUTUBE_API_KEY=<key>`
  - Time: 2 min

---

## Phase C: Frontend — Landing Page + Upload Overhaul (Priority: High)

- [ ] **C1: Update UploadZone with Category Selector + Title Input**
  - File: `frontend/src/components/UploadZone.jsx`
  - Add 4 category cards (Gaming 🎮, Sports ⚽, Education 📚, Travel ✈️) with selection
  - Add video title text input
  - Pass category + title to `analyzeVideo()` API call
  - Premium hover animations on category cards
  - Time: 30 min

- [ ] **C2: Update API Client for Category + Title**
  - File: `frontend/src/utils/api.js`
  - Modify `analyzeVideo(file, category, title)` to send all 3 fields
  - Add `getViralComparison(videoId)` function
  - Time: 10 min

---

## Phase D: Frontend — Single Scrollable Dashboard (Priority: High)

- [ ] **D1: Convert App.jsx from Tabs to Scrollable Dashboard**
  - File: `frontend/src/App.jsx`
  - Remove tab-based `activeView` switching
  - Create section refs for smooth scrolling
  - Sticky header with section jump buttons: [Overview | Timeline | Recommendations | AI Coach | Viral Compare | Retention | Viral Score]
  - All sections render on one page, vertically stacked
  - Time: 40 min

- [ ] **D2: Create ViralCompareSection Component**
  - File: `frontend/src/components/ViralCompareSection.jsx` (NEW)
  - Shows YouTube search results as cards (thumbnail, title, views, duration)
  - Shows comparison insights (what viral videos do differently)
  - Shows specific recommendations
  - Premium card design with hover effects
  - Time: 35 min

- [ ] **D3: Create ViralScoreCard Component (Before/After)**
  - File: `frontend/src/components/ViralScoreCard.jsx` (NEW)
  - Animated gauge showing "Before" score → "After" score
  - Score breakdown showing which factors improved
  - Delta display: "+29 points" with animation
  - Time: 25 min

- [ ] **D4: Fix RetentionCurve Component**
  - File: `frontend/src/components/RetentionCurve.jsx`
  - Handle both old format (`list`) and new format (`{retention_curve, final_retention}`)
  - Add retention improvement tips below the chart
  - Time: 15 min

- [ ] **D5: Update CoachPanel to Inline Section (Not Drawer)**
  - File: `frontend/src/components/CoachPanel.jsx`
  - Convert from slide-out drawer to inline dashboard section
  - Keep the Llama-powered coaching, add category context display
  - Time: 20 min

---

## Phase E: Polish & Integration (Priority: Medium)

- [ ] **E1: Category Badge Display**
  - Show selected category badge in header next to score
  - Show category context in recommendations
  - Time: 10 min

- [ ] **E2: Smooth Scroll Navigation**
  - Clicking header buttons smoothly scrolls to that section
  - Active section highlighter in sticky nav (intersection observer)
  - Time: 15 min

- [ ] **E3: End-to-End Testing**
  - Upload a video with each category
  - Verify category-specific analysis works
  - Verify YouTube comparison works
  - Verify before/after viral score
  - Verify retention curve displays
  - Verify AI coach gives category-aware suggestions
  - Time: 20 min

- [ ] **E4: Error Handling & Edge Cases**
  - YouTube API rate limit handling
  - Graceful fallback when no viral videos found
  - Handle very short videos (< 5 seconds)
  - Time: 15 min

---

## Task Summary

| Phase | Tasks | Est. Time |
|-------|-------|-----------|
| **A: Backend Fixes** | 6 tasks | ~75 min |
| **B: YouTube Viral** | 5 tasks | ~87 min |
| **C: Landing Page** | 2 tasks | ~40 min |
| **D: Dashboard UI** | 5 tasks | ~135 min |
| **E: Polish** | 4 tasks | ~60 min |
| **Total** | **22 tasks** | **~6.5 hours** |

---

## Dependencies

```
A1 → can start immediately (bug fix)
A2 → A3 (schema before endpoint)
A4 → A5 → A6 (weights → engine → recommender)
B1 → B2 → B3 → B4 (YouTube → analyzer → scorer → endpoint)
C1 depends on A3 (upload needs category field)
C2 depends on B4 (API client needs viral endpoint)
D1 can start after A2 (needs category in result)
D2 depends on B4 (needs viral endpoint)
D3 depends on B3 (needs viral scorer)
D4 depends on A1 (retention fix)
D5 can start independently
E* depends on all above
```

**Critical Path:** A1 → A2 → A3 → A4 → A5 → C1 → D1 (then parallelize B and D)
