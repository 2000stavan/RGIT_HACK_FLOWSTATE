/**
 * ═══════════════════════════════════════════════════════
 *   HeartbeatOverlay.jsx — Dual-Pulse Content Heartbeat
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 *
 *   Overlays audio + visual pulse waveforms on the timeline.
 *   Highlights flatline zones (both < 0.2) and mismatch zones (diverge > 0.5).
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
  ReferenceArea,
  ReferenceLine,
} from "recharts";
import { Activity, Waves } from "lucide-react";

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const audio = payload.find((p) => p.dataKey === "audio_pulse");
  const visual = payload.find((p) => p.dataKey === "visual_pulse");

  return (
    <div className="bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 shadow-xl text-xs">
      <p className="font-mono text-[#e4e4e7] mb-1">{formatTime(label)}</p>
      {audio && (
        <p className="text-indigo-400">
          Audio: <span className="font-semibold">{audio.value?.toFixed(2)}</span>
        </p>
      )}
      {visual && (
        <p className="text-cyan-400">
          Visual: <span className="font-semibold">{visual.value?.toFixed(2)}</span>
        </p>
      )}
      {audio && visual && Math.abs(audio.value - visual.value) > 0.5 && (
        <p className="text-orange-400 mt-1 text-[10px]">⚠ Mismatch detected</p>
      )}
      {audio && visual && audio.value < 0.2 && visual.value < 0.2 && (
        <p className="text-red-400 mt-1 text-[10px]">💀 Flatline zone</p>
      )}
    </div>
  );
};

export default function HeartbeatOverlay({
  attentionFrames = [],
  duration = 0,
  currentTime = 0,
}) {
  // Prepare chart data
  const chartData = useMemo(() => {
    return attentionFrames.map((frame) => ({
      timestamp: frame.timestamp,
      audio_pulse: frame.audio_pulse ?? 0,
      visual_pulse: frame.visual_pulse ?? 0,
    }));
  }, [attentionFrames]);

  // Detect flatline zones (both < 0.2 for 3+ consecutive seconds)
  const flatlineZones = useMemo(() => {
    const zones = [];
    let start = null;
    chartData.forEach((d, i) => {
      if (d.audio_pulse < 0.2 && d.visual_pulse < 0.2) {
        if (start === null) start = i;
      } else {
        if (start !== null && i - start >= 3) {
          zones.push({
            x1: chartData[start].timestamp,
            x2: chartData[i - 1].timestamp,
          });
        }
        start = null;
      }
    });
    if (start !== null && chartData.length - start >= 3) {
      zones.push({
        x1: chartData[start].timestamp,
        x2: chartData[chartData.length - 1].timestamp,
      });
    }
    return zones;
  }, [chartData]);

  // Detect mismatch zones (diverge > 0.5 for 3+ consecutive seconds)
  const mismatchZones = useMemo(() => {
    const zones = [];
    let start = null;
    chartData.forEach((d, i) => {
      if (Math.abs(d.audio_pulse - d.visual_pulse) > 0.5) {
        if (start === null) start = i;
      } else {
        if (start !== null && i - start >= 3) {
          zones.push({
            x1: chartData[start].timestamp,
            x2: chartData[i - 1].timestamp,
          });
        }
        start = null;
      }
    });
    if (start !== null && chartData.length - start >= 3) {
      zones.push({
        x1: chartData[start].timestamp,
        x2: chartData[chartData.length - 1].timestamp,
      });
    }
    return zones;
  }, [chartData]);

  if (!chartData.length) {
    return (
      <div className="glass-card p-4">
        <div className="skeleton h-32 w-full" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="glass-card p-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-[#e4e4e7] flex items-center gap-2">
          <Activity className="w-4 h-4 text-accent" />
          Content Heartbeat
        </h3>
        {/* Legend */}
        <div className="flex items-center gap-4 text-[10px]">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-indigo-500 rounded-full inline-block" />
            <span className="text-indigo-400">Audio Energy</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-cyan-500 rounded-full inline-block" />
            <span className="text-cyan-400">Visual Activity</span>
          </span>
          {flatlineZones.length > 0 && (
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-red-500/30 rounded-sm inline-block border border-red-500/50" />
              <span className="text-red-400">Flatline</span>
            </span>
          )}
          {mismatchZones.length > 0 && (
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-orange-500/30 rounded-sm inline-block border border-orange-500/50" />
              <span className="text-orange-400">Mismatch</span>
            </span>
          )}
        </div>
      </div>

      {/* Chart */}
      <div className="h-36">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 5, right: 5, bottom: 0, left: -20 }}
          >
            {/* Gradient definitions */}
            <defs>
              <linearGradient id="audioGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="visualGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.05} />
              </linearGradient>
            </defs>

            <XAxis
              dataKey="timestamp"
              tickFormatter={formatTime}
              tick={{ fill: "#a1a1aa", fontSize: 10 }}
              axisLine={{ stroke: "#2a2a3a" }}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={[0, 1]}
              tick={{ fill: "#a1a1aa", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickCount={3}
            />

            <Tooltip content={<CustomTooltip />} />

            {/* Flatline zones — red background */}
            {flatlineZones.map((zone, i) => (
              <ReferenceArea
                key={`flat-${i}`}
                x1={zone.x1}
                x2={zone.x2}
                fill="#ef4444"
                fillOpacity={0.1}
                stroke="#ef4444"
                strokeOpacity={0.3}
                strokeDasharray="4 2"
              />
            ))}

            {/* Mismatch zones — orange background */}
            {mismatchZones.map((zone, i) => (
              <ReferenceArea
                key={`mis-${i}`}
                x1={zone.x1}
                x2={zone.x2}
                fill="#f97316"
                fillOpacity={0.08}
                stroke="#f97316"
                strokeOpacity={0.3}
                strokeDasharray="4 2"
              />
            ))}

            {/* Audio pulse area */}
            <Area
              type="monotone"
              dataKey="audio_pulse"
              stroke="#6366f1"
              strokeWidth={2}
              fill="url(#audioGrad)"
              dot={false}
              activeDot={{ r: 3, fill: "#6366f1", stroke: "#1a1a24", strokeWidth: 2 }}
            />

            {/* Visual pulse area */}
            <Area
              type="monotone"
              dataKey="visual_pulse"
              stroke="#06b6d4"
              strokeWidth={2}
              fill="url(#visualGrad)"
              dot={false}
              activeDot={{ r: 3, fill: "#06b6d4", stroke: "#1a1a24", strokeWidth: 2 }}
            />

            {/* Playhead line */}
            <ReferenceLine
              x={currentTime}
              stroke="#ffffff"
              strokeWidth={1.5}
              strokeDasharray="none"
              style={{ filter: "drop-shadow(0 0 4px rgba(255,255,255,0.5))" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Zone summary badges */}
      {(flatlineZones.length > 0 || mismatchZones.length > 0) && (
        <div className="flex items-center gap-2 mt-3 pt-2 border-t border-[#2a2a3a]">
          {flatlineZones.length > 0 && (
            <span className="text-[10px] px-2 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
              💀 {flatlineZones.length} flatline zone{flatlineZones.length > 1 ? "s" : ""} detected
            </span>
          )}
          {mismatchZones.length > 0 && (
            <span className="text-[10px] px-2 py-1 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/20">
              ⚠ {mismatchZones.length} mismatch zone{mismatchZones.length > 1 ? "s" : ""} detected
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
}
