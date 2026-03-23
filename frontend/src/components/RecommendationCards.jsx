/**
 * ═══════════════════════════════════════════════════════
 *   RecommendationCards.jsx — Timestamped Suggestion Cards
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 *
 *   Scrollable list of action cards with severity borders,
 *   collapsible "Why?" sections, and click-to-seek.
 */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  AlertCircle,
  Info,
  Star,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Scissors,
  Lightbulb,
  Shuffle,
} from "lucide-react";

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function getSeverityStyle(type, severity) {
  if (type === "strength") {
    return {
      border: "border-l-green-500",
      badge: "bg-green-500/15 text-green-400",
      badgeLabel: "⭐ Strength",
      icon: <Star className="w-4 h-4 text-green-400" />,
      glowHover: "hover:shadow-green-500/5",
    };
  }
  if (type === "restructure") {
    return {
      border: "border-l-blue-500",
      badge: "bg-blue-500/15 text-blue-400",
      badgeLabel: "↻ Restructure",
      icon: <Shuffle className="w-4 h-4 text-blue-400" />,
      glowHover: "hover:shadow-blue-500/5",
    };
  }
  if (severity === "critical") {
    return {
      border: "border-l-red-500",
      badge: "bg-red-500/15 text-red-400",
      badgeLabel: "Critical",
      icon: <AlertCircle className="w-4 h-4 text-red-400" />,
      glowHover: "hover:shadow-red-500/5",
    };
  }
  if (severity === "warning") {
    return {
      border: "border-l-yellow-500",
      badge: "bg-yellow-500/15 text-yellow-400",
      badgeLabel: "Warning",
      icon: <AlertTriangle className="w-4 h-4 text-yellow-400" />,
      glowHover: "hover:shadow-yellow-500/5",
    };
  }
  return {
    border: "border-l-blue-500",
    badge: "bg-blue-500/15 text-blue-400",
    badgeLabel: "Info",
    icon: <Info className="w-4 h-4 text-blue-400" />,
    glowHover: "hover:shadow-blue-500/5",
  };
}

function RecCard({ rec, index, onSeek }) {
  const [expanded, setExpanded] = useState(false);
  const style = getSeverityStyle(rec.type, rec.severity);

  const timeRange =
    rec.end_timestamp && rec.end_timestamp !== rec.timestamp
      ? `${formatTime(rec.timestamp)} – ${formatTime(rec.end_timestamp)}`
      : formatTime(rec.timestamp);

  return (
    <motion.div
      initial={{ opacity: 0, x: -15 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.3 }}
      whileHover={{ scale: 1.02, y: -2 }}
      onClick={() => onSeek?.(rec.timestamp)}
      className={`group p-4 rounded-xl border border-[#2a2a3a] border-l-4 ${style.border} 
        bg-surface hover:bg-surface-hover cursor-pointer transition-all duration-200 
        shadow-lg shadow-black/10 ${style.glowHover} hover:shadow-xl`}
    >
      {/* Top row: timestamp + severity badge */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {style.icon}
          <span className="text-xs font-mono text-[#a1a1aa] tabular-nums">
            {timeRange}
          </span>
        </div>
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${style.badge}`}>
          {style.badgeLabel}
        </span>
      </div>

      {/* Title */}
      <h4 className="text-sm font-semibold text-[#e4e4e7] mb-1 group-hover:text-white transition-colors">
        {rec.title}
      </h4>

      {/* Suggestion */}
      <p className="text-xs text-[#a1a1aa] leading-relaxed">
        {rec.suggestion}
      </p>

      {/* "Why?" collapsible */}
      {rec.explanation && (
        <div className="mt-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            className="flex items-center gap-1 text-[10px] text-accent hover:text-indigo-300 transition-colors font-medium"
          >
            {expanded ? (
              <ChevronUp className="w-3 h-3" />
            ) : (
              <ChevronDown className="w-3 h-3" />
            )}
            {expanded ? "Hide details" : "Why?"}
          </button>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <p className="text-[11px] text-[#a1a1aa]/80 mt-2 pl-3 border-l-2 border-[#2a2a3a] leading-relaxed italic">
                  {rec.explanation}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Seek indicator on hover */}
      <div className="flex items-center gap-1 mt-2 text-[10px] text-accent/0 group-hover:text-accent/60 transition-all duration-200">
        <ArrowRight className="w-3 h-3" />
        <span>Click to jump to {formatTime(rec.timestamp)}</span>
      </div>
    </motion.div>
  );
}

export default function RecommendationCards({ recommendations = [], onSeek }) {
  const [filter, setFilter] = useState("all"); // all | fix | strength | restructure

  const filtered =
    filter === "all"
      ? recommendations
      : recommendations.filter((r) => r.type === filter);

  const fixCount = recommendations.filter((r) => r.type === "fix").length;
  const strengthCount = recommendations.filter((r) => r.type === "strength").length;
  const restructureCount = recommendations.filter((r) => r.type === "restructure").length;

  if (!recommendations.length) {
    return (
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-[#e4e4e7] mb-3 flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-accent" />
          Recommendations
        </h3>
        <p className="text-sm text-[#a1a1aa] text-center py-8">
          No recommendations yet. Upload a video to get started.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="glass-card p-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-[#e4e4e7] flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-accent" />
          Recommendations
          <span className="text-[10px] text-[#a1a1aa] font-normal ml-1">
            ({recommendations.length})
          </span>
        </h3>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 mb-4 p-0.5 bg-[#0f0f14] rounded-lg w-fit">
        {[
          { key: "all", label: "All", count: recommendations.length },
          { key: "fix", label: "Fixes", count: fixCount },
          { key: "strength", label: "Strengths", count: strengthCount },
          ...(restructureCount > 0
            ? [{ key: "restructure", label: "Restructure", count: restructureCount }]
            : []),
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-2.5 py-1 rounded-md text-[10px] font-medium transition-all ${
              filter === tab.key
                ? "bg-accent/15 text-accent"
                : "text-[#a1a1aa] hover:text-[#e4e4e7]"
            }`}
          >
            {tab.label}
            <span className="ml-1 opacity-60">{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Card list */}
      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
        <AnimatePresence mode="popLayout">
          {filtered.map((rec, i) => (
            <RecCard key={`${rec.timestamp}-${rec.title}-${i}`} rec={rec} index={i} onSeek={onSeek} />
          ))}
        </AnimatePresence>

        {filtered.length === 0 && (
          <p className="text-sm text-[#a1a1aa] text-center py-6">
            No {filter} recommendations found.
          </p>
        )}
      </div>
    </motion.div>
  );
}
