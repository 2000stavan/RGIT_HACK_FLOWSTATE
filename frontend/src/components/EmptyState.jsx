/**
 * ═══════════════════════════════════════════════════════
 *   EmptyState.jsx — Reusable Empty/Loading/Error States
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 */

import { motion } from "framer-motion";
import { Loader2, AlertCircle, Inbox } from "lucide-react";

export function LoadingState({ message = "Loading...", className = "" }) {
  return (
    <div className={`glass-card p-12 text-center ${className}`}>
      <Loader2 className="w-8 h-8 text-accent animate-spin mx-auto mb-3" />
      <p className="text-sm text-[#a1a1aa] analyzing-pulse">{message}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, message, action, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card p-12 text-center ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-surface-hover flex items-center justify-center mx-auto mb-4">
        <Icon className="w-7 h-7 text-[#a1a1aa]/50" />
      </div>
      <h3 className="text-sm font-semibold text-[#e4e4e7] mb-1">{title}</h3>
      <p className="text-xs text-[#a1a1aa] max-w-sm mx-auto">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  );
}

export function ErrorState({ message = "Something went wrong", onRetry, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card p-8 text-center border-red-500/20 ${className}`}
    >
      <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center mx-auto mb-3">
        <AlertCircle className="w-6 h-6 text-red-400" />
      </div>
      <p className="text-sm text-red-400 mb-3">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium transition-colors"
        >
          Retry
        </button>
      )}
    </motion.div>
  );
}
