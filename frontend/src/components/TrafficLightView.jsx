/**
 * ═══════════════════════════════════════════════════════
 *   TrafficLightView.jsx — Simplified 🟢🟡🔴 Mode
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 */

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap } from "lucide-react";

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function getTrafficColor(score) {
  if (score >= 60) return { color: "#22c55e", label: "Green", bg: "bg-green-500" };
  if (score >= 35) return { color: "#eab308", label: "Yellow", bg: "bg-yellow-500" };
  return { color: "#ef4444", label: "Red", bg: "bg-red-500" };
}

export default function TrafficLightView({
  attentionFrames = [],
  onSeek,
  recommendations = [],
  currentTime = 0,
  duration = 0,
}) {
  const [tooltipData, setTooltipData] = useState(null);

  // Group consecutive frames of the same color into segments
  const segments = useMemo(() => {
    if (!attentionFrames.length) return [];
    const segs = [];
    let current = null;

    attentionFrames.forEach((frame) => {
      const traffic = getTrafficColor(frame.excitement_index);
      if (!current || current.label !== traffic.label) {
        if (current) segs.push(current);
        current = {
          start: frame.timestamp,
          end: frame.timestamp,
          label: traffic.label,
          color: traffic.color,
          bg: traffic.bg,
          frames: [frame],
        };
      } else {
        current.end = frame.timestamp;
        current.frames.push(current.frames.length);
      }
    });
    if (current) segs.push(current);
    return segs;
  }, [attentionFrames]);

  // Percentage stats
  const stats = useMemo(() => {
    const total = attentionFrames.length || 1;
    const green = attentionFrames.filter((f) => f.excitement_index >= 60).length;
    const yellow = attentionFrames.filter(
      (f) => f.excitement_index >= 35 && f.excitement_index < 60
    ).length;
    const red = attentionFrames.filter((f) => f.excitement_index < 35).length;
    return {
      green: Math.round((green / total) * 100),
      yellow: Math.round((yellow / total) * 100),
      red: Math.round((red / total) * 100),
    };
  }, [attentionFrames]);

  const handleSegmentClick = (seg) => {
    if (seg.label === "Red") {
      // Find first recommendation for this zone
      const rec = recommendations.find(
        (r) => r.timestamp >= seg.start && r.timestamp <= seg.end + 1
      );
      setTooltipData({
        segment: seg,
        recommendation: rec,
      });
    }
    onSeek?.(seg.start);
  };

  const playheadPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (!attentionFrames.length) {
    return (
      <div className="glass-card p-4">
        <div className="skeleton h-16 w-full" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card p-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-[#e4e4e7] flex items-center gap-2">
          <Zap className="w-4 h-4 text-accent" />
          Traffic Light View
        </h3>
        <p className="text-[10px] text-[#a1a1aa]">
          Click red zones to see fixes
        </p>
      </div>

      {/* Traffic Light Bar */}
      <div className="relative h-12 rounded-xl overflow-hidden flex">
        {segments.map((seg, i) => {
          const widthPct =
            ((seg.end - seg.start + 1) / (duration || 1)) * 100;
          return (
            <motion.div
              key={i}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: i * 0.02, duration: 0.3 }}
              className={`h-full cursor-pointer transition-all hover:brightness-125 relative group`}
              style={{
                width: `${widthPct}%`,
                backgroundColor: seg.color,
                opacity: seg.label === "Red" ? 0.9 : seg.label === "Yellow" ? 0.8 : 0.75,
              }}
              onClick={() => handleSegmentClick(seg)}
            >
              {/* Hover glow for red segments */}
              {seg.label === "Red" && (
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-red-500/30 dead-air-pulse" />
              )}
            </motion.div>
          );
        })}

        {/* Playhead */}
        <div
          className="absolute top-0 h-full w-0.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)] z-10 pointer-events-none"
          style={{ left: `${playheadPct}%` }}
        />
      </div>

      {/* Stats line */}
      <div className="flex items-center justify-center gap-4 mt-4 text-sm font-medium">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-green-400">{stats.green}%</span>
          <span className="text-[#a1a1aa] text-xs">Green</span>
        </span>
        <span className="text-[#2a2a3a]">·</span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-yellow-500" />
          <span className="text-yellow-400">{stats.yellow}%</span>
          <span className="text-[#a1a1aa] text-xs">Yellow</span>
        </span>
        <span className="text-[#2a2a3a]">·</span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-red-400">{stats.red}%</span>
          <span className="text-[#a1a1aa] text-xs">Red</span>
        </span>
      </div>

      {/* Tooltip for red zone click */}
      <AnimatePresence>
        {tooltipData && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-red-400">
                🔴 {formatTime(tooltipData.segment.start)} –{" "}
                {formatTime(tooltipData.segment.end)}
              </span>
              <button
                onClick={() => setTooltipData(null)}
                className="text-[#a1a1aa] hover:text-white text-xs"
              >
                ✕
              </button>
            </div>
            {tooltipData.recommendation ? (
              <>
                <p className="text-sm font-medium text-[#e4e4e7]">
                  {tooltipData.recommendation.title}
                </p>
                <p className="text-xs text-[#a1a1aa] mt-1">
                  {tooltipData.recommendation.suggestion}
                </p>
              </>
            ) : (
              <p className="text-xs text-[#a1a1aa]">
                Low engagement detected in this zone. Consider adding visual variety or vocal dynamics.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
