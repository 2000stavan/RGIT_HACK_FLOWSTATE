# Piyush's Task Checklist 👁️

> **Role:** Visual Activity Analyzer + Benchmarking Engine
> **Branch:** `piyush/visual`
> Mark tasks off `[x]` as you complete them!

---

## 🔴 Phase 1: Core Visual Analysis (Hours 0-8)

### Frame Extraction & Processing 
- [ ] Open video using `cv2.VideoCapture`
- [ ] Loop through video calculating the exact middle frame for each second
- [ ] Extract grayscale images (`cv2.cvtColor(BGR2GRAY)`)

### Feature Measurements
- [ ] Calculate **Motion Density**: absolute difference (`cv2.absdiff`) from previous frame -> % of changed pixels
- [ ] Calculate **Scene Change**: compute and compare histograms (`cv2.calcHist` + `cv2.compareHist`). Less than 0.5 correlation = scene cut
- [ ] Calculate **Visual Complexity**: edge detection (`cv2.Canny`) density + color variance in HSV hue channel
- [ ] Extract Dominant Hex Color (`frame.mean(axis=0).mean(axis=0)`)
- [ ] Validate function returns a list of correct `VisualFrame` objects

### Database Initialization
- [ ] Create `hook_architect.db` setup function in `backend/db/database.py`
- [ ] Create schemas for `analysis_results` table
- [ ] Build `save_result()` to dump Stavan's JSONs into SQLite
- [ ] Build `get_video_metadata` in `backend/utils/video_utils.py`

### 🔄 Phase 1 Git Sync (Hour 8)
- [ ] Wait for Yash to finish syncing
- [ ] `git pull origin main --rebase`
- [ ] `git add .`
- [ ] `git commit -m "feat(visual): opencv extraction, motion/scene changes, sqlite init"`
- [ ] `git push origin piyush/visual`
- [ ] Merge PR and pass baton to Stavan

---

## 🟡 Phase 2: Static Frames + Historical Benchmarking (Hours 8-14)

### Static Frame Detection
- [ ] Implement `detect_static_frames` logic
- [ ] Identify streaks where `motion_density < 0.05` lasts for an uninterrupted 10 seconds

### Historical Benchmarking
- [ ] Implement `get_all_results()` from DB to pull past analysis dicts
- [ ] Write `compute_benchmark()` function returning `relative_score`, `percentile` and actionable text `insights`
- [ ] Compute historical average of `overall_score` and `highlight_pct` to feed insights text

### 🔄 Phase 2 Git Sync (Hour 14)
- [ ] Wait for Yash to finish syncing
- [ ] `git pull origin main --rebase`
- [ ] `git add .`
- [ ] `git commit -m "feat(visual): static frame detector and historical benchmarking engine"`
- [ ] `git push origin piyush/visual`
- [ ] Merge PR and pass baton to Stavan

---

## 🟢 Phase 3: Content DNA + Momentum (Hours 14-20)

### Content DNA Profiling
- [ ] Calculate simple arrays representing average motion, pacing rhythm (average seconds between cuts), and excitement variance.
- [ ] Implement `compare_dna(dna_a, dna_b)` logic for side-by-side DNA matching.

### Predictive Models
- [ ] **Momentum Tracker**: Implement cricket-style run-rate curve vs. historical average (`actual_pace`, `expected_pace`, `status: ahead/behind`).
- [ ] **Retention Curve**: Implement simulated retention decay. Drops 0.1%/sec in green zones, 0.5%/sec in yellow zones, 2.0%/sec in dead_air red zones. Return array.

### 🔄 Phase 3 Git Sync (Hour 20)
- [ ] Wait for Yash to finish syncing
- [ ] `git pull origin main --rebase`
- [ ] `git add .`
- [ ] `git commit -m "feat(visual): content dna, momentum tracker, and retention decay simulation"`
- [ ] `git push origin piyush/visual`

---

## 🎯 Phase 4: Testing & Polish (Hours 20-24)

- [ ] Test the DB with 2 dummy entries and verify benchmarking percentile calculation doesn't crash on empty/sparse data.
- [ ] Test visual extraction on very dark footage to confirm Edge/Canny doesn't fail.
- [ ] **Final Git Sync (Hour 24)**
