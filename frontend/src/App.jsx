/**
 * ═══════════════════════════════════════════════════════════════
 *   App.jsx — Single Scrollable Dashboard
 *   OWNER: AMIT (amit/frontend)
 *   Refactored: tabs → single scrollable page with sticky nav
 * ═══════════════════════════════════════════════════════════════
 */

import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap,
  Activity,
  BarChart3,
  Lightbulb,
  Mic,
  TrendingUp,
  Trophy,
  Flame,
  History,
} from "lucide-react";

// Components
import UploadZone from "./components/UploadZone";
import VideoPlayer from "./components/VideoPlayer";
import TimelineHeatmap from "./components/TimelineHeatmap";
import ScoreOverview from "./components/ScoreOverview";
import HeartbeatOverlay from "./components/HeartbeatOverlay";
import RecommendationCards from "./components/RecommendationCards";
import TrafficLightView from "./components/TrafficLightView";
import ContentVitalsDashboard from "./components/ContentVitalsDashboard";
import DrillDownPanel from "./components/DrillDownPanel";
import CoachPanel from "./components/CoachPanel";
import MomentumChart from "./components/MomentumChart";
import RetentionCurve from "./components/RetentionCurve";
import ViralCompareSection from "./components/ViralCompareSection";
import ViralScoreCard from "./components/ViralScoreCard";
import ErrorBoundary from "./components/ErrorBoundary";
import RepeatedPatternAlert from "./components/RepeatedPatternAlert";
import HistoryPanel from "./components/HistoryPanel";

const CATEGORY_COLORS = {
  gaming: "#a855f7",
  sports: "#f97316",
  education: "#3b82f6",
  travel: "#10b981",
};

const CATEGORY_EMOJI = {
  gaming: "🎮",
  sports: "⚽",
  education: "📚",
  travel: "✈️",
};

const SECTIONS = [
  { key: "overview", label: "Overview", icon: BarChart3 },
  { key: "timeline", label: "Timeline", icon: Activity },
  { key: "recommendations", label: "Fixes", icon: Lightbulb },
  { key: "coach", label: "AI Coach", icon: Mic },
  { key: "retention", label: "Retention", icon: TrendingUp },
  { key: "viral", label: "Viral Compare", icon: Flame },
  { key: "score", label: "Viral Score", icon: Trophy },
  { key: "history", label: "History", icon: History },
];

