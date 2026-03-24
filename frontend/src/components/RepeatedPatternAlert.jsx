/**
 * ═══════════════════════════════════════════════════════════════
 *   RepeatedPatternAlert.jsx — Repeated Mistake Detection Alert
 *   Shows when recurring issues are detected across uploads
 * ═══════════════════════════════════════════════════════════════
 */

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, RefreshCw, TrendingDown, Lightbulb } from "lucide-react";

const SEVERITY_STYLES = {
  chronic: {
    border: "border-red-500/30",
    bg: "bg-red-500/5",
    badge: "bg-red-500/20 text-red-400",
    icon: "text-red-400",
    label: "Chronic",
  },
  recurring: {
    border: "border-yellow-500/30",
    bg: "bg-yellow-500/5",
    badge: "bg-yellow-500/20 text-yellow-400",
    icon: "text-yellow-400",
    label: "Recurring",
  },
  emerging: {
    border: "border-blue-500/30",
    bg: "bg-blue-500/5",
    badge: "bg-blue-500/20 text-blue-400",
    icon: "text-blue-400",
    label: "Emerging",
  },
};

export default function RepeatedPatternAlert({ patterns }) {
  if (!patterns || patterns.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-5 border-l-4 border-l-amber-500/60"
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
          <RefreshCw className="w-4 h-4 text-amber-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[#e4e4e7]">
            🔁 Repeated Patterns Detected
          </h3>
          <span className="text-[10px] text-[#a1a1aa]">
            Issues found across your past uploads
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {patterns.map((pattern, i) => {
          const style = SEVERITY_STYLES[pattern.severity] || SEVERITY_STYLES.emerging;
          return (
            <motion.div
              key={pattern.issue}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`p-3 rounded-xl ${style.bg} border ${style.border}`}
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${style.icon}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-[#e4e4e7]">
                      {pattern.label}
                    </span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${style.badge}`}>
                      {style.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-[#a1a1aa] mb-2">
                    <TrendingDown className="w-3 h-3" />
                    Found in {pattern.past_count} of {pattern.total_past} past uploads ({pattern.frequency_pct}%)
                  </div>
                  {pattern.llama_advice && (
                    <div className="flex items-start gap-1.5 mt-2 p-2 rounded-lg bg-accent/5 border border-accent/15">
                      <Lightbulb className="w-3 h-3 text-accent mt-0.5 flex-shrink-0" />
                      <p className="text-[11px] text-emerald-300/90 leading-relaxed">
                        {pattern.llama_advice}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
