# Amit's Task Checklist 🎨

> **Role:** Frontend Ui Developer
> **Branch:** `amit/frontend`
> Mark tasks off `[x]` as you complete them!

---

## 🔴 Phase 1: Upload & Timeline Core (Hours 0-8)

### Scaffold (Already completed!)
- [x] Node, React, Vite, Tailwind initialization
- [x] Setup `index.css` global theme and font tokens
- [x] `api.js` endpoints map

### Core View Switching
- [ ] Setup state checks in `App.jsx` to swap between `Upload`, `Analysis`, and `Compare` modes

### Components
- [ ] Build **`UploadZone.jsx`**: simple drop container using standard HTML5 Drag/Drop or `react-dropzone`
- [ ] Add spinner / analyzing CSS state while waiting on the `analyzeVideo(file)` promise resolving.
- [ ] Build **`VideoPlayer.jsx`**: use `react-player`. Wire up timestamp syncing `onProgress` -> `setCurrentTime()`. Allow `seekTo` prop parsing wrapper.
- [ ] Build **`TimelineHeatmap.jsx`**: 1D bar chart plotting `excitement_index`. Pass `currentTime` to show white scrub-marker line.

### 🔄 Phase 1 Git Sync (Hour 8)
- [ ] Wait for Stavan to merge first.
- [ ] `git pull origin main --rebase`
- [ ] `git add .`
- [ ] `git commit -m "feat(ui): upload zone, video player, timeline heatmap components"`
- [ ] `git push origin amit/frontend`
- [ ] Tell team everyone can `pull origin main`.

---

## 🟡 Phase 2: Live APIs & Suggestion UI (Hours 8-14)

### Component Wire-ups
- [ ] Ensure `AnalysisResult` context is correctly fed to the timeline instead of mocks.
- [ ] Build **`HeartbeatOverlay.jsx`**: Transparent `AreaChart` using indigo for Audio and Cyan for Video plotting over time. Mount absolute over the heatmap.
- [ ] Add flatline highlighting red backgrounds when data shows `< 0.2`.

### Actionable Cards
- [ ] Build **`RecommendationCards.jsx`**: Map the `recommendations[]` array. Apply border `border-l-4` styles (`critical` = red, `info` = blue, `warning` = yellow).
- [ ] Apply framer-motion `whileHover={{ scale: 1.02 }}`
- [ ] Wire up click event `onClick={() => onSeek(rec.timestamp)}` that forces VideoPlayer to skip to the error.

### 🔄 Phase 2 Git Sync (Hour 14)
- [ ] Wait for Stavan to merge first.
- [ ] `git pull origin main --rebase`
- [ ] `git add .`
- [ ] `git commit -m "feat(ui): recommendation cards, heartbeat overlay, real api sync"`
- [ ] `git push origin amit/frontend`

---

## 🟢 Phase 3: Traffic Lights & Score Dashboards (Hours 14-20)

### UI Views
- [ ] Switch nav state buttons for `["heatmap", "traffic_light", "vitals"]`.
- [ ] Build **`TrafficLightView.jsx`**: Condense scores into pure Green/Yellow/Red blocks.
- [ ] Build **`ContentVitalsDashboard.jsx`**: Grid layout that shows current frame stats live tracking as the video plays.
- [ ] Build **`ScoreOverview.jsx`**: 0-100 circular gauge using `Recharts` Pie chart or CSS conic gradient. Show total length formatting.

### Brownie Points Components
- [ ] Build **`DrillDownPanel.jsx`** side drawer.
- [ ] Build **`CoachPanel.jsx`**, **`BenchmarkPanel.jsx`**, **`MomentumChart.jsx`**, **`RetentionCurve.jsx`**, **`ABTestPanel.jsx`**, **`ViralAnalyzer.jsx`**, and **`AutoEditPanel.jsx`** as empty UI shells with API calls wired up respectively based on user interaction. 

### 🔄 Phase 3 Git Sync (Hour 20)
- [ ] Wait for Stavan to merge first.
- [ ] `git pull origin main --rebase`
- [ ] `git add .`
- [ ] `git commit -m "feat(ui): advanced analytics screens, traffic lights, and stats drill-downs"`
- [ ] `git push origin amit/frontend`

---

## 🎯 Phase 4: Polish & Review (Hours 20-24)

- [ ] Add empty state handlers and graceful error boundaries (Failed Fetch).
- [ ] Verify `index.css` colors look premium Bloomberg style on a standard Macbook screen. Add backdrop blurs.
- [ ] Responsive design check (Mobile wrap/stack).
- [ ] **Final Git Sync (Hour 24)**
