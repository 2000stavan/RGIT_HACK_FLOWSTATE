/**
 * ═══════════════════════════════════════════════════════════════
 *   UploadZone.jsx — Category-Aware Video Upload
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════════════
 */

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileVideo, AlertCircle, Loader2 } from "lucide-react";
import { analyzeVideo } from "../utils/api";

const ACCEPTED_FORMATS = [".mp4", ".webm", ".mov"];
const ACCEPTED_MIME = ["video/mp4", "video/webm", "video/quicktime"];

const CATEGORIES = [
  { id: "gaming", emoji: "🎮", label: "Gaming", color: "#a855f7", desc: "Reactions, gameplay, montages" },
  { id: "sports", emoji: "⚽", label: "Sports", color: "#f97316", desc: "Highlights, action, replays" },
  { id: "education", emoji: "📚", label: "Education", color: "#3b82f6", desc: "Tutorials, explainers" },
  { id: "travel", emoji: "✈️", label: "Travel", color: "#10b981", desc: "Cinematic, vlogs, scenery" },
];

export default function UploadZone({ onAnalysisComplete, onVideoFile }) {
  const [dragOver, setDragOver] = useState(false);
  const [uploadState, setUploadState] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [fileName, setFileName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("gaming");
  const [videoTitle, setVideoTitle] = useState("");
  const [titleError, setTitleError] = useState(false);
  const fileInputRef = useRef(null);

  const validateFile = (file) => {
    if (!file) return "No file selected";
    const ext = "." + file.name.split(".").pop().toLowerCase();
    if (!ACCEPTED_FORMATS.includes(ext) && !ACCEPTED_MIME.includes(file.type)) {
      return `Unsupported format. Use ${ACCEPTED_FORMATS.join(", ")}`;
    }
    if (file.size > 500 * 1024 * 1024) {
      return "File too large. Maximum 500MB.";
    }
    return null;
  };

  const handleFile = useCallback(
    async (file) => {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        setUploadState("error");
        setTimeout(() => { setUploadState("idle"); setError(null); }, 4000);
        return;
      }

      // Validate title is provided
      if (!videoTitle.trim()) {
        setTitleError(true);
        setError("Please enter a video title before uploading");
        setUploadState("error");
        setTimeout(() => { setUploadState("idle"); setError(null); setTitleError(false); }, 4000);
        return;
      }
      setTitleError(false);

      setFileName(file.name);
      setUploadState("uploading");
      setProgress(0);
      setError(null);

      const videoUrl = URL.createObjectURL(file);
      onVideoFile?.(videoUrl, file);

      try {
        const progressInterval = setInterval(() => {
          setProgress((prev) => {
            if (prev >= 90) { clearInterval(progressInterval); return 90; }
            return prev + Math.random() * 15;
          });
        }, 300);

        setUploadState("analyzing");
        const result = await analyzeVideo(file, selectedCategory, videoTitle.trim());

        clearInterval(progressInterval);
        setProgress(100);
        setTimeout(() => { onAnalysisComplete?.(result); }, 600);
      } catch (err) {
        console.error("Upload failed:", err);
        setError(err.response?.data?.detail || "Analysis failed. Please check the backend is running.");
        setUploadState("error");
        setTimeout(() => { setUploadState("idle"); setError(null); }, 5000);
      }
    },
    [onAnalysisComplete, onVideoFile, selectedCategory, videoTitle]
  );

  const handleDragOver = (e) => { e.preventDefault(); e.stopPropagation(); setDragOver(true); };
  const handleDragLeave = (e) => { e.preventDefault(); e.stopPropagation(); setDragOver(false); };
  const handleDrop = (e) => {
    e.preventDefault(); e.stopPropagation(); setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };
  const handleClick = () => {
    if (uploadState === "idle" || uploadState === "error") fileInputRef.current?.click();
  };
  const handleInputChange = (e) => { if (e.target.files[0]) handleFile(e.target.files[0]); };

  const activeCat = CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-6"
      >
        <h2 className="text-4xl font-bold mb-3">
          <span className="text-accent">Analyze</span> Your Video
        </h2>
        <p className="text-[#a1a1aa] text-lg max-w-md mx-auto">
          Select a category, enter your title, and upload for AI-powered analysis
        </p>
      </motion.div>

      {/* Category Selector */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-4 gap-3 mb-6 max-w-2xl w-full"
      >
        {CATEGORIES.map((cat) => (
          <motion.button
            key={cat.id}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setSelectedCategory(cat.id)}
            className="relative p-4 rounded-xl text-center transition-all duration-300 cursor-pointer border"
            style={{
              background: selectedCategory === cat.id
                ? `linear-gradient(135deg, ${cat.color}15, ${cat.color}08)`
                : "rgba(30, 30, 45, 0.6)",
              borderColor: selectedCategory === cat.id ? cat.color : "rgba(255,255,255,0.06)",
              boxShadow: selectedCategory === cat.id ? `0 0 20px ${cat.color}20` : "none",
            }}
          >
            <span className="text-3xl block mb-1">{cat.emoji}</span>
            <span className="text-sm font-semibold block" style={{ color: selectedCategory === cat.id ? cat.color : "#e4e4e7" }}>
              {cat.label}
            </span>
            <span className="text-[10px] text-[#71717a] block mt-0.5">{cat.desc}</span>
            {selectedCategory === cat.id && (
              <motion.div
                layoutId="catIndicator"
                className="absolute -bottom-0.5 left-1/4 right-1/4 h-0.5 rounded-full"
                style={{ background: cat.color }}
              />
            )}
          </motion.button>
        ))}
      </motion.div>

      {/* Title Input */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="w-full max-w-xl mb-6"
      >
        <div className="relative">
          <input
            type="text"
            value={videoTitle}
            onChange={(e) => { setVideoTitle(e.target.value); if (e.target.value.trim()) setTitleError(false); }}
            placeholder="Enter your video title (required for analysis)..."
            className={`w-full px-4 py-3 rounded-xl bg-[#1a1a2e] border text-[#e4e4e7] 
                       placeholder-[#71717a] focus:outline-none transition-colors text-sm ${
                         titleError ? 'border-red-500 focus:border-red-400' : 'border-[rgba(255,255,255,0.08)] focus:border-accent/50'
                       }`}
            style={{ borderColor: !titleError && videoTitle ? activeCat?.color + "40" : undefined }}
          />
          {titleError && (
            <p className="text-red-400 text-xs mt-1.5 ml-1">⚠️ Title is required for YouTube viral comparison</p>
          )}
          {!titleError && videoTitle.trim() && (
            <p className="text-green-400/60 text-[10px] mt-1 ml-1">✓ Title will be used to search similar viral videos on YouTube</p>
          )}
        </div>
      </motion.div>

      {/* Upload Zone */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className={`upload-zone w-full max-w-xl cursor-pointer transition-all duration-300 ${dragOver ? "drag-over" : ""}`}
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input ref={fileInputRef} type="file" accept={ACCEPTED_MIME.join(",")} onChange={handleInputChange} className="hidden" />

        <div className="p-12 flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            {uploadState === "idle" && (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-5">
                  <Upload className="w-8 h-8 text-accent" />
                </div>
                <p className="text-lg font-medium text-[#e4e4e7] mb-2">Drop your video here or click to browse</p>
                <p className="text-sm text-[#a1a1aa]">Supports MP4, WebM, MOV · Max 500MB</p>
                <div className="mt-3 px-3 py-1 rounded-full text-xs font-medium" style={{ background: activeCat?.color + "15", color: activeCat?.color }}>
                  {activeCat?.emoji} {activeCat?.label} Mode
                </div>
              </motion.div>
            )}

            {uploadState === "uploading" && (
              <motion.div key="uploading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center w-full">
                <FileVideo className="w-10 h-10 text-accent mb-4" />
                <p className="text-sm font-medium text-[#e4e4e7] mb-1">Uploading {fileName}</p>
                <div className="w-full max-w-xs h-2 bg-[#252532] rounded-full overflow-hidden mt-3">
                  <motion.div className="h-full bg-gradient-to-r from-accent to-indigo-400 rounded-full" initial={{ width: 0 }} animate={{ width: `${Math.min(progress, 100)}%` }} transition={{ duration: 0.3 }} />
                </div>
                <p className="text-xs text-[#a1a1aa] mt-2">{Math.round(progress)}%</p>
              </motion.div>
            )}

            {uploadState === "analyzing" && (
              <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center">
                <div className="analyzing-pulse mb-4">
                  <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-accent animate-spin" />
                  </div>
                </div>
                <p className="text-lg font-medium text-[#e4e4e7] mb-1">Analyzing your video...</p>
                <p className="text-sm text-[#a1a1aa]">Running {activeCat?.label}-optimized analysis</p>
                <div className="flex gap-2 mt-4">
                  {["Audio", "Visual", "Fusion", activeCat?.label].map((step, i) => (
                    <motion.span key={step} className="px-3 py-1 text-xs rounded-full bg-accent/10 text-accent border border-accent/20"
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.3 }}>
                      {step}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            )}

            {uploadState === "error" && (
              <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
                  <AlertCircle className="w-8 h-8 text-red-400" />
                </div>
                <p className="text-sm font-medium text-red-400 mb-1">{error}</p>
                <p className="text-xs text-[#a1a1aa]">Click to try again</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Feature highlights */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="grid grid-cols-4 gap-4 mt-8 max-w-2xl w-full"
      >
        {[
          { icon: "🎯", label: "Excitement Index", desc: "0-100 per second" },
          { icon: "🫀", label: "Content Heartbeat", desc: "Audio × Visual sync" },
          { icon: "💡", label: "Smart Fixes", desc: "Timestamped suggestions" },
          { icon: "📊", label: "Viral Score", desc: "Before & After" },
        ].map((feat) => (
          <div key={feat.label} className="text-center p-3 rounded-lg bg-surface/50 border border-border/50">
            <span className="text-2xl">{feat.icon}</span>
            <p className="text-xs font-medium text-[#e4e4e7] mt-1">{feat.label}</p>
            <p className="text-[10px] text-[#a1a1aa]">{feat.desc}</p>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
