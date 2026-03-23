/**
 * ═══════════════════════════════════════════════════════
 *   UploadZone.jsx — Drag-and-Drop Video Upload
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 */

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileVideo, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import { analyzeVideo } from "../utils/api";

const ACCEPTED_FORMATS = [".mp4", ".webm", ".mov"];
const ACCEPTED_MIME = ["video/mp4", "video/webm", "video/quicktime"];

export default function UploadZone({ onAnalysisComplete, onVideoFile }) {
  const [dragOver, setDragOver] = useState(false);
  const [uploadState, setUploadState] = useState("idle"); // idle | uploading | analyzing | error
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [fileName, setFileName] = useState("");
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
        setTimeout(() => {
          setUploadState("idle");
          setError(null);
        }, 4000);
        return;
      }

      setFileName(file.name);
      setUploadState("uploading");
      setProgress(0);
      setError(null);

      // Create blob URL for the video player
      const videoUrl = URL.createObjectURL(file);
      onVideoFile?.(videoUrl, file);

      try {
        // Simulate upload progress since axios doesn't give us real progress easily
        const progressInterval = setInterval(() => {
          setProgress((prev) => {
            if (prev >= 90) {
              clearInterval(progressInterval);
              return 90;
            }
            return prev + Math.random() * 15;
          });
        }, 300);

        setUploadState("analyzing");

        const result = await analyzeVideo(file);

        clearInterval(progressInterval);
        setProgress(100);

        // Brief delay to show completion
        setTimeout(() => {
          onAnalysisComplete?.(result);
        }, 600);
      } catch (err) {
        console.error("Upload failed:", err);
        setError(
          err.response?.data?.detail ||
            "Analysis failed. Please check the backend is running."
        );
        setUploadState("error");
        setTimeout(() => {
          setUploadState("idle");
          setError(null);
        }, 5000);
      }
    },
    [onAnalysisComplete, onVideoFile]
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleClick = () => {
    if (uploadState === "idle" || uploadState === "error") {
      fileInputRef.current?.click();
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-8"
      >
        <h2 className="text-4xl font-bold mb-3">
          <span className="text-accent">Analyze</span> Your Video
        </h2>
        <p className="text-[#a1a1aa] text-lg max-w-md mx-auto">
          Upload a video to get AI-powered attention analysis with actionable recommendations
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className={`upload-zone w-full max-w-xl cursor-pointer transition-all duration-300 ${
          dragOver ? "drag-over" : ""
        }`}
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_MIME.join(",")}
          onChange={handleInputChange}
          className="hidden"
        />

        <div className="p-12 flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            {uploadState === "idle" && (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center"
              >
                <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-5">
                  <Upload className="w-8 h-8 text-accent" />
                </div>
                <p className="text-lg font-medium text-[#e4e4e7] mb-2">
                  Drop your video here or click to browse
                </p>
                <p className="text-sm text-[#a1a1aa]">
                  Supports MP4, WebM, MOV · Max 500MB
                </p>
              </motion.div>
            )}

            {uploadState === "uploading" && (
              <motion.div
                key="uploading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center w-full"
              >
                <FileVideo className="w-10 h-10 text-accent mb-4" />
                <p className="text-sm font-medium text-[#e4e4e7] mb-1">
                  Uploading {fileName}
                </p>
                <div className="w-full max-w-xs h-2 bg-[#252532] rounded-full overflow-hidden mt-3">
                  <motion.div
                    className="h-full bg-gradient-to-r from-accent to-indigo-400 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(progress, 100)}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <p className="text-xs text-[#a1a1aa] mt-2">
                  {Math.round(progress)}%
                </p>
              </motion.div>
            )}

            {uploadState === "analyzing" && (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center"
              >
                <div className="analyzing-pulse mb-4">
                  <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-accent animate-spin" />
                  </div>
                </div>
                <p className="text-lg font-medium text-[#e4e4e7] mb-1">
                  Analyzing your video...
                </p>
                <p className="text-sm text-[#a1a1aa]">
                  Extracting audio, visual, and attention signals
                </p>
                <div className="flex gap-2 mt-4">
                  {["Audio", "Visual", "Fusion"].map((step, i) => (
                    <motion.span
                      key={step}
                      className="px-3 py-1 text-xs rounded-full bg-accent/10 text-accent border border-accent/20"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.3 }}
                    >
                      {step}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            )}

            {uploadState === "error" && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center"
              >
                <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
                  <AlertCircle className="w-8 h-8 text-red-400" />
                </div>
                <p className="text-sm font-medium text-red-400 mb-1">
                  {error}
                </p>
                <p className="text-xs text-[#a1a1aa]">
                  Click to try again
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Feature highlights */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-3 gap-6 mt-10 max-w-xl w-full"
      >
        {[
          { icon: "🎯", label: "Excitement Index", desc: "0-100 per second" },
          { icon: "🫀", label: "Content Heartbeat", desc: "Audio × Visual sync" },
          { icon: "💡", label: "Smart Fixes", desc: "Timestamped suggestions" },
        ].map((feat) => (
          <div
            key={feat.label}
            className="text-center p-3 rounded-lg bg-surface/50 border border-border/50"
          >
            <span className="text-2xl">{feat.icon}</span>
            <p className="text-xs font-medium text-[#e4e4e7] mt-1">{feat.label}</p>
            <p className="text-[10px] text-[#a1a1aa]">{feat.desc}</p>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