function App() {
  const [analysisResult, setAnalysisResult] = useState(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [viewMode, setViewMode] = useState("heatmap");
  const [videoUrl, setVideoUrl] = useState(null);
  const [seekTo, setSeekTo] = useState(null);
  const [activeSection, setActiveSection] = useState("overview");

  // Drill-down state
  const [drillDownOpen, setDrillDownOpen] = useState(false);

  // Section refs for scrolling
  const sectionRefs = {
    overview: useRef(null),
    timeline: useRef(null),
    recommendations: useRef(null),
    coach: useRef(null),
    retention: useRef(null),
    viral: useRef(null),
    score: useRef(null),
    history: useRef(null),
  };

  const handleAnalysisComplete = useCallback((result) => {
    setAnalysisResult(result);
    // Scroll to top of dashboard after analysis
    setTimeout(() => {
      sectionRefs.overview.current?.scrollIntoView({ behavior: "smooth" });
    }, 300);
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

  const scrollToSection = (key) => {
    sectionRefs[key]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveSection(key);
  };

  // Intersection observer for active section tracking
  useEffect(() => {
    if (!analysisResult) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.dataset.section);
          }
        });
      },
      { rootMargin: "-100px 0px -60% 0px", threshold: 0.1 }
    );

    Object.entries(sectionRefs).forEach(([key, ref]) => {
      if (ref.current) {
        ref.current.dataset.section = key;
        observer.observe(ref.current);
      }
    });

    return () => observer.disconnect();
  }, [analysisResult]);

  // Current frame data for drill-down
  const idx = Math.floor(currentTime);
  const currentAttention = analysisResult?.attention_frames?.[idx];
  const currentAudio = analysisResult?.audio_frames?.[idx];
  const currentVisual = analysisResult?.visual_frames?.[idx];

  const category = analysisResult?.category || "gaming";
  const catColor = CATEGORY_COLORS[category] || "#a855f7";
  const catEmoji = CATEGORY_EMOJI[category] || "🎮";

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

          {/* Section Jump Buttons (only when analysis is ready) */}
          {analysisResult && (
            <nav className="hidden md:flex items-center gap-1">
              {SECTIONS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => scrollToSection(key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                    activeSection === key
                      ? "bg-accent/15 text-accent"
                      : "text-[#a1a1aa] hover:text-[#e4e4e7] hover:bg-surface-hover"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </nav>
          )}

          {/* Right: Score badge + Category + Drill Down */}
          <div className="flex items-center gap-2">
            {analysisResult && (
              <>
                {/* Category badge */}
                <div
                  className="px-3 py-1 rounded-full text-xs font-medium border"
                  style={{ background: catColor + "15", color: catColor, borderColor: catColor + "30" }}
                >
                  {catEmoji} {category.charAt(0).toUpperCase() + category.slice(1)}
                </div>

                {/* Drill-down button */}
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={() => setDrillDownOpen(!drillDownOpen)}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface border border-border text-[#a1a1aa] hover:text-accent hover:border-accent/30 transition-all"
                >
                  🔍 <span className="hidden lg:inline">Drill Down</span>
                </motion.button>

                {/* Score badge */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border"
                >
                  <span className="text-xs text-[#a1a1aa]">Score</span>
                  <span
                    className="text-sm font-bold tabular-nums"
                    style={{
                      color: analysisResult.overall_score > 70 ? "#22c55e" : analysisResult.overall_score > 40 ? "#eab308" : "#ef4444",
                    }}
                  >
                    {analysisResult.overall_score}
                  </span>
                </motion.div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ═══ MAIN CONTENT ═══ */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <ErrorBoundary fallbackTitle="Something went wrong rendering this view">
          {/* ─── UPLOAD VIEW (shown when no analysis) ─── */}
          {!analysisResult && (
            <UploadZone
              onAnalysisComplete={handleAnalysisComplete}
              onVideoFile={handleVideoFile}
            />
          )}

          {/* ─── SCROLLABLE DASHBOARD (shown after analysis) ─── */}
          {analysisResult && (
            <div className="space-y-8">

              {/* ═══ SECTION: OVERVIEW ═══ */}
              <section ref={sectionRefs.overview} id="section-overview" className="scroll-mt-20">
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
                {/* Repeated Pattern Alert — shown right after overview */}
                {analysisResult.repeated_patterns?.length > 0 && (
                  <div className="mt-4">
                    <RepeatedPatternAlert patterns={analysisResult.repeated_patterns} />
                  </div>
                )}
              </section>

              {/* ═══ SECTION: TIMELINE ═══ */}
              <section ref={sectionRefs.timeline} id="section-timeline" className="scroll-mt-20">
                <SectionHeader icon={Activity} title="Timeline Analysis" subtitle="Per-second engagement heatmap and content heartbeat" />

                {/* View Mode Toggle */}
                <div className="flex items-center gap-1 p-1 bg-surface rounded-lg w-fit mb-4">
                  {[
                    { key: "heatmap", label: "Heatmap", icon: Activity },
                    { key: "traffic_light", label: "Traffic Light", icon: Zap },
                    { key: "vitals", label: "Vitals", icon: BarChart3 },
                  ].map(({ key, label, icon: Icon }) => (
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

                {/* Per-Second Breakdown */}
                <div className="glass-card p-5 mt-4">
                  <h3 className="text-sm font-semibold text-[#e4e4e7] mb-3 flex items-center gap-2">
                    🔍 Per-Second Breakdown
                  </h3>
                  <PerSecondBreakdown
                    attention={currentAttention}
                    audio={currentAudio}
                    visual={currentVisual}
                  />
                </div>
              </section>

              {/* ═══ SECTION: RECOMMENDATIONS ═══ */}
              <section ref={sectionRefs.recommendations} id="section-recommendations" className="scroll-mt-20">
                <SectionHeader icon={Lightbulb} title="Recommendations" subtitle={`Category-specific fixes for ${category} content`} />
                <RecommendationCards
                  recommendations={analysisResult.recommendations || []}
                  onSeek={handleSeek}
                />
              </section>

              {/* ═══ SECTION: AI COACH ═══ */}
              <section ref={sectionRefs.coach} id="section-coach" className="scroll-mt-20">
                <SectionHeader icon={Mic} title="AI Video Coach" subtitle="Llama-powered personalized coaching" />
                <CoachPanel
                  videoId={analysisResult.video_id}
                  isOpen={true}
                  inline={true}
                  onClose={() => {}}
                  onSeek={handleSeek}
                />
              </section>

              {/* ═══ SECTION: RETENTION ═══ */}
              <section ref={sectionRefs.retention} id="section-retention" className="scroll-mt-20">
                <SectionHeader icon={TrendingUp} title="Retention & Momentum" subtitle="Predicted viewer retention and engagement pacing" />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <RetentionCurve
                    videoId={analysisResult.video_id}
                    currentTime={currentTime}
                  />
                  <MomentumChart
                    videoId={analysisResult.video_id}
                    currentTime={currentTime}
                  />
                </div>
              </section>

              {/* ═══ SECTION: VIRAL COMPARE ═══ */}
              <section ref={sectionRefs.viral} id="section-viral" className="scroll-mt-20">
                <SectionHeader icon={Flame} title="Viral Comparison" subtitle="How your video stacks up against viral content" />
                <ViralCompareSection videoId={analysisResult.video_id} />
              </section>

              {/* ═══ SECTION: VIRAL SCORE ═══ */}
              <section ref={sectionRefs.score} id="section-score" className="scroll-mt-20">
                <SectionHeader icon={Trophy} title="Viral Score" subtitle="Before & after applying AI recommendations" />
                <ViralScoreCard videoId={analysisResult.video_id} />
              </section>

              {/* ═══ SECTION: HISTORY ═══ */}
              <section ref={sectionRefs.history} id="section-history" className="scroll-mt-20">
                <SectionHeader icon={History} title="Upload History" subtitle="Track your progress and recurring patterns" />
                <HistoryPanel />
              </section>

              {/* Analyze Another */}
              <div className="text-center py-8">
                <button
                  onClick={() => { setAnalysisResult(null); setVideoUrl(null); }}
                  className="px-6 py-3 rounded-xl bg-accent/15 text-accent font-medium hover:bg-accent/25 transition-all"
                >
                  ← Analyze Another Video
                </button>
              </div>
            </div>
          )}
        </ErrorBoundary>
      </main>

      {/* ═══ SLIDE-OUT DRILL DOWN ═══ */}
      <DrillDownPanel
        audioFrame={currentAudio}
        visualFrame={currentVisual}
        attentionFrame={currentAttention}
        timestamp={currentTime}
        isOpen={drillDownOpen}
        onClose={() => setDrillDownOpen(false)}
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


/* ─── Section Header Component ─── */
function SectionHeader({ icon: Icon, title, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className="flex items-center gap-3 mb-4"
    >
      <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
        <Icon className="w-4 h-4 text-accent" />
      </div>
      <div>
        <h2 className="text-lg font-bold text-[#e4e4e7]">{title}</h2>
        {subtitle && <p className="text-xs text-[#71717a]">{subtitle}</p>}
      </div>
    </motion.div>
  );
}


/* ─── Per-Second Breakdown Inline ─── */
function PerSecondBreakdown({ attention: af, audio, visual }) {
  if (!af) {
    return <p className="text-sm text-[#a1a1aa]">Click on the timeline to see frame details</p>;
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
}


export default App;
