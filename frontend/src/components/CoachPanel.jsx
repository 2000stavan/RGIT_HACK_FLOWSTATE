/**
 * ═══════════════════════════════════════════════════════
 *   CoachPanel.jsx — AI Video Coach Drawer (F19)
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, X, RefreshCw, Loader2 } from "lucide-react";
import { getCoaching } from "../utils/api";

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function CoachPanel({ videoId, isOpen, onClose, onSeek }) {
  const [coaching, setCoaching] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCoaching = async () => {
    if (!videoId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getCoaching(videoId);
      setCoaching(data);
    } catch (err) {
      setError("Could not reach the AI Coach. Backend may be offline.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch on first open
  const handleOpen = () => {
    if (!coaching && !loading) fetchCoaching();
  };

  if (isOpen && !coaching && !loading && !error) handleOpen();

  // Parse timestamps from coaching text and make them clickable
  const renderCoachingText = (text) => {
    if (!text) return null;
    const parts = text.split(/(\d+:\d{2})/g);
    return parts.map((part, i) => {
      const match = part.match(/^(\d+):(\d{2})$/);
      if (match) {
        const secs = parseInt(match[1]) * 60 + parseInt(match[2]);
        return (
          <button
            key={i}
            onClick={() => onSeek?.(secs)}
            className="text-accent hover:text-indigo-300 font-mono font-semibold underline underline-offset-2 mx-0.5 transition-colors"
          >
            {part}
          </button>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-40"
            onClick={onClose}
          />
          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-[420px] bg-surface border-l border-border z-50 flex flex-col shadow-2xl shadow-black/50"
          >
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
                  <Mic className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#e4e4e7]">AI Video Coach</h3>
                  <span className="text-[10px] text-[#a1a1aa]">Powered by Gemini</span>
                </div>
              </div>
              <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-surface-hover flex items-center justify-center">
                <X className="w-4 h-4 text-[#a1a1aa]" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-5">
              {loading && (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 text-accent animate-spin mb-3" />
                  <p className="text-sm text-[#a1a1aa] analyzing-pulse">Coach is thinking...</p>
                </div>
              )}

              {error && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
                  {error}
                </div>
              )}

              {coaching && !loading && (
                <div className="space-y-4">
                  {/* Coaching narrative */}
                  <div className="p-4 rounded-xl bg-[#0f0f14] border border-[#2a2a3a] text-sm text-[#e4e4e7] leading-relaxed">
                    {renderCoachingText(coaching.coaching_text)}
                  </div>

                  {/* Highlight timestamps */}
                  {coaching.highlights?.length > 0 && (
                    <div>
                      <span className="text-[10px] text-[#a1a1aa] uppercase tracking-wider font-semibold mb-2 block">
                        Key Moments
                      </span>
                      <div className="space-y-2">
                        {coaching.highlights.map((h, i) => (
                          <button
                            key={i}
                            onClick={() => onSeek?.(h.timestamp)}
                            className="w-full text-left p-3 rounded-lg bg-accent/5 border border-accent/20 hover:bg-accent/10 transition-colors"
                          >
                            <span className="text-xs font-mono text-accent">{formatTime(h.timestamp)}</span>
                            <span className="text-xs text-[#e4e4e7] ml-2">{h.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-border">
              <button
                onClick={fetchCoaching}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-accent/10 hover:bg-accent/20 text-accent text-sm font-medium transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                Give me different advice
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
