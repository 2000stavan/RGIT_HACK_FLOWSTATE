/**
 * ═══════════════════════════════════════════════════════
 *   App.jsx — Main Application (Phase 4 — Polish)
 *   OWNER: AMIT (amit/frontend)
 *   DO NOT EDIT if you are not Amit.
 * ═══════════════════════════════════════════════════════
 */

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload as UploadIcon,
  BarChart3,
  GitCompare,
  FlaskConical,
  Flame,
  Zap,
  Activity,
  Mic,
  Search,
  Menu,
  X,
} from "lucide-react";

// Phase 1 components
import UploadZone from "./components/UploadZone";
import VideoPlayer from "./components/VideoPlayer";
import TimelineHeatmap from "./components/TimelineHeatmap";
import ScoreOverview from "./components/ScoreOverview";

// Phase 2 components
import HeartbeatOverlay from "./components/HeartbeatOverlay";
import RecommendationCards from "./components/RecommendationCards";

// Phase 3 components
import TrafficLightView from "./components/TrafficLightView";
import ContentVitalsDashboard from "./components/ContentVitalsDashboard";
import DrillDownPanel from "./components/DrillDownPanel";
import CoachPanel from "./components/CoachPanel";
import BenchmarkPanel from "./components/BenchmarkPanel";
import MomentumChart from "./components/MomentumChart";
import RetentionCurve from "./components/RetentionCurve";
import ABTestPanel from "./components/ABTestPanel";
import ViralAnalyzer from "./components/ViralAnalyzer";
import AutoEditPanel from "./components/AutoEditPanel";

// Phase 4 components
import ErrorBoundary from "./components/ErrorBoundary";

const NAV_ITEMS = [
  { key: "upload", label: "Upload", icon: UploadIcon },
  { key: "analysis", label: "Analysis", icon: BarChart3 },
  { key: "compare", label: "Compare", icon: GitCompare },
  { key: "abtest", label: "A/B Test", icon: FlaskConical },
  { key: "viral", label: "Viral", icon: Flame },
];

const VIEW_MODES = [
  { key: "heatmap", label: "Heatmap", icon: Activity },
  { key: "traffic_light", label: "Traffic Light", icon: Zap },
  { key: "vitals", label: "Vitals", icon: BarChart3 },
];

