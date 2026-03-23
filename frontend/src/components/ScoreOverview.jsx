/**
 * ═══════════════════════════════════════════════════════
 *   ScoreOverview.jsx — Overall Analysis Summary Card
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 */

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Clock, Lightbulb, Zap } from "lucide-react";

function getScoreColor(score) {
  if (score < 40) return "#ef4444";
  if (score <= 70) return "#eab308";
  return "#22c55e";
}

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function ScoreOverview({ analysisResult }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  const {
    overall_score = 0,
    highlight_percentage = 0,
    dead_air_percentage = 0,
    duration = 0,
    recommendations = [],
  } = analysisResult || {};

  // Animate the score on mount
  useEffect(() => {
    let start = 0;
    const end = overall_score;
    const step = Math.max(1, Math.floor(end / 40));
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setAnimatedScore(end);
        clearInterval(timer);
      } else {
        setAnimatedScore(start);
      }
    }, 25);
    return () => clearInterval(timer);
  }, [overall_score]);

  const scoreColor = getScoreColor(overall_score);
  const circumference = 2 * Math.PI * 45; // radius = 45
  const dashOffset = circumference - (circumference * animatedScore) / 100;

  const fixCount = recommendations.filter((r) => r.type === "fix").length;
  const strengthCount = recommendations.filter((r) => r.type === "strength").length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="glass-card p-5 flex flex-col h-full"
    >
      {/* Score Gauge */}
      <div className="flex items-center justify-center mb-4">
        <div className="relative w-28 h-28">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            {/* Background ring */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#252532"
              strokeWidth="8"
            />
            {/* Score ring */}
            <motion.circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke={scoreColor}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              style={{
                filter: `drop-shadow(0 0 6px ${scoreColor}66)`,
              }}
            />
          </svg>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className="text-3xl font-bold tabular-nums"
              style={{ color: scoreColor }}
            >
              {animatedScore}
            </span>
            <span className="text-[10px] text-[#a1a1aa] uppercase tracking-wider">
              Score
            </span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-3 flex-1">
        {/* Highlight */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-[#a1a1aa] flex items-center gap-1.5">
              <TrendingUp className="w-3 h-3 text-green-400" />
              Highlight
            </span>
            <span className="font-semibold text-green-400 tabular-nums">
              {highlight_percentage.toFixed(0)}%
            </span>
          </div>
          <div className="h-1.5 bg-[#252532] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${highlight_percentage}%` }}
              transition={{ duration: 0.8, delay: 0.3 }}
            />
          </div>
        </div>

        {/* Dead Air */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-[#a1a1aa] flex items-center gap-1.5">
              <TrendingDown className="w-3 h-3 text-red-400" />
              Dead Air
            </span>
            <span className="font-semibold text-red-400 tabular-nums">
              {dead_air_percentage.toFixed(0)}%
            </span>
          </div>
          <div className="h-1.5 bg-[#252532] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-red-500 to-rose-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${dead_air_percentage}%` }}
              transition={{ duration: 0.8, delay: 0.4 }}
            />
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#2a2a3a] my-2" />

        {/* Duration */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#a1a1aa] flex items-center gap-1.5">
            <Clock className="w-3 h-3" />
            Duration
          </span>
          <span className="font-mono text-[#e4e4e7]">
            {formatDuration(duration)}
          </span>
        </div>

        {/* Recommendations */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#a1a1aa] flex items-center gap-1.5">
            <Lightbulb className="w-3 h-3" />
            Suggestions
          </span>
          <span className="text-[#e4e4e7]">
            <span className="text-red-400 font-semibold">{fixCount}</span>
            {" fixes · "}
            <span className="text-green-400 font-semibold">{strengthCount}</span>
            {" strengths"}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
