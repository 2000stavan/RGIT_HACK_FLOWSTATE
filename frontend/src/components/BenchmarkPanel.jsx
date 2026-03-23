/**
 * ═══════════════════════════════════════════════════════
 *   BenchmarkPanel.jsx — Historical Benchmarking (F20)
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { TrendingUp, Award, Loader2 } from "lucide-react";
import { getBenchmark } from "../utils/api";

export default function BenchmarkPanel({ videoId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!videoId) return;
    setLoading(true);
    getBenchmark(videoId)
      .then(setData)
      .catch(() => setError("Benchmark data unavailable"))
      .finally(() => setLoading(false));
  }, [videoId]);

  if (loading) {
    return (
      <div className="glass-card p-8 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-accent animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="glass-card p-6 text-center">
        <TrendingUp className="w-8 h-8 mx-auto mb-3 text-accent/30" />
        <p className="text-sm text-[#a1a1aa]">{error || "No benchmark data available yet. Analyze more videos to unlock trends."}</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5 space-y-4">
      <h3 className="text-sm font-semibold text-[#e4e4e7] flex items-center gap-2">
        <TrendingUp className="w-4 h-4 text-accent" /> Historical Benchmark
      </h3>

      {/* Relative Score + Percentile */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#0f0f14] p-4 text-center border border-[#2a2a3a]/50">
          <span className={`text-2xl font-bold ${data.relative_score?.startsWith("+") ? "text-green-400" : "text-red-400"}`}>
            {data.relative_score}
          </span>
          <span className="text-[10px] text-[#a1a1aa] block mt-1">vs Average</span>
        </div>
        <div className="rounded-xl bg-[#0f0f14] p-4 text-center border border-[#2a2a3a]/50">
          <span className="text-2xl font-bold text-accent">{data.percentile}%</span>
          <span className="text-[10px] text-[#a1a1aa] block mt-1">Percentile</span>
        </div>
      </div>

      {/* Insights */}
      {data.insights?.length > 0 && (
        <div className="space-y-2">
          {data.insights.map((insight, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-[#a1a1aa]">
              <Award className="w-3 h-3 text-accent mt-0.5 shrink-0" />
              <span>{insight}</span>
            </div>
          ))}
        </div>
      )}

      {/* Trend Chart */}
      {data.history?.length > 1 && (
        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.history} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
              <XAxis dataKey="date" tick={{ fill: "#a1a1aa", fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: "#a1a1aa", fontSize: 9 }} axisLine={false} tickLine={false} />
              <Line type="monotone" dataKey="overall_score" stroke="#6366f1" strokeWidth={2} dot={{ fill: "#6366f1", r: 3 }} />
              <Tooltip contentStyle={{ background: "#1a1a24", border: "1px solid #2a2a3a", borderRadius: 8, fontSize: 11 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
}
