/**
 * ═══════════════════════════════════════════════════════
 *   DrillDownPanel.jsx — Per-Second Breakdown Drawer
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 */

import { motion, AnimatePresence } from "framer-motion";
import { X, Volume2, Eye, Zap, MessageSquare, AlertTriangle } from "lucide-react";

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function MetricBar({ label, value, maxValue = 1, color, icon: Icon, unit = "" }) {
  const pct = Math.min((value / maxValue) * 100, 100);
  const isHealthy = pct > 50;
  const barColor = color || (isHealthy ? "#22c55e" : "#ef4444");

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[#a1a1aa] text-xs flex items-center gap-1.5">
          {Icon && <Icon className="w-3 h-3" />}
          {label}
        </span>
        <span className="text-xs font-mono tabular-nums" style={{ color: barColor }}>
          {typeof value === "number" ? value.toFixed(2) : value}
          {unit}
        </span>
      </div>
      <div className="h-1.5 bg-[#252532] rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}

export default function DrillDownPanel({
  audioFrame,
  visualFrame,
  attentionFrame,
  timestamp = 0,
  isOpen = false,
  onClose,
}) {
  if (!attentionFrame) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: "100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed right-0 top-0 h-full w-[380px] bg-surface border-l border-border z-50 overflow-y-auto shadow-2xl shadow-black/50"
        >
          {/* Header */}
          <div className="sticky top-0 bg-surface/95 backdrop-blur-sm border-b border-border p-4 flex items-center justify-between z-10">
            <div>
              <h3 className="text-sm font-semibold text-[#e4e4e7]">
                Frame Breakdown
              </h3>
              <span className="text-xs font-mono text-accent tabular-nums">
                {formatTime(timestamp)}
              </span>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-surface-hover hover:bg-[#2a2a3a] flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4 text-[#a1a1aa]" />
            </button>
          </div>

          <div className="p-4 space-y-5">
            {/* ─── FUSED METRICS ─── */}
            <div>
              <h4 className="text-[10px] uppercase tracking-widest text-accent mb-3 font-semibold">
                ⚡ Attention
              </h4>
              <div className="space-y-3">
                {/* Excitement gauge */}
                <div className="text-center p-4 rounded-xl bg-[#0f0f14]">
                  <div className="relative w-20 h-20 mx-auto mb-2">
                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="#252532" strokeWidth="6" />
                      <circle
                        cx="50" cy="50" r="42" fill="none"
                        stroke={
                          attentionFrame.excitement_index > 70 ? "#22c55e" :
                          attentionFrame.excitement_index > 40 ? "#eab308" : "#ef4444"
                        }
                        strokeWidth="6" strokeLinecap="round"
                        strokeDasharray={`${(attentionFrame.excitement_index / 100) * 264} 264`}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold tabular-nums" style={{
                        color: attentionFrame.excitement_index > 70 ? "#22c55e" :
                               attentionFrame.excitement_index > 40 ? "#eab308" : "#ef4444"
                      }}>
                        {attentionFrame.excitement_index}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] text-[#a1a1aa] uppercase tracking-wider">
                    Excitement Index
                  </span>
                </div>

                {/* Segment badge */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#a1a1aa]">Segment Type</span>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                    attentionFrame.segment_type === "dead_air"
                      ? "bg-red-500/15 text-red-400"
                      : "bg-green-500/15 text-green-400"
                  }`}>
                    {attentionFrame.segment_type === "dead_air" ? "💀 Dead Air" : "✨ Highlight"}
                  </span>
                </div>

                {/* Mismatch */}
                {attentionFrame.mismatch && (
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-orange-500/10 border border-orange-500/20 text-xs text-orange-400">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Audio/Visual Mismatch
                  </div>
                )}

                {/* Content smells */}
                {attentionFrame.content_smells?.length > 0 && (
                  <div>
                    <span className="text-xs text-[#a1a1aa] mb-1 block">Content Smells</span>
                    <div className="flex flex-wrap gap-1">
                      {attentionFrame.content_smells.map((smell, i) => (
                        <span key={i} className="px-2 py-0.5 rounded text-[10px] bg-red-500/10 text-red-400 border border-red-500/20">
                          {smell}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ─── AUDIO METRICS ─── */}
            {audioFrame && (
              <div>
                <h4 className="text-[10px] uppercase tracking-widest text-indigo-400 mb-3 font-semibold">
                  🎵 Audio
                </h4>
                <div className="space-y-3">
                  <MetricBar label="Energy" value={audioFrame.energy || 0} color="#6366f1" icon={Volume2} />
                  <MetricBar label="Pitch Mean" value={audioFrame.pitch_mean || 0} maxValue={400} color="#818cf8" unit=" Hz" />
                  <MetricBar label="Pitch Variance" value={audioFrame.pitch_var || 0} maxValue={100} color="#a78bfa" unit=" Hz" />
                  <MetricBar label="Speech Pace" value={audioFrame.speech_pace || 0} maxValue={6} color="#c4b5fd" unit=" w/s" />

                  {audioFrame.semantic_novelty !== undefined && (
                    <MetricBar label="Semantic Novelty" value={audioFrame.semantic_novelty || 0} color="#8b5cf6" />
                  )}

                  {/* Silence badge */}
                  {audioFrame.is_silence && (
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-red-500/10 text-xs text-red-400">
                      🔇 Silence Detected
                    </div>
                  )}

                  {/* Transcript */}
                  {audioFrame.transcript && (
                    <div className="p-3 rounded-lg bg-[#0f0f14] border border-[#2a2a3a]">
                      <div className="flex items-center gap-1.5 mb-1">
                        <MessageSquare className="w-3 h-3 text-[#a1a1aa]" />
                        <span className="text-[10px] text-[#a1a1aa] uppercase tracking-wider">Transcript</span>
                      </div>
                      <p className="text-xs text-[#e4e4e7] italic leading-relaxed">
                        "{audioFrame.transcript}"
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ─── VISUAL METRICS ─── */}
            {visualFrame && (
              <div>
                <h4 className="text-[10px] uppercase tracking-widest text-cyan-400 mb-3 font-semibold">
                  👁️ Visual
                </h4>
                <div className="space-y-3">
                  <MetricBar label="Motion Density" value={visualFrame.motion_density || 0} color="#06b6d4" icon={Eye} />
                  <MetricBar label="Visual Complexity" value={visualFrame.visual_complexity || 0} color="#22d3ee" />

                  {/* Scene change badge */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#a1a1aa]">Scene Change</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                      visualFrame.scene_change
                        ? "bg-cyan-500/15 text-cyan-400"
                        : "bg-[#252532] text-[#a1a1aa]"
                    }`}>
                      {visualFrame.scene_change ? "✂️ Cut" : "No cut"}
                    </span>
                  </div>

                  {/* Dominant color */}
                  {visualFrame.dominant_color && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#a1a1aa]">Dominant Color</span>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-5 h-5 rounded border border-[#2a2a3a]"
                          style={{ backgroundColor: visualFrame.dominant_color }}
                        />
                        <span className="text-[10px] font-mono text-[#a1a1aa]">
                          {visualFrame.dominant_color}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
