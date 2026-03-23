/**
 * ═══════════════════════════════════════════════════════
 *   ViralAnalyzer.jsx — "Learn Why This Went Viral" (F25)
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Link2, Loader2, Sparkles, Clock } from "lucide-react";
import { analyzeUrl } from "../utils/api";

function formatTime(s) { return `${Math.floor(s/60)}:${Math.floor(s%60).toString().padStart(2,"0")}`; }

export default function ViralAnalyzer() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeUrl(url.trim());
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not analyze URL. Check the link and backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-[#e4e4e7] mb-1 flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-400" /> Learn Why This Went Viral
        </h2>
        <p className="text-sm text-[#a1a1aa] mb-5">Paste a public video URL to analyze its attention techniques</p>

        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a1a1aa]" />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0f0f14] border border-[#2a2a3a] text-sm text-[#e4e4e7] placeholder-[#a1a1aa]/40 focus:outline-none focus:border-accent transition-colors"
              onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
            />
          </div>
          <button
            onClick={handleAnalyze}
            disabled={!url.trim() || loading}
            className="px-5 py-2.5 rounded-xl bg-accent hover:bg-indigo-500 text-white text-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Analyze
          </button>
        </div>

        {error && <p className="text-sm text-red-400 mt-3">{error}</p>}
      </div>

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            {/* Key Insight */}
            {result.key_insight && (
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-[#e4e4e7] mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-yellow-400" /> Key Insight
                </h3>
                <p className="text-sm text-[#a1a1aa] leading-relaxed">{result.key_insight}</p>
              </div>
            )}

            {/* Viral Techniques */}
            {result.viral_techniques?.length > 0 && (
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-[#e4e4e7] mb-3 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-400" /> Viral Techniques Detected
                </h3>
                <div className="space-y-3">
                  {result.viral_techniques.map((tech, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="p-3 rounded-xl bg-[#0f0f14] border border-[#2a2a3a]"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-[#e4e4e7]">{tech.technique}</span>
                        <span className="text-[10px] text-accent px-2 py-0.5 rounded-full bg-accent/10">{tech.frequency}</span>
                      </div>
                      {tech.timestamps?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {tech.timestamps.map((t, j) => (
                            <span key={j} className="text-[10px] font-mono text-[#a1a1aa] px-1.5 py-0.5 rounded bg-[#252532]">
                              <Clock className="w-2.5 h-2.5 inline mr-0.5" />{formatTime(t)}
                            </span>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Overall Score */}
            {result.analysis?.overall_score != null && (
              <div className="glass-card p-5 text-center">
                <span className="text-3xl font-bold text-accent">{result.analysis.overall_score}</span>
                <span className="text-xs text-[#a1a1aa] block mt-1">Overall Excitement Score</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
