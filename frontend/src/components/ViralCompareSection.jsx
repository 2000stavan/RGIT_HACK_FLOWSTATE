/**
 * ═══════════════════════════════════════════════════════════════
 *   ViralCompareSection.jsx — YouTube Viral Video Comparison
 *   Shows similar viral videos, comparison insights, and tips
 * ═══════════════════════════════════════════════════════════════
 */

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Eye, ThumbsUp, Clock, Tag, Loader2, AlertCircle } from "lucide-react";
import { getViralComparison } from "../utils/api";

export default function ViralCompareSection({ videoId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!videoId) return;
    setLoading(true);
    setError(null);
    getViralComparison(videoId)
      .then((res) => setData(res))
      .catch((err) => setError(err.response?.data?.detail || "Failed to fetch viral comparison"))
      .finally(() => setLoading(false));
  }, [videoId]);

  if (loading) {
    return (
      <div className="space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-[#e4e4e7] mb-3 flex items-center gap-2">
            <Loader2 className="w-4 h-4 text-accent animate-spin" />
            Asking Llama to optimize query & searching YouTube...
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card overflow-hidden animate-pulse">
                <div className="w-full h-36 bg-[#2a2a3a]" />
                <div className="p-3">
                  <div className="h-4 bg-[#2a2a3a] rounded w-3/4 mb-2" />
                  <div className="h-3 bg-[#2a2a3a] rounded w-1/2 mb-3" />
                  <div className="flex gap-2">
                    <div className="h-3 bg-[#2a2a3a] rounded w-10" />
                    <div className="h-3 bg-[#2a2a3a] rounded w-10" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card p-8 text-center">
        <AlertCircle className="w-8 h-8 text-orange-400 mx-auto mb-3" />
        <p className="text-sm text-orange-400 mb-1">Viral comparison unavailable</p>
        <p className="text-xs text-[#71717a]">{error}</p>
        <p className="text-xs text-[#71717a] mt-2">Add your YOUTUBE_API_KEY to backend/.env to enable this feature.</p>
      </div>
    );
  }

  if (!data) return null;

  const { viral_videos = [], insights = [] } = data;

  return (
    <div className="space-y-5">
      {/* Viral Videos Grid */}
      {viral_videos.length > 0 ? (
        <div>
          <h3 className="text-sm font-semibold text-[#e4e4e7] mb-3">🔥 Similar Viral Videos</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {viral_videos.slice(0, 5).map((video, i) => (
              <motion.a
                key={video.video_id}
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card group hover:border-accent/30 transition-all duration-300 overflow-hidden cursor-pointer"
              >
                {/* Thumbnail */}
                {video.thumbnail && (
                  <div className="relative overflow-hidden">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 text-[10px] text-white flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {Math.floor(video.duration_seconds / 60)}:{String(video.duration_seconds % 60).padStart(2, '0')}
                    </div>
                  </div>
                )}

                <div className="p-3">
                  <h4 className="text-xs font-medium text-[#e4e4e7] line-clamp-2 mb-2 group-hover:text-accent transition-colors">
                    {video.title}
                  </h4>
                  <p className="text-[10px] text-[#71717a] mb-2">{video.channel}</p>

                  <div className="flex items-center gap-3 text-[10px]">
                    <span className="flex items-center gap-1 text-[#a1a1aa]">
                      <Eye className="w-3 h-3" />
                      {formatNumber(video.views)}
                    </span>
                    <span className="flex items-center gap-1 text-[#a1a1aa]">
                      <ThumbsUp className="w-3 h-3" />
                      {formatNumber(video.likes)}
                    </span>
                    <ExternalLink className="w-3 h-3 text-[#71717a] ml-auto" />
                  </div>

                  {video.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {video.tags.slice(0, 3).map((tag, j) => (
                        <span key={j} className="px-1.5 py-0.5 rounded text-[9px] bg-accent/10 text-accent/70 flex items-center gap-0.5">
                          <Tag className="w-2.5 h-2.5" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      ) : (
        <div className="glass-card p-8 text-center">
          <p className="text-sm text-[#a1a1aa]">No viral videos found for comparison.</p>
          <p className="text-xs text-[#71717a] mt-1">Try a more specific title or check your YouTube API key.</p>
        </div>
      )}

      {/* Insights */}
      {insights.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-[#e4e4e7] mb-3">💡 Viral Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {insights.map((insight, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`glass-card p-4 border-l-2 ${
                  insight.type === "strength" ? "border-l-green-500" :
                  insight.type === "warning" ? "border-l-orange-500" : "border-l-blue-500"
                }`}
              >
                <h4 className="text-xs font-semibold text-[#e4e4e7] mb-1">{insight.title}</h4>
                <p className="text-[11px] text-[#a1a1aa] leading-relaxed">{insight.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


function formatNumber(num) {
  if (!num) return "0";
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1) + "K";
  return num.toString();
}
