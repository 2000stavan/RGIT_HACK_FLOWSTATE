/**
 * ═══════════════════════════════════════════════════════════════
 *   ViralScoreCard.jsx — Before/After Viral Score Comparison
 *   Shows animated score gauges and factor breakdown
 * ═══════════════════════════════════════════════════════════════
 */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2, ArrowUp, AlertTriangle, CheckCircle2 } from "lucide-react";
import { getViralComparison } from "../utils/api";

const FACTOR_LABELS = {
  excitement: "Excitement Level",
  hook_strength: "Hook Strength",
  pacing: "Pacing Quality",
  highlight_density: "Highlight Density",
  consistency: "Energy Consistency",
  cleanliness: "Content Cleanliness",
};

const FACTOR_COLORS = {
  excitement: "#a855f7",
  hook_strength: "#f97316",
  pacing: "#3b82f6",
  highlight_density: "#10b981",
  consistency: "#eab308",
  cleanliness: "#06b6d4",
};

export default function ViralScoreCard({ videoId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!videoId) return;
    setLoading(true);
    getViralComparison(videoId)
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [videoId]);

  if (loading) {
    return (
      <div className="glass-card p-12 text-center">
        <Loader2 className="w-8 h-8 text-accent animate-spin mx-auto mb-3" />
        <p className="text-sm text-[#a1a1aa]">Calculating viral potential...</p>
      </div>
    );
  }

  if (!data?.before_score || !data?.after_score) return null;

  const { before_score, after_score } = data;
  const delta = after_score.score - before_score.score;

  return (
    <div className="space-y-5">
      {/* Score Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Before Score */}
        <ScoreGauge
          label="Current Score"
          score={before_score.score}
          color="#ef4444"
          subtitle="Before recommendations"
          delay={0}
        />

        {/* Delta */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6 flex flex-col items-center justify-center"
        >
          <div className="flex items-center gap-2 mb-2">
            <ArrowUp className="w-6 h-6 text-green-400" />
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-4xl font-bold text-green-400 tabular-nums"
            >
              +{delta}
            </motion.span>
          </div>
          <p className="text-xs text-[#a1a1aa]">Points improvement</p>
          <p className="text-[10px] text-[#71717a] mt-1">
            {after_score.improvements_applied || 0} fixes applied
          </p>
        </motion.div>

        {/* After Score */}
        <ScoreGauge
          label="Projected Score"
          score={after_score.score}
          color="#22c55e"
          subtitle="After recommendations"
          delay={0.2}
        />
      </div>

      {/* Factor Breakdown */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-[#e4e4e7] mb-4">📊 Factor Breakdown</h3>
        <div className="space-y-3">
          {Object.entries(before_score.breakdown || {}).map(([key, before], i) => {
            const after = after_score.breakdown?.[key];
            const label = FACTOR_LABELS[key] || key;
            const color = FACTOR_COLORS[key] || "#a1a1aa";
            const improvement = after ? (after.contribution - before.contribution) : 0;

            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-[#a1a1aa]">{label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#71717a] tabular-nums">{before.contribution.toFixed(1)}</span>
                    {improvement > 0.5 && (
                      <span className="text-[10px] text-green-400 tabular-nums">+{improvement.toFixed(1)}</span>
                    )}
                    <span className="text-xs font-semibold tabular-nums" style={{ color }}>
                      {after ? after.contribution.toFixed(1) : before.contribution.toFixed(1)}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 bg-[#1a1a2e] rounded-full overflow-hidden relative">
                  {/* Before bar (dimmed) */}
                  <div
                    className="h-full rounded-full absolute inset-y-0 left-0 opacity-30"
                    style={{ width: `${before.contribution * 4}%`, background: color }}
                  />
                  {/* After bar */}
                  <motion.div
                    className="h-full rounded-full relative z-10"
                    style={{ background: color }}
                    initial={{ width: `${before.contribution * 4}%` }}
                    animate={{ width: `${(after?.contribution || before.contribution) * 4}%` }}
                    transition={{ duration: 0.8, delay: 0.5 + i * 0.1 }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Penalties */}
      {before_score.penalties?.length > 0 && (
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-[#e4e4e7] mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-400" />
            Current Penalties
          </h3>
          <div className="space-y-2">
            {before_score.penalties.map((penalty, i) => (
              <div key={i} className="flex items-start gap-2 text-xs">
                <span className="text-orange-400 mt-0.5">•</span>
                <span className="text-[#a1a1aa]">{penalty}</span>
              </div>
            ))}
          </div>
          {before_score.penalties.length > 0 && after_score.penalties?.length === 0 && (
            <div className="flex items-center gap-2 mt-3 text-xs text-green-400 bg-green-500/10 px-3 py-2 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
              All penalties resolved after applying recommendations
            </div>
          )}
        </div>
      )}
    </div>
  );
}


function ScoreGauge({ label, score, color, subtitle, delay = 0 }) {
  const circumference = 2 * Math.PI * 42;
  const offset = circumference - (score / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-card p-6 flex flex-col items-center"
    >
      <p className="text-xs text-[#a1a1aa] mb-3">{label}</p>
      <div className="relative w-28 h-28 mb-3">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" fill="none" stroke="#1a1a2e" strokeWidth="6" />
          <motion.circle
            cx="50" cy="50" r="42" fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, delay: delay + 0.3, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay + 0.5 }}
            className="text-2xl font-bold tabular-nums"
            style={{ color }}
          >
            {score}
          </motion.span>
        </div>
      </div>
      <p className="text-[10px] text-[#71717a]">{subtitle}</p>
    </motion.div>
  );
}
