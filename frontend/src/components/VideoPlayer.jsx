/**
 * ═══════════════════════════════════════════════════════
 *   VideoPlayer.jsx — Synced Video Playback
 *   OWNER: AMIT (amit/frontend)
 * ═══════════════════════════════════════════════════════
 */

import { useState, useRef, useEffect, useCallback } from "react";
import ReactPlayer from "react-player";
import { motion } from "framer-motion";
import { Play, Pause, Volume2, VolumeX, Maximize2, RotateCcw } from "lucide-react";

function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function VideoPlayer({
  videoUrl,
  currentTime,
  onTimeUpdate,
  seekTo,
  duration: externalDuration,
}) {
  const playerRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [duration, setDuration] = useState(externalDuration || 0);
  const [played, setPlayed] = useState(0);
  const [seeking, setSeeking] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [ready, setReady] = useState(false);

  // Handle external seek requests
  useEffect(() => {
    if (seekTo !== null && seekTo !== undefined && playerRef.current && ready) {
      playerRef.current.seekTo(seekTo, "seconds");
    }
  }, [seekTo, ready]);

  const handleProgress = useCallback(
    (state) => {
      if (!seeking) {
        setPlayed(state.playedSeconds);
        onTimeUpdate?.(state.playedSeconds);
      }
    },
    [seeking, onTimeUpdate]
  );

  const handleDuration = (dur) => {
    setDuration(dur);
  };

  const handleScrubberChange = (e) => {
    const value = parseFloat(e.target.value);
    setPlayed(value);
    setSeeking(true);
  };

  const handleScrubberUp = (e) => {
    const value = parseFloat(e.target.value);
    setSeeking(false);
    playerRef.current?.seekTo(value, "seconds");
    onTimeUpdate?.(value);
  };

  const handleRestart = () => {
    playerRef.current?.seekTo(0, "seconds");
    setPlaying(true);
    onTimeUpdate?.(0);
  };

  const progressPercent = duration > 0 ? (played / duration) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card overflow-hidden"
    >
      {/* Video Container */}
      <div className="relative bg-black aspect-video rounded-t-xl overflow-hidden group">
        <ReactPlayer
          ref={playerRef}
          url={videoUrl}
          playing={playing}
          muted={muted}
          volume={volume}
          width="100%"
          height="100%"
          onProgress={handleProgress}
          onDuration={handleDuration}
          onReady={() => setReady(true)}
          onEnded={() => setPlaying(false)}
          progressInterval={100}
          style={{ position: "absolute", top: 0, left: 0 }}
        />

        {/* Click overlay to play/pause */}
        <div
          className="absolute inset-0 z-10 cursor-pointer"
          onClick={() => setPlaying(!playing)}
        />

        {/* Play overlay icon (shows when paused) */}
        {!playing && ready && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
          >
            <div className="w-16 h-16 rounded-full bg-accent/80 backdrop-blur-sm flex items-center justify-center shadow-lg shadow-accent/30">
              <Play className="w-7 h-7 text-white ml-1" fill="white" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="px-4 py-3 bg-surface">
        {/* Scrubber / Progress Bar */}
        <div className="relative group/scrub mb-3">
          {/* Background track */}
          <div className="h-1 bg-[#252532] rounded-full relative overflow-hidden group-hover/scrub:h-1.5 transition-all">
            {/* Played progress */}
            <div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-accent to-indigo-400 rounded-full transition-all duration-100"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {/* Invisible range input on top for interaction */}
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={played}
            onChange={handleScrubberChange}
            onMouseUp={handleScrubberUp}
            onTouchEnd={handleScrubberUp}
            className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
          />
          {/* Scrub knob */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-accent rounded-full shadow-md shadow-accent/40 opacity-0 group-hover/scrub:opacity-100 transition-opacity pointer-events-none"
            style={{ left: `calc(${progressPercent}% - 6px)` }}
          />
        </div>

        {/* Buttons Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Play/Pause */}
            <button
              onClick={() => setPlaying(!playing)}
              className="w-8 h-8 rounded-full bg-accent/10 hover:bg-accent/20 flex items-center justify-center transition-colors"
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? (
                <Pause className="w-4 h-4 text-accent" />
              ) : (
                <Play className="w-4 h-4 text-accent ml-0.5" fill="currentColor" />
              )}
            </button>

            {/* Restart */}
            <button
              onClick={handleRestart}
              className="w-8 h-8 rounded-full hover:bg-surface-hover flex items-center justify-center transition-colors"
              aria-label="Restart"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#a1a1aa]" />
            </button>

            {/* Volume */}
            <button
              onClick={() => setMuted(!muted)}
              className="w-8 h-8 rounded-full hover:bg-surface-hover flex items-center justify-center transition-colors"
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-[#a1a1aa]" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#a1a1aa]" />
              )}
            </button>

            {/* Timestamp */}
            <span className="text-sm font-mono text-[#a1a1aa] tabular-nums">
              {formatTime(played)}
              <span className="text-[#2a2a3a] mx-1">/</span>
              {formatTime(duration)}
            </span>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Current Score Badge (if we have data) */}
            <span className="text-xs text-[#a1a1aa] mr-2 font-mono tabular-nums">
              {formatTime(played)}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
