/**
 * ═══════════════════════════════════════════════════════════════
 *   HistoryPanel.jsx — Upload History Timeline & Stats
 *   Shows past uploads, score trends, and common issues
 * ═══════════════════════════════════════════════════════════════
 */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { History, TrendingUp, TrendingDown, AlertCircle, Loader2, BarChart3 } from "lucide-react";
import { getHistorySummary } from "../utils/api";

const ISSUE_LABELS = {
  weak_hook: "Weak Hook",
  dead_air: "Dead Air",
  low_pacing: "Low Pacing",
  low_energy: "Low Energy",
  poor_consistency: "Poor Consistency",
  too_short: "Too Short",
};

const ISSUE_COLORS = {
  weak_hook: "bg-red-500/20 text-red-400 border-red-500/30",
  dead_air: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  low_pacing: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  low_energy: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  poor_consistency: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  too_short: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
};

export default function HistoryPanel() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    getHistorySummary()
      .then(setSummary)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <History className="w-4 h-4 text-accent" />
          <h3 className="text-sm font-semibold text-[#e4e4e7]">Upload History</h3>
        </div>
        <div className="flex items-center justify-center py-6">
          <Loader2 className="w-6 h-6 text-accent animate-spin" />
        </div>
      </div>
    );
  }

  if (!summary || summary.total_uploads === 0) {
    return (
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
            <History className="w-4 h-4 text-accent" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#e4e4e7]">Upload History</h3>
            <span className="text-[10px] text-[#a1a1aa]">Track your progress over time</span>
          </div>
        </div>
        <div className="text-center py-6">
          <BarChart3 className="w-8 h-8 mx-auto mb-2 text-[#71717a]/50" />
          <p className="text-xs text-[#71717a]">No uploads yet. Analyze a video to start tracking!</p>
        </div>
      </div>
    );
  }

  const { total_uploads, avg_score, most_common_issues, score_trend } = summary;

  // Simple sparkline using CSS
  const maxScore = Math.max(...score_trend.map((s) => s.score), 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
          <History className="w-4 h-4 text-accent" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[#e4e4e7]">Upload History</h3>
          <span className="text-[10px] text-[#a1a1aa]">
            {total_uploads} video{total_uploads !== 1 ? "s" : ""} analyzed
          </span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="p-3 rounded-xl bg-[#0f0f14] border border-[#2a2a3a]">
          <span className="text-[10px] text-[#71717a] uppercase tracking-wider">Total Uploads</span>
          <p className="text-2xl font-bold text-accent mt-1">{total_uploads}</p>
        </div>
        <div className="p-3 rounded-xl bg-[#0f0f14] border border-[#2a2a3a]">
          <span className="text-[10px] text-[#71717a] uppercase tracking-wider">Avg Score</span>
          <p className="text-2xl font-bold text-[#e4e4e7] mt-1">{avg_score}<span className="text-sm text-[#71717a]">/100</span></p>
        </div>
      </div>

      {/* Score Trend Sparkline */}
      {score_trend.length > 1 && (
        <div className="mb-4">
          <span className="text-[10px] text-[#71717a] uppercase tracking-wider block mb-2">Score Trend</span>
          <div className="flex items-end gap-1 h-12">
            {score_trend.slice().reverse().map((s, i) => {
              const height = Math.max((s.score / maxScore) * 100, 8);
              const color = s.score >= 60 ? "bg-emerald-500" : s.score >= 40 ? "bg-yellow-500" : "bg-red-500";
              return (
                <div
                  key={i}
                  className="flex-1 group relative"
                  title={`${s.title}: ${s.score}/100`}
                >
                  <div
                    className={`w-full rounded-t ${color}/60 hover:${color} transition-colors`}
                    style={{ height: `${height}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-[9px] text-[#71717a]">Oldest</span>
            <span className="text-[9px] text-[#71717a]">Latest</span>
          </div>
        </div>
      )}

      {/* Most Common Issues */}
      {most_common_issues.length > 0 && (
        <div>
          <span className="text-[10px] text-[#71717a] uppercase tracking-wider block mb-2">Recurring Issues</span>
          <div className="space-y-1.5">
            {most_common_issues.map((item) => {
              const colorClass = ISSUE_COLORS[item.issue] || "bg-gray-500/20 text-gray-400 border-gray-500/30";
              return (
                <div key={item.issue} className="flex items-center gap-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${colorClass}`}>
                    {ISSUE_LABELS[item.issue] || item.issue}
                  </span>
                  <div className="flex-1 h-1.5 rounded-full bg-[#2a2a3a] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent/50"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-[#71717a] w-8 text-right">{item.percentage}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}
