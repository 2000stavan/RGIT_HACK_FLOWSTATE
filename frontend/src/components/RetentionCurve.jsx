/**
 * ═══════════════════════════════════════════════════════
 *   RetentionCurve.jsx — Predictive Retention (F23)
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, ReferenceLine, CartesianGrid } from "recharts";
import { Users, Loader2 } from "lucide-react";
import { getRetention } from "../utils/api";

function formatTime(s) { return `${Math.floor(s/60)}:${Math.floor(s%60).toString().padStart(2,"0")}`; }

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div className="bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 shadow-xl text-xs">
      <p className="font-mono text-[#e4e4e7]">{formatTime(d.timestamp)}</p>
      <p className="text-accent">Retention: {d.predicted_retention?.toFixed(1)}%</p>
      <p className="text-[#a1a1aa]">Engagement: {d.engagement}</p>
    </div>
  );
};

export default function RetentionCurve({ videoId, currentTime = 0 }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!videoId) return;
    setLoading(true);
    getRetention(videoId)
      .then(setData)
      .catch(() => setError("Retention data unavailable"))
      .finally(() => setLoading(false));
  }, [videoId]);

  const curve = data?.retention_curve || [];

  if (loading) {
    return <div className="glass-card p-8 flex items-center justify-center"><Loader2 className="w-6 h-6 text-accent animate-spin" /></div>;
  }
  if (error || !curve.length) {
    return (
      <div className="glass-card p-6 text-center">
        <Users className="w-8 h-8 mx-auto mb-3 text-accent/30" />
        <p className="text-sm text-[#a1a1aa]">{error || "Retention prediction unavailable"}</p>
      </div>
    );
  }

  // Retention improvement tips based on final retention
  const retentionTips = [];
  const finalRet = data?.final_retention ?? 0;
  if (finalRet < 30) {
    retentionTips.push("🚨 Critical drop-off — restructure first 5 seconds with a stronger hook");
    retentionTips.push("Cut or rework any dead air sections longer than 3 seconds");
    retentionTips.push("Add visual variety — scene changes every 5-8 seconds");
  } else if (finalRet < 60) {
    retentionTips.push("💡 Add more engagement peaks in the middle section of your video");
    retentionTips.push("Use pattern interrupts (text overlays, zoom, sound effects) to recapture attention");
    retentionTips.push("Front-load your best content — move highlight moments earlier");
  } else {
    retentionTips.push("✅ Strong retention! Focus on optimizing the last 20% for maximum watch time");
    retentionTips.push("Consider adding a CTA or teaser at the end to drive rewatches");
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-[#e4e4e7] flex items-center gap-2">
          <Users className="w-4 h-4 text-accent" /> Predictive Retention
        </h3>
        {data?.final_retention != null && (
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
            finalRet > 60 ? "bg-green-500/10 text-green-400" :
            finalRet > 30 ? "bg-yellow-500/10 text-yellow-400" : "bg-red-500/10 text-red-400"
          }`}>
            Final: {data.final_retention.toFixed(1)}% viewers
          </span>
        )}
      </div>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={curve} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="ret-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#ef4444" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
            <XAxis dataKey="timestamp" tickFormatter={formatTime} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="predicted_retention" stroke="#6366f1" strokeWidth={2} fill="url(#ret-grad)" dot={false} />
            <ReferenceLine x={currentTime} stroke="#fff" strokeWidth={1} strokeDasharray="2 2" />
            <ReferenceLine y={50} stroke="#ef4444" strokeWidth={1} strokeDasharray="4 4" label={{ value: "50%", fill: "#ef4444", fontSize: 9 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Retention Improvement Tips */}
      <div className="mt-4 pt-3 border-t border-[#2a2a3a]">
        <h4 className="text-[10px] uppercase tracking-wider text-[#71717a] mb-2">Improvement Strategy</h4>
        <div className="space-y-1.5">
          {retentionTips.map((tip, i) => (
            <p key={i} className="text-[11px] text-[#a1a1aa] leading-relaxed">{tip}</p>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
