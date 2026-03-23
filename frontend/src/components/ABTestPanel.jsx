/**
 * ═══════════════════════════════════════════════════════
 *   ABTestPanel.jsx — A/B Hook Testing (F24)
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 */

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FlaskConical, Upload, Trophy, Loader2, X } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { abTestClips } from "../utils/api";

export default function ABTestPanel() {
  const [files, setFiles] = useState([]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInput = useRef(null);

  const handleFiles = (e) => {
    const selected = Array.from(e.target.files).slice(0, 3);
    setFiles(selected);
    setResults(null);
  };

  const removeFile = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setResults(null);
  };

  const runTest = async () => {
    if (files.length < 2) return;
    setLoading(true);
    setError(null);
    try {
      const data = await abTestClips(files);
      setResults(data);
    } catch (err) {
      setError("A/B test failed. Backend may be offline.");
    } finally {
      setLoading(false);
    }
  };

  const chartData = results?.results?.map((r) => ({
    name: r.filename || `Clip ${r.clip_index + 1}`,
    score: r.avg_excitement,
    first3: r.first_3sec_score,
    isWinner: r.clip_index === results.winner,
  })) || [];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-[#e4e4e7] mb-1 flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-accent" /> A/B Hook Testing
        </h2>
        <p className="text-sm text-[#a1a1aa] mb-5">Upload 2-3 intro clips to find the strongest hook</p>

        {/* Upload zone */}
        <div
          className="upload-zone p-8 text-center cursor-pointer"
          onClick={() => fileInput.current?.click()}
        >
          <input ref={fileInput} type="file" accept="video/*" multiple onChange={handleFiles} className="hidden" />
          <Upload className="w-8 h-8 text-accent mx-auto mb-2" />
          <p className="text-sm text-[#e4e4e7]">Click to select 2-3 intro clips</p>
          <p className="text-[10px] text-[#a1a1aa]">MP4, WebM, MOV</p>
        </div>

        {/* File list */}
        {files.length > 0 && (
          <div className="space-y-2 mt-4">
            {files.map((f, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-[#0f0f14] border border-[#2a2a3a]">
                <span className="text-xs text-[#e4e4e7] truncate">{f.name}</span>
                <button onClick={() => removeFile(i)} className="text-[#a1a1aa] hover:text-red-400"><X className="w-3.5 h-3.5" /></button>
              </div>
            ))}
            <button
              onClick={runTest}
              disabled={files.length < 2 || loading}
              className="w-full mt-3 px-4 py-2.5 rounded-xl bg-accent hover:bg-indigo-500 text-white text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Testing...</> : `Compare ${files.length} Clips`}
            </button>
          </div>
        )}

        {error && <p className="text-sm text-red-400 mt-3">{error}</p>}
      </div>

      {/* Results */}
      <AnimatePresence>
        {results && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 space-y-4">
            {/* Winner */}
            <div className="flex items-center gap-3 p-4 rounded-xl bg-green-500/10 border border-green-500/20">
              <Trophy className="w-6 h-6 text-green-400" />
              <div>
                <p className="text-sm font-semibold text-green-400">Winner: {results.results?.[results.winner]?.filename || `Clip ${results.winner + 1}`}</p>
                <p className="text-xs text-[#a1a1aa]">{results.winner_reason}</p>
              </div>
            </div>

            {/* Score comparison bar chart */}
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                  <XAxis dataKey="name" tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#1a1a24", border: "1px solid #2a2a3a", borderRadius: 8, fontSize: 11 }} />
                  <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, i) => (
                      <Cell key={i} fill={entry.isWinner ? "#22c55e" : "#6366f1"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Individual results */}
            <div className="space-y-2">
              {results.results?.map((r, i) => (
                <div key={i} className={`p-3 rounded-xl border ${r.clip_index === results.winner ? "border-green-500/30 bg-green-500/5" : "border-[#2a2a3a] bg-[#0f0f14]"}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-[#e4e4e7]">{r.filename || `Clip ${r.clip_index + 1}`}</span>
                    {r.clip_index === results.winner && <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/15 text-green-400">✅ Recommended</span>}
                  </div>
                  <p className="text-[11px] text-[#a1a1aa]">{r.recommendation}</p>
                  <div className="flex gap-3 mt-2 text-[10px] text-[#a1a1aa]">
                    <span>Avg: <span className="text-[#e4e4e7] font-semibold">{r.avg_excitement}</span></span>
                    <span>First 3s: <span className="text-[#e4e4e7] font-semibold">{r.first_3sec_score}</span></span>
                    <span>Variance: <span className="text-[#e4e4e7] font-semibold">{r.energy_variance?.toFixed(2)}</span></span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
