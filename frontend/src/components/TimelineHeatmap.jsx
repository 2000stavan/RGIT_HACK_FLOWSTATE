/**
 * ═══════════════════════════════════════════════════════
 *   TimelineHeatmap.jsx — Color-Coded Engagement Bar
 *   OWNER: AMIT (amit/frontend)
 *   THE MOST IMPORTANT UI COMPONENT
 * ═══════════════════════════════════════════════════════
 */

import { useState, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Sparkles, ArrowRight } from "lucide-react";

/**
 * Maps excitement_index (0-100) to a color hex
 */
function getScoreColor(score) {
  if (score <= 30) return "#ef4444"; // Red
  if (score <= 50) return "#f97316"; // Orange
  if (score <= 70) return "#eab308"; // Yellow
  if (score <= 85) return "#84cc16"; // Light Green
  return "#22c55e"; // Green
}

/**
 * Interpolate between two hex colors
 */
function lerpColor(a, b, t) {
  const parse = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return [r, g, b];
  };
  const [ar, ag, ab] = parse(a);
  const [br, bg, bb] = parse(b);
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `rgb(${r},${g},${bl})`;
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function TimelineHeatmap({
  attentionFrames = [],
  duration = 0,
  currentTime = 0,
  onSeek,
  recommendations = [],
}) {
  const barRef = useRef(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const totalFrames = attentionFrames.length;

  // Generate smooth color gradient for SVG
  const gradientStops = useMemo(() => {
    if (!totalFrames) return [];
    return attentionFrames.map((frame, i) => ({
      offset: `${(i / Math.max(totalFrames - 1, 1)) * 100}%`,
      color: getScoreColor(frame.excitement_index),
    }));
  }, [attentionFrames, totalFrames]);

  // Group dead air segments for pulse animation
  const deadAirZones = useMemo(() => {
    if (!totalFrames) return [];
    const zones = [];
    let start = null;
    attentionFrames.forEach((frame, i) => {
      if (frame.segment_type === "dead_air") {
        if (start === null) start = i;
      } else {
        if (start !== null) {
          zones.push({
            startPct: (start / totalFrames) * 100,
            widthPct: ((i - start) / totalFrames) * 100,
          });
          start = null;
        }
      }
    });
    if (start !== null) {
      zones.push({
        startPct: (start / totalFrames) * 100,
        widthPct: ((totalFrames - start) / totalFrames) * 100,
      });
    }
    return zones;
  }, [attentionFrames, totalFrames]);

  // Time markers every 5 seconds
  const timeMarkers = useMemo(() => {
    if (!duration) return [];
    const markers = [];
    for (let t = 0; t <= duration; t += 5) {
      markers.push({
        time: t,
        label: formatTime(t),
        pct: (t / duration) * 100,
      });
    }
    return markers;
  }, [duration]);

  // Recommendation markers
  const recMarkers = useMemo(() => {
    if (!duration || !recommendations.length) return [];
    return recommendations.map((rec) => ({
      pct: (rec.timestamp / duration) * 100,
      type: rec.type,
      severity: rec.severity,
      title: rec.title,
    }));
  }, [recommendations, duration]);

  const handleMouseMove = useCallback(
    (e) => {
      if (!barRef.current || !totalFrames) return;
      const rect = barRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const pct = x / rect.width;
      const idx = Math.min(
        Math.max(Math.floor(pct * totalFrames), 0),
        totalFrames - 1
      );
      setHoveredIndex(idx);
      setTooltipPos({ x: e.clientX - rect.left, y: rect.top - 10 });
    },
    [totalFrames]
  );

  const handleClick = useCallback(
    (e) => {
      if (!barRef.current || !duration) return;
      const rect = barRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const pct = x / rect.width;
      const seekTime = pct * duration;
      onSeek?.(seekTime);
    },
    [duration, onSeek]
  );

  const playheadPct = duration > 0 ? (currentTime / duration) * 100 : 0;
  const hoveredFrame = hoveredIndex !== null ? attentionFrames[hoveredIndex] : null;

  if (!totalFrames) {
    return (
      <div className="glass-card p-4">
        <div className="skeleton h-10 w-full" />
        <div className="flex justify-between mt-2">
          <div className="skeleton h-3 w-8" />
          <div className="skeleton h-3 w-8" />
          <div className="skeleton h-3 w-8" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="glass-card p-4"
    >
      {/* Label */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-[#e4e4e7] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent" />
          Engagement Timeline
        </h3>
        <div className="flex items-center gap-3 text-[10px] text-[#a1a1aa]">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#ef4444]" /> Low
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#eab308]" /> Mid
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#22c55e]" /> High
          </span>
        </div>
      </div>

      {/* Heatmap Bar */}
      <div className="relative" ref={barRef}>
        {/* Main colored bar using SVG for smooth gradients */}
        <div
          className="relative h-10 rounded-lg overflow-hidden cursor-crosshair"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredIndex(null)}
          onClick={handleClick}
        >
          <svg width="100%" height="100%" preserveAspectRatio="none">
            <defs>
              <linearGradient id="heatmap-grad" x1="0" x2="1" y1="0" y2="0">
                {gradientStops.map((stop, i) => (
                  <stop key={i} offset={stop.offset} stopColor={stop.color} />
                ))}
              </linearGradient>
            </defs>
            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="url(#heatmap-grad)"
              rx="8"
            />
          </svg>

          {/* Dead Air pulse overlay */}
          {deadAirZones.map((zone, i) => (
            <div
              key={i}
              className="absolute top-0 h-full dead-air-pulse pointer-events-none"
              style={{
                left: `${zone.startPct}%`,
                width: `${zone.widthPct}%`,
                background:
                  "repeating-linear-gradient(90deg, transparent, rgba(239,68,68,0.15) 2px, transparent 4px)",
              }}
            />
          ))}

          {/* Playhead (white vertical line) */}
          <motion.div
            className="absolute top-0 h-full w-0.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)] pointer-events-none z-10"
            style={{ left: `${playheadPct}%` }}
            transition={{ duration: 0.1 }}
          />

          {/* Hover indicator */}
          {hoveredIndex !== null && (
            <div
              className="absolute top-0 h-full w-0.5 bg-white/40 pointer-events-none"
              style={{
                left: `${(hoveredIndex / totalFrames) * 100}%`,
              }}
            />
          )}
        </div>

        {/* Recommendation markers below the bar */}
        {recMarkers.map((marker, i) => (
          <div
            key={i}
            className="absolute -bottom-1 transform -translate-x-1/2"
            style={{ left: `${marker.pct}%` }}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                marker.type === "fix"
                  ? marker.severity === "critical"
                    ? "bg-red-500"
                    : "bg-yellow-500"
                  : marker.type === "strength"
                  ? "bg-green-500"
                  : "bg-blue-500"
              }`}
              title={marker.title}
            />
          </div>
        ))}

        {/* Tooltip */}
        <AnimatePresence>
          {hoveredFrame && hoveredIndex !== null && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              className="absolute z-30 pointer-events-none"
              style={{
                left: `${Math.min(
                  Math.max((hoveredIndex / totalFrames) * 100, 5),
                  95
                )}%`,
                top: "-60px",
                transform: "translateX(-50%)",
              }}
            >
              <div className="bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 shadow-xl text-xs whitespace-nowrap">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono font-semibold text-[#e4e4e7]">
                    {formatTime(hoveredFrame.timestamp)}
                  </span>
                  <span
                    className="font-bold tabular-nums"
                    style={{ color: getScoreColor(hoveredFrame.excitement_index) }}
                  >
                    {hoveredFrame.excitement_index}
                  </span>
                </div>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded ${
                    hoveredFrame.segment_type === "dead_air"
                      ? "bg-red-500/20 text-red-400"
                      : "bg-green-500/20 text-green-400"
                  }`}
                >
                  {hoveredFrame.segment_type === "dead_air"
                    ? "Dead Air"
                    : "Highlight"}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Time markers */}
      <div className="relative h-5 mt-1">
        {timeMarkers.map((marker) => (
          <span
            key={marker.time}
            className="absolute text-[10px] text-[#a1a1aa] font-mono transform -translate-x-1/2"
            style={{ left: `${marker.pct}%` }}
          >
            {marker.label}
          </span>
        ))}
      </div>

      {/* Stats strip */}
      <div className="flex items-center gap-4 mt-2 pt-2 border-t border-[#2a2a3a]">
        {(() => {
          const deadCount = attentionFrames.filter(
            (f) => f.segment_type === "dead_air"
          ).length;
          const highlightCount = totalFrames - deadCount;
          const avgScore =
            Math.round(
              attentionFrames.reduce((s, f) => s + f.excitement_index, 0) /
                totalFrames
            ) || 0;
          return (
            <>
              <span className="text-xs text-[#a1a1aa]">
                Avg Score:{" "}
                <span
                  className="font-semibold"
                  style={{ color: getScoreColor(avgScore) }}
                >
                  {avgScore}
                </span>
              </span>
              <span className="text-xs text-[#a1a1aa]">
                Highlights:{" "}
                <span className="font-semibold text-green-400">
                  {Math.round((highlightCount / totalFrames) * 100)}%
                </span>
              </span>
              <span className="text-xs text-[#a1a1aa]">
                Dead Air:{" "}
                <span className="font-semibold text-red-400">
                  {Math.round((deadCount / totalFrames) * 100)}%
                </span>
              </span>
            </>
          );
        })()}
      </div>
    </motion.div>
  );
}
