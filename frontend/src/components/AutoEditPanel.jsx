/**
 * ═══════════════════════════════════════════════════════
 *   AutoEditPanel.jsx — Auto-Edit Suggestions (F26)
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Scissors, ZoomIn, Film, Download, Loader2 } from "lucide-react";
import { getAutoEdit } from "../utils/api";

function formatTime(s) { return `${Math.floor(s/60)}:${Math.floor(s%60).toString().padStart(2,"0")}`; }

const EDIT_ICONS = {
  cut: { icon: Scissors, color: "#ef4444", bg: "bg-red-500/10", label: "Cut" },
  zoom: { icon: ZoomIn, color: "#3b82f6", bg: "bg-blue-500/10", label: "Zoom" },
  broll: { icon: Film, color: "#f97316", bg: "bg-orange-500/10", label: "B-Roll" },
};

export default function AutoEditPanel({ videoId, duration = 0 }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!videoId) return;
    setLoading(true);
    getAutoEdit(videoId)
      .then(setData)
      .catch(() => setError("Auto-edit data unavailable"))
      .finally(() => setLoading(false));
  }, [videoId]);

  const suggestions = data?.edit_suggestions || [];

  if (loading) {
    return <div className="glass-card p-8 flex items-center justify-center"><Loader2 className="w-6 h-6 text-accent animate-spin" /></div>;
  }
  if (error || !suggestions.length) {
    return (
      <div className="glass-card p-6 text-center">
        <Scissors className="w-8 h-8 mx-auto mb-3 text-accent/30" />
        <p className="text-sm text-[#a1a1aa]">{error || "No auto-edit suggestions available"}</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#e4e4e7] flex items-center gap-2">
          <Scissors className="w-4 h-4 text-accent" /> Auto-Edit Suggestions
        </h3>
        <div className="flex items-center gap-2">
          {data?.estimated_improvement && (
            <span className="text-[10px] px-2 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
              {data.estimated_improvement}
            </span>
          )}
        </div>
      </div>

      {/* Visual edit timeline */}
      <div className="relative h-10 rounded-lg bg-[#0f0f14] border border-[#2a2a3a] overflow-hidden">
        {suggestions.map((s, i) => {
          const config = EDIT_ICONS[s.type] || EDIT_ICONS.cut;
          const leftPct = (s.timestamp / (duration || 1)) * 100;
          const widthPct = s.end_timestamp ? ((s.end_timestamp - s.timestamp) / (duration || 1)) * 100 : 2;
          const Icon = config.icon;

          return s.type === "broll" ? (
            <div
              key={i}
              className="absolute top-0 h-full opacity-30 rounded"
              style={{ left: `${leftPct}%`, width: `${widthPct}%`, backgroundColor: config.color }}
              title={s.description}
            />
          ) : (
            <div
              key={i}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10"
              style={{ left: `${leftPct}%` }}
              title={s.description}
            >
              <div className={`w-5 h-5 rounded-full ${config.bg} flex items-center justify-center border`} style={{ borderColor: config.color + "40" }}>
                <Icon className="w-2.5 h-2.5" style={{ color: config.color }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-[10px]">
        {Object.entries(EDIT_ICONS).map(([key, config]) => (
          <span key={key} className="flex items-center gap-1">
            <config.icon className="w-3 h-3" style={{ color: config.color }} />
            <span className="text-[#a1a1aa]">{config.label}</span>
          </span>
        ))}
      </div>

      {/* Suggestion cards */}
      <div className="space-y-2 max-h-[300px] overflow-y-auto">
        {suggestions.map((s, i) => {
          const config = EDIT_ICONS[s.type] || EDIT_ICONS.cut;
          const Icon = config.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start gap-3 p-3 rounded-xl bg-[#0f0f14] border border-[#2a2a3a]"
            >
              <div className={`w-7 h-7 rounded-lg ${config.bg} flex items-center justify-center shrink-0`}>
                <Icon className="w-3.5 h-3.5" style={{ color: config.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[10px] font-mono text-[#a1a1aa]">
                    {formatTime(s.timestamp)}
                    {s.end_timestamp && s.end_timestamp !== s.timestamp && ` – ${formatTime(s.end_timestamp)}`}
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded" style={{ backgroundColor: config.color + "15", color: config.color }}>
                    {config.label}
                  </span>
                </div>
                <p className="text-xs text-[#e4e4e7]">{s.description}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Export button */}
      {data?.edl_download_url && (
        <a
          href={`http://localhost:8000${data.edl_download_url}`}
          download
          className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-accent/10 hover:bg-accent/20 text-accent text-sm font-medium transition-colors"
        >
          <Download className="w-4 h-4" />
          Export .EDL for Premiere / DaVinci
        </a>
      )}
    </motion.div>
  );
}
