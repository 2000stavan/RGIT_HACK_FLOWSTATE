/**
 * ═══════════════════════════════════════════════════════
 *   ContentVitalsDashboard.jsx — Premium Tri-Layer Dashboard
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 */

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { Activity, Sparkles, Layers } from "lucide-react";

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function getScoreColor(score) {
  if (score <= 30) return "#ef4444";
  if (score <= 50) return "#f97316";
  if (score <= 70) return "#eab308";
  if (score <= 85) return "#84cc16";
  return "#22c55e";
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const data = payload[0]?.payload;
  if (!data) return null;

  return (
    <div className="bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 shadow-xl text-xs">
      <p className="font-mono text-[#e4e4e7] mb-1">{formatTime(data.timestamp)}</p>
      <p className="text-indigo-400">Audio: {data.audio_pulse?.toFixed(2)}</p>
      <p className="text-cyan-400">Visual: {data.visual_pulse?.toFixed(2)}</p>
      <p style={{ color: getScoreColor(data.excitement_index) }}>
        Score: {data.excitement_index}
      </p>
    </div>
  );
};

export default function ContentVitalsDashboard({
  analysisResult,
  currentTime = 0,
}) {
  const { attention_frames = [], audio_frames = [], visual_frames = [] } =
    analysisResult || {};

  const chartData = useMemo(() => {
    return attention_frames.map((f) => ({
      timestamp: f.timestamp,
      audio_pulse: f.audio_pulse ?? 0,
      visual_pulse: f.visual_pulse ?? 0,
      excitement_index: f.excitement_index ?? 0,
    }));
  }, [attention_frames]);

  // Current frame data for side panel
  const idx = Math.floor(currentTime);
  const currentAttention = attention_frames[idx];
  const currentAudio = audio_frames[idx];
  const currentVisual = visual_frames[idx];

  if (!chartData.length) {
    return (
      <div className="glass-card p-4">
        <div className="skeleton h-64 w-full" />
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
          <Layers className="w-4 h-4 text-accent" />
          Content Vitals Dashboard
        </h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5">
        {/* ─── LEFT: Tri-Layer Charts ─── */}
        <div className="space-y-4">
          {/* Layer 1: Heartbeat Pulses */}
          <div className="rounded-xl bg-[#0f0f14] p-3 border border-[#2a2a3a]/50">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-3 h-3 text-accent" />
              <span className="text-[10px] text-[#a1a1aa] uppercase tracking-wider font-semibold">
                Heartbeat
              </span>
              <span className="text-[10px] text-indigo-400 ml-auto">Audio</span>
              <span className="text-[10px] text-cyan-400">Visual</span>
            </div>
            <div className="h-24">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="vitals-audio" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="vitals-visual" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <YAxis domain={[0, 1]} tick={false} axisLine={false} width={0} />
                  <XAxis dataKey="timestamp" tick={false} axisLine={false} height={0} />
                  <Area type="monotone" dataKey="audio_pulse" stroke="#6366f1" strokeWidth={1.5} fill="url(#vitals-audio)" dot={false} />
                  <Area type="monotone" dataKey="visual_pulse" stroke="#06b6d4" strokeWidth={1.5} fill="url(#vitals-visual)" dot={false} />
                  <ReferenceLine x={currentTime} stroke="#fff" strokeWidth={1} strokeDasharray="2 2" />
                  <Tooltip content={<CustomTooltip />} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Layer 2: Heatmap Color Bar */}
          <div className="rounded-xl bg-[#0f0f14] p-3 border border-[#2a2a3a]/50">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-3 h-3 text-accent" />
              <span className="text-[10px] text-[#a1a1aa] uppercase tracking-wider font-semibold">
                Excitement Heatmap
              </span>
            </div>
            <div className="relative h-6 rounded-lg overflow-hidden">
              <svg width="100%" height="100%" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="vitals-heat" x1="0" x2="1" y1="0" y2="0">
                    {chartData.map((d, i) => (
                      <stop
                        key={i}
                        offset={`${(i / Math.max(chartData.length - 1, 1)) * 100}%`}
                        stopColor={getScoreColor(d.excitement_index)}
                      />
                    ))}
                  </linearGradient>
                </defs>
                <rect x="0" y="0" width="100%" height="100%" fill="url(#vitals-heat)" rx="6" />
              </svg>
              {/* Playhead */}
              <div
                className="absolute top-0 h-full w-0.5 bg-white shadow-[0_0_6px_rgba(255,255,255,0.5)] pointer-events-none"
                style={{ left: `${(currentTime / (analysisResult?.duration || 1)) * 100}%` }}
              />
            </div>
          </div>

          {/* Layer 3: Excitement Line Chart */}
          <div className="rounded-xl bg-[#0f0f14] p-3 border border-[#2a2a3a]/50">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-3 h-3 text-accent" />
              <span className="text-[10px] text-[#a1a1aa] uppercase tracking-wider font-semibold">
                Excitement Curve
              </span>
            </div>
            <div className="h-20">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="vitals-exc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <YAxis domain={[0, 100]} tick={false} axisLine={false} width={0} />
                  <XAxis dataKey="timestamp" tick={false} axisLine={false} height={0} />
                  <Area type="monotone" dataKey="excitement_index" stroke="#6366f1" strokeWidth={2} fill="url(#vitals-exc)" dot={false} />
                  <ReferenceLine x={currentTime} stroke="#fff" strokeWidth={1} strokeDasharray="2 2" />
                  <Tooltip content={<CustomTooltip />} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* ─── RIGHT: Live Stats Panel ─── */}
        <div className="space-y-3">
          <div className="rounded-xl bg-[#0f0f14] p-4 border border-[#2a2a3a]/50 backdrop-blur-lg">
            <span className="text-[10px] text-[#a1a1aa] uppercase tracking-wider font-semibold mb-3 block">
              Live @ {formatTime(currentTime)}
            </span>

            {currentAttention ? (
              <div className="space-y-4">
                {/* Excitement */}
                <div className="text-center">
                  <span className="text-3xl font-bold tabular-nums" style={{
                    color: getScoreColor(currentAttention.excitement_index)
                  }}>
                    {currentAttention.excitement_index}
                  </span>
                  <span className="text-[10px] text-[#a1a1aa] block">Excitement</span>
                </div>

                <div className="border-t border-[#2a2a3a] my-2" />

                {/* Audio Energy */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#a1a1aa]">Audio Energy</span>
                    <span className="text-indigo-400 font-mono tabular-nums">
                      {(currentAttention.audio_pulse || 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#252532] rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full transition-all duration-200"
                      style={{ width: `${(currentAttention.audio_pulse || 0) * 100}%` }} />
                  </div>
                </div>

                {/* Visual Activity */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#a1a1aa]">Visual Activity</span>
                    <span className="text-cyan-400 font-mono tabular-nums">
                      {(currentAttention.visual_pulse || 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#252532] rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-500 rounded-full transition-all duration-200"
                      style={{ width: `${(currentAttention.visual_pulse || 0) * 100}%` }} />
                  </div>
                </div>

                {/* Segment */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#a1a1aa]">Segment</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                    currentAttention.segment_type === "dead_air"
                      ? "bg-red-500/15 text-red-400" : "bg-green-500/15 text-green-400"
                  }`}>
                    {currentAttention.segment_type === "dead_air" ? "Dead Air" : "Highlight"}
                  </span>
                </div>

                {/* Smells */}
                {currentAttention.content_smells?.length > 0 && (
                  <div>
                    <span className="text-xs text-[#a1a1aa] block mb-1">Smells</span>
                    <div className="flex flex-wrap gap-1">
                      {currentAttention.content_smells.map((s, i) => (
                        <span key={i} className="px-1.5 py-0.5 rounded text-[9px] bg-red-500/10 text-red-400">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Mismatch */}
                {currentAttention.mismatch && (
                  <div className="text-[10px] text-orange-400 bg-orange-500/10 px-2 py-1 rounded">
                    ⚠ Mismatch
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-[#a1a1aa]">No data for this timestamp</p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