function App() {
  const [analysisResult, setAnalysisResult] = useState(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [viewMode, setViewMode] = useState("heatmap");
  const [videoUrl, setVideoUrl] = useState(null);
  const [activeView, setActiveView] = useState("upload");
  const [seekTo, setSeekTo] = useState(null);

  // Phase 3 state
  const [drillDownOpen, setDrillDownOpen] = useState(false);
  const [coachOpen, setCoachOpen] = useState(false);

  // Phase 4 state
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleAnalysisComplete = useCallback((result) => {
    setAnalysisResult(result);
    setActiveView("analysis");
  }, []);

  const handleVideoFile = useCallback((url) => {
    setVideoUrl(url);
  }, []);

  const handleSeek = useCallback((time) => {
    setSeekTo(time);
    setCurrentTime(time);
    setTimeout(() => setSeekTo(null), 100);
  }, []);

  const handleTimeUpdate = useCallback((time) => {
    setCurrentTime(time);
  }, []);

  const handleNavClick = (key) => {
    if (key === "analysis" && !analysisResult) return;
    setActiveView(key);
    setMobileNavOpen(false);
  };

  // Current frame data for drill-down
  const idx = Math.floor(currentTime);
  const currentAttention = analysisResult?.attention_frames?.[idx];
  const currentAudio = analysisResult?.audio_frames?.[idx];
  const currentVisual = analysisResult?.visual_frames?.[idx];

  return (
    <div className="min-h-screen bg-bg text-white">
      {/* ═══ HEADER ═══ */}
      <header className="border-b border-border/50 backdrop-blur-md bg-bg/80 sticky top-0 z-50">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
              <Zap className="w-4 h-4 text-accent" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              <span className="text-accent">Hook</span>
              <span className="text-[#e4e4e7]"> Architect</span>
            </h1>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
              const isActive = activeView === key;
              const isDisabled = key === "analysis" && !analysisResult;
              return (
                <button
                  key={key}
                  onClick={() => handleNavClick(key)}
                  disabled={isDisabled}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-accent/15 text-accent"
                      : isDisabled
                      ? "text-[#2a2a3a] cursor-not-allowed"
                      : "text-[#a1a1aa] hover:text-[#e4e4e7] hover:bg-surface-hover"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg text-[#a1a1aa] hover:text-accent hover:bg-surface-hover transition-all"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Right: Score badge + action buttons */}
          <div className="flex items-center gap-2">
            {/* Coach button */}
            {analysisResult && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={() => setCoachOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface border border-border text-[#a1a1aa] hover:text-accent hover:border-accent/30 transition-all"
              >
                <Mic className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Coach</span>
              </motion.button>
            )}

            {/* Drill-down button */}
            {analysisResult && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={() => setDrillDownOpen(!drillDownOpen)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface border border-border text-[#a1a1aa] hover:text-accent hover:border-accent/30 transition-all"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Drill Down</span>
              </motion.button>
            )}

            {/* Score badge */}
            {analysisResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border"
              >
                <span className="text-xs text-[#a1a1aa]">Score</span>
                <span
                  className="text-sm font-bold tabular-nums"
                  style={{
                    color:
                      analysisResult.overall_score > 70
                        ? "#22c55e"
                        : analysisResult.overall_score > 40
                        ? "#eab308"
                        : "#ef4444",
                  }}
                >
                  {analysisResult.overall_score}
                </span>
              </motion.div>
            )}
          </div>
        </div>
      </header>

      {/* ═══ MOBILE NAV DROPDOWN ═══ */}
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden border-b border-border/50 bg-surface/95 backdrop-blur-lg sticky top-[57px] z-40"
          >
            <nav className="max-w-[1440px] mx-auto px-4 py-2 flex flex-col gap-1">
              {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
                const isActive = activeView === key;
                const isDisabled = key === "analysis" && !analysisResult;
                return (
                  <button
                    key={key}
                    onClick={() => handleNavClick(key)}
                    disabled={isDisabled}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? "bg-accent/15 text-accent"
                        : isDisabled
                        ? "text-[#2a2a3a] cursor-not-allowed"
                        : "text-[#a1a1aa] hover:text-[#e4e4e7] hover:bg-surface-hover"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                );
              })}
              {/* Mobile Coach + DrillDown */}
              {analysisResult && (
                <>
                  <div className="border-t border-border/30 my-1" />
                  <button
                    onClick={() => { setCoachOpen(true); setMobileNavOpen(false); }}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-[#a1a1aa] hover:text-accent hover:bg-surface-hover transition-all"
                  >
                    <Mic className="w-4 h-4" /> AI Coach
                  </button>
                  <button
                    onClick={() => { setDrillDownOpen(!drillDownOpen); setMobileNavOpen(false); }}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-[#a1a1aa] hover:text-accent hover:bg-surface-hover transition-all"
                  >
                    <Search className="w-4 h-4" /> Drill Down
                  </button>
                </>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ MAIN CONTENT ═══ */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <ErrorBoundary fallbackTitle="Something went wrong rendering this view">
        <AnimatePresence mode="wait">
          {/* ─── UPLOAD VIEW ─── */}
          {activeView === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <UploadZone
                onAnalysisComplete={handleAnalysisComplete}
                onVideoFile={handleVideoFile}
              />
            </motion.div>
          )}

          {/* ─── ANALYSIS VIEW ─── */}
          {activeView === "analysis" && analysisResult && (
            <motion.div
              key="analysis"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-5"
            >
              {/* Row 1: Video Player + Score Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
                <VideoPlayer
                  videoUrl={videoUrl}
                  currentTime={currentTime}
                  onTimeUpdate={handleTimeUpdate}
                  seekTo={seekTo}
                  duration={analysisResult.duration}
                />
                <ScoreOverview analysisResult={analysisResult} />
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center gap-1 p-1 bg-surface rounded-lg w-fit">
                {VIEW_MODES.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setViewMode(key)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
                      viewMode === key
                        ? "bg-accent/15 text-accent shadow-sm"
                        : "text-[#a1a1aa] hover:text-[#e4e4e7]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
              </div>

              {/* Row 2: Visualization Mode */}
              {viewMode === "heatmap" && (
                <>
                  <TimelineHeatmap
                    attentionFrames={analysisResult.attention_frames || []}
                    duration={analysisResult.duration}
                    currentTime={currentTime}
                    onSeek={handleSeek}
                    recommendations={analysisResult.recommendations || []}
                  />
                  <HeartbeatOverlay
                    attentionFrames={analysisResult.attention_frames || []}
                    duration={analysisResult.duration}
                    currentTime={currentTime}
                  />
                </>
              )}

              {viewMode === "traffic_light" && (
                <TrafficLightView
                  attentionFrames={analysisResult.attention_frames || []}
                  duration={analysisResult.duration}
                  currentTime={currentTime}
                  onSeek={handleSeek}
                  recommendations={analysisResult.recommendations || []}
                />
              )}

              {viewMode === "vitals" && (
                <ContentVitalsDashboard
                  analysisResult={analysisResult}
                  currentTime={currentTime}
                />
              )}

              {/* Row 3: Recommendations + Inline Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <RecommendationCards
                  recommendations={analysisResult.recommendations || []}
                  onSeek={handleSeek}
                />

                {/* Inline Per-Second Breakdown */}
                <div className="glass-card p-5">
                  <h3 className="text-sm font-semibold text-[#e4e4e7] mb-3 flex items-center gap-2">
                    🔍 Per-Second Breakdown
                  </h3>
                  {(() => {
                    const af = currentAttention;
                    const audio = currentAudio;
                    const visual = currentVisual;

                    if (!af) {
                      return (
                        <p className="text-sm text-[#a1a1aa]">
                          Click on the timeline to see frame details
                        </p>
                      );
                    }

                    return (
                      <div className="space-y-3 text-xs">
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-[#a1a1aa]">Excitement Index</span>
                            <span className="font-bold tabular-nums" style={{
                              color: af.excitement_index > 70 ? "#22c55e" : af.excitement_index > 40 ? "#eab308" : "#ef4444",
                            }}>{af.excitement_index}</span>
                          </div>
                          <div className="h-1.5 bg-[#252532] rounded-full overflow-hidden">
                            <div className="h-full rounded-full transition-all duration-300" style={{
                              width: `${af.excitement_index}%`,
                              background: af.excitement_index > 70 ? "#22c55e" : af.excitement_index > 40 ? "#eab308" : "#ef4444",
                            }} />
                          </div>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-[#a1a1aa]">Segment</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${af.segment_type === "dead_air" ? "bg-red-500/15 text-red-400" : "bg-green-500/15 text-green-400"}`}>
                            {af.segment_type === "dead_air" ? "Dead Air" : "Highlight"}
                          </span>
                        </div>

                        {audio && (
                          <div>
                            <div className="flex justify-between mb-1">
                              <span className="text-[#a1a1aa]">Audio Energy</span>
                              <span className="text-indigo-400 font-mono tabular-nums">{audio.energy?.toFixed(2)}</span>
                            </div>
                            <div className="h-1.5 bg-[#252532] rounded-full overflow-hidden">
                              <div className="h-full bg-indigo-500 rounded-full transition-all duration-300" style={{ width: `${(audio.energy || 0) * 100}%` }} />
                            </div>
                          </div>
                        )}

                        {visual && (
                          <div>
                            <div className="flex justify-between mb-1">
                              <span className="text-[#a1a1aa]">Motion Density</span>
                              <span className="text-cyan-400 font-mono tabular-nums">{visual.motion_density?.toFixed(2)}</span>
                            </div>
                            <div className="h-1.5 bg-[#252532] rounded-full overflow-hidden">
                              <div className="h-full bg-cyan-500 rounded-full transition-all duration-300" style={{ width: `${(visual.motion_density || 0) * 100}%` }} />
                            </div>
                          </div>
                        )}

                        {audio?.transcript && (
                          <div className="pt-2 border-t border-[#2a2a3a]">
                            <span className="text-[#a1a1aa] text-[10px] uppercase tracking-wider">Transcript</span>
                            <p className="text-[#e4e4e7] mt-1 italic">"{audio.transcript}"</p>
                          </div>
                        )}

                        {af.content_smells?.length > 0 && (
                          <div className="pt-2 border-t border-[#2a2a3a]">
                            <span className="text-[#a1a1aa] text-[10px] uppercase tracking-wider">Content Smells</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {af.content_smells.map((smell, i) => (
                                <span key={i} className="px-2 py-0.5 rounded text-[10px] bg-red-500/10 text-red-400 border border-red-500/20">{smell}</span>
                              ))}
                            </div>
                          </div>
                        )}

                        {af.mismatch && (
                          <div className="flex items-center gap-1.5 text-orange-400 bg-orange-500/10 px-2 py-1 rounded">
                            ⚠️ Audio/Visual Mismatch Detected
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Row 4: Advanced Analytics */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <MomentumChart
                  videoId={analysisResult.video_id}
                  currentTime={currentTime}
                />
                <RetentionCurve
                  videoId={analysisResult.video_id}
                  currentTime={currentTime}
                />
              </div>

              {/* Row 5: Benchmark + Auto-Edit */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <BenchmarkPanel videoId={analysisResult.video_id} />
                <AutoEditPanel
                  videoId={analysisResult.video_id}
                  duration={analysisResult.duration}
                />
              </div>
            </motion.div>
          )}

          {/* ─── COMPARE VIEW ─── */}
          {activeView === "compare" && (
            <motion.div
              key="compare"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-card p-12 text-center"
            >
              <GitCompare className="w-12 h-12 mx-auto mb-4 text-accent/30" />
              <h2 className="text-lg font-semibold text-[#e4e4e7] mb-2">
                Compare Videos
              </h2>
              <p className="text-sm text-[#a1a1aa]">
                Side-by-side comparison — analyze another video to unlock
              </p>
            </motion.div>
          )}

          {/* ─── A/B TEST VIEW ─── */}
          {activeView === "abtest" && (
            <motion.div
              key="abtest"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <ABTestPanel />
            </motion.div>
          )}

          {/* ─── VIRAL VIEW ─── */}
          {activeView === "viral" && (
            <motion.div
              key="viral"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <ViralAnalyzer />
            </motion.div>
          )}
        </AnimatePresence>
        </ErrorBoundary>
      </main>

      {/* ═══ SLIDE-OUT PANELS ═══ */}
      <DrillDownPanel
        audioFrame={currentAudio}
        visualFrame={currentVisual}
        attentionFrame={currentAttention}
        timestamp={currentTime}
        isOpen={drillDownOpen}
        onClose={() => setDrillDownOpen(false)}
      />

      <CoachPanel
        videoId={analysisResult?.video_id}
        isOpen={coachOpen}
        onClose={() => setCoachOpen(false)}
        onSeek={handleSeek}
      />

      {/* ═══ FOOTER ═══ */}
      <footer className="border-t border-border/30 py-4 mt-8">
        <div className="max-w-[1440px] mx-auto px-6 flex items-center justify-between text-[11px] text-[#a1a1aa]/50">
          <span>Hook Architect — Multi-Modal Attention Intelligence</span>
          <span>Built for hackathon 🚀</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
