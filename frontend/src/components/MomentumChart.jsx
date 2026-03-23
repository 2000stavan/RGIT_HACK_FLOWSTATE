/**
 * ═══════════════════════════════════════════════════════
 *   MomentumChart.jsx — Momentum Tracker (F22)
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 */

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, ReferenceLine, ReferenceArea } from "recharts";
import { TrendingUp, Loader2 } from "lucide-react";
import { getMomentum } from "../utils/api";

function formatTime(s) { return `${Math.floor(s/60)}:${Math.floor(s%60).toString().padStart(2,"0")}`; }

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div className="bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 shadow-xl text-xs">
      <p className="font-mono text-[#e4e4e7] mb-1">{formatTime(d.timestamp)}</p>
      <p className="text-green-400">Actual: {d.actual_pace?.toFixed(1)}</p>
      <p className="text-[#a1a1aa]">Expected: {d.expected_pace?.toFixed(1)}</p>
      <p className={d.status === "ahead" ? "text-green-400" : d.status === "behind" ? "text-red-400" : "text-yellow-400"}>
        {d.status === "ahead" ? "🚀 Ahead" : d.status === "behind" ? "📉 Behind" : "➡️ On pace"}
      </p>
    </div>
  );
};

export default function MomentumChart({ videoId, currentTime = 0 }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!videoId) return;
    setLoading(true);
    getMomentum(videoId)
      .then(setData)
      .catch(() => setError("Momentum data unavailable"))
      .finally(() => setLoading(false));
  }, [videoId]);

  const chartData = data?.momentum || [];

  if (loading) {
    return <div className="glass-card p-8 flex items-center justify-center"><Loader2 className="w-6 h-6 text-accent animate-spin" /></div>;
  }
  if (error || !chartData.length) {
    return (
      <div className="glass-card p-6 text-center">
        <TrendingUp className="w-8 h-8 mx-auto mb-3 text-accent/30" />
        <p className="text-sm text-[#a1a1aa]">{error || "Momentum tracking unavailable"}</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-[#e4e4e7] flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-accent" /> Momentum Tracker
        </h3>
        <div className="flex items-center gap-3 text-[10px]">
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-green-500 rounded inline-block" /> Actual</span>
          <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-[#a1a1aa] rounded inline-block border-dashed" /> Expected</span>
        </div>
      </div>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="mom-actual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="timestamp" tickFormatter={formatTime} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="actual_pace" stroke="#22c55e" strokeWidth={2} fill="url(#mom-actual)" dot={false} />
            <Area type="monotone" dataKey="expected_pace" stroke="#a1a1aa" strokeWidth={1.5} strokeDasharray="6 3" fill="none" dot={false} />
            <ReferenceLine x={currentTime} stroke="#fff" strokeWidth={1} strokeDasharray="2 2" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
