/**
 * @file VideoCard.tsx
 * @description YouTube-grade video thumbnail card with high-performance hover preview animations,
 * interactive action overlays (Watch Later, Queue, Share), verified badges, and watch progress bars.
 */

import React, { useState, useRef } from 'react';
import {
  MoreVertical,
  Clock,
  ListPlus,
  Share2,
  CheckCircle2,
  Users,
  Play,
  Volume2,
  VolumeX
} from 'lucide-react';
import { Video } from '../../types';
import { formatViews, formatRelativeTime, formatDuration } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import { useWatchParty } from '../../context/WatchPartyContext';

interface VideoCardProps {
  video: Video;
  onSelectVideo: (videoId: string) => void;
  onSelectChannel?: (channelId: string) => void;
  onOpenShare?: (video: Video) => void;
  layout?: 'grid' | 'horizontal' | 'compact';
}

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  onSelectVideo,
  onSelectChannel,
  onOpenShare,
  layout = 'grid'
}) => {
  const { isWatchLater, toggleWatchLater, history, showToast } = useAuth();
  const { createRoom } = useWatchParty();

  const [isHovered, setIsHovered] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const hoverTimeoutRef = useRef<number | null>(null);

  // Check if video exists in user watch history to render progress indicator
  const historyItem = history.find(h => h.videoId === video.id);
  const progressPercent =
    historyItem && video.duration > 0
      ? Math.min(100, Math.round((historyItem.watchDuration / video.duration) * 100))
      : 0;

  const handleMouseEnter = () => {
    setIsHovered(true);
    // Delay preview playback by 400ms to avoid flashing during quick scrolling
    hoverTimeoutRef.current = window.setTimeout(() => {
      setIsVideoPlaying(true);
      if (previewVideoRef.current) {
        previewVideoRef.current.currentTime = 5;
        previewVideoRef.current.play().catch(() => {});
      }
    }, 400);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setIsVideoPlaying(false);
    setShowMenu(false);
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    if (previewVideoRef.current) {
      previewVideoRef.current.pause();
    }
  };

  const handleWatchPartyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    createRoom(video.id);
  };

  const handleWatchLaterClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWatchLater(video.id);
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onOpenShare) {
      onOpenShare(video);
    } else {
      navigator.clipboard.writeText(`${window.location.origin}/watch/${video.id}`);
      showToast('Video link copied to clipboard!');
    }
  };

  const handleChannelClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onSelectChannel) {
      onSelectChannel(video.channelId);
    }
  };

  /* Horizontal layout for Search Results or Watch Page Sidebar */
  if (layout === 'horizontal' || layout === 'compact') {
    return (
      <div
        id={`video-card-horizontal-${video.id}`}
        onClick={() => onSelectVideo(video.id)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`group flex ${
          layout === 'compact' ? 'gap-3' : 'gap-4'
        } cursor-pointer rounded-2xl p-2 transition-all duration-200 hover:bg-[#16161B] border border-transparent hover:border-[#27272E]`}
      >
        {/* Thumbnail Container */}
        <div
          className={`relative ${
            layout === 'compact' ? 'w-40 sm:w-44' : 'w-48 sm:w-64'
          } aspect-video rounded-xl overflow-hidden bg-[#121215] shrink-0 shadow-sm transition-transform duration-300 group-hover:shadow-md border border-[#1F1F24]`}
        >
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* Duration Badge */}
          <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-white text-[11px] font-medium backdrop-blur-xs">
            {video.isLive ? (
              <span className="flex items-center gap-1 text-rose-500 font-bold">
                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse" />
                LIVE
              </span>
            ) : (
              formatDuration(video.duration)
            )}
          </div>

          {/* Watch Progress Bar */}
          {progressPercent > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#27272E]">
              <div className="h-full bg-rose-600" style={{ width: `${progressPercent}%` }} />
            </div>
          )}
        </div>

        {/* Video Info */}
        <div className="flex-1 min-w-0 py-0.5">
          <h4 className="text-sm font-semibold text-[#EDEDED] line-clamp-2 leading-snug group-hover:text-rose-400 transition-colors">
            {video.title}
          </h4>

          <div
            onClick={handleChannelClick}
            className="flex items-center gap-1.5 mt-1.5 text-xs text-[#A1A1AA] hover:text-[#EDEDED] transition-colors"
          >
            <span className="truncate font-medium">{video.channelName}</span>
            {video.verified && <CheckCircle2 className="w-3.5 h-3.5 text-[#71717A] shrink-0" />}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[#71717A] mt-1">
            <span>{formatViews(video.views)} views</span>
            <span>•</span>
            <span>{formatRelativeTime(video.createdAt)}</span>
          </div>

          {layout === 'horizontal' && video.description && (
            <p className="text-xs text-[#71717A] line-clamp-2 mt-2 leading-relaxed hidden sm:block">
              {video.description}
            </p>
          )}
        </div>
      </div>
    );
  }

  /* Standard Grid Layout */
  return (
    <div
      id={`video-card-grid-${video.id}`}
      onClick={() => onSelectVideo(video.id)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative flex flex-col cursor-pointer transition-all duration-300 rounded-2xl p-2 bg-[#121215]/60 hover:bg-[#16161B] border border-[#1F1F24] hover:border-[#27272E] hover:-translate-y-1 hover:shadow-xl hover:shadow-black/40"
    >
      {/* Thumbnail & Video Preview Stage */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#121215] shadow-sm border border-[#1F1F24]">
        {/* Main Static Thumbnail */}
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          loading="lazy"
          className={`w-full h-full object-cover transition-all duration-500 ${
            isVideoPlaying ? 'opacity-0 scale-105' : 'opacity-100 scale-100 group-hover:scale-105'
          }`}
        />

        {/* Hover Video Preview Player */}
        {isHovered && (
          <video
            ref={previewVideoRef}
            src={video.videoUrl}
            muted={isMuted}
            playsInline
            loop
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
              isVideoPlaying ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Duration Badge */}
        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/85 text-white text-xs font-semibold backdrop-blur-xs tracking-tight">
          {video.isLive ? (
            <span className="flex items-center gap-1.5 text-rose-500 font-bold">
              <span className="w-2 h-2 bg-rose-500 rounded-full animate-ping" />
              LIVE
            </span>
          ) : (
            formatDuration(video.duration)
          )}
        </div>

        {/* Quick Action Overlay Buttons (Appears smoothly on card hover) */}
        <div
          className={`absolute top-2 right-2 flex flex-col gap-1.5 transition-all duration-200 ${
            isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2 pointer-events-none'
          }`}
        >
          {/* Watch Later Quick Button */}
          <button
            id={`btn-watch-later-${video.id}`}
            onClick={handleWatchLaterClick}
            title={isWatchLater(video.id) ? 'Remove from Watch Later' : 'Watch Later'}
            className={`p-1.5 rounded-lg shadow-md backdrop-blur-md transition-all ${
              isWatchLater(video.id)
                ? 'bg-rose-600 text-white'
                : 'bg-black/75 hover:bg-black text-white hover:scale-110'
            }`}
          >
            <Clock className="w-4 h-4" />
          </button>

          {/* Watch Party Launch Button */}
          <button
            id={`btn-quick-party-${video.id}`}
            onClick={handleWatchPartyClick}
            title="Start Watch Party with Friends"
            className="p-1.5 rounded-lg bg-black/75 hover:bg-rose-600 text-white shadow-md backdrop-blur-md transition-all hover:scale-110"
          >
            <Users className="w-4 h-4" />
          </button>

          {/* Quick Share Button */}
          <button
            id={`btn-quick-share-${video.id}`}
            onClick={handleShareClick}
            title="Share Video"
            className="p-1.5 rounded-lg bg-black/75 hover:bg-black text-white shadow-md backdrop-blur-md transition-all hover:scale-110"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        {/* Audio Mute toggle during hover preview */}
        {isVideoPlaying && (
          <button
            onClick={e => {
              e.stopPropagation();
              setIsMuted(!isMuted);
            }}
            className="absolute top-2 left-2 p-1.5 rounded-lg bg-black/75 text-white hover:bg-black transition-all backdrop-blur-md"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        )}

        {/* Watch Progress Bar */}
        {progressPercent > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#27272E]">
            <div className="h-full bg-rose-600" style={{ width: `${progressPercent}%` }} />
          </div>
        )}
      </div>

      {/* Metadata Bar */}
      <div className="flex gap-3 mt-3 px-1">
        {/* Creator Channel Avatar */}
        <div
          onClick={handleChannelClick}
          className="relative w-9 h-9 rounded-full overflow-hidden bg-[#16161B] ring-1 ring-[#27272E] shrink-0 cursor-pointer hover:ring-2 hover:ring-rose-500 transition-all"
        >
          <img
            src={video.channelAvatar}
            alt={video.channelName}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Title & Stats */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-[#EDEDED] line-clamp-2 leading-snug group-hover:text-rose-400 transition-colors">
            {video.title}
          </h3>

          <div
            onClick={handleChannelClick}
            className="flex items-center gap-1 text-xs text-[#A1A1AA] hover:text-[#EDEDED] mt-1 cursor-pointer transition-colors"
          >
            <span className="truncate font-medium">{video.channelName}</span>
            {video.verified && <CheckCircle2 className="w-3.5 h-3.5 text-[#71717A] shrink-0" />}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#71717A] mt-0.5">
            <span>{formatViews(video.views)} views</span>
            <span>•</span>
            <span>{formatRelativeTime(video.createdAt)}</span>
          </div>
        </div>

        {/* Three Dots Menu Button */}
        <div className="relative">
          <button
            id={`btn-menu-${video.id}`}
            onClick={e => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-1 text-[#71717A] hover:text-[#EDEDED] rounded-full hover:bg-[#1E1E26] transition-colors"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {/* Context Dropdown Menu */}
          {showMenu && (
            <div
              className="absolute right-0 top-8 z-30 w-44 py-1.5 bg-[#16161B] rounded-2xl shadow-2xl border border-[#27272E] text-xs text-[#EDEDED]"
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => {
                  toggleWatchLater(video.id);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[#1E1E26] transition-colors text-left"
              >
                <Clock className="w-4 h-4" />
                <span>{isWatchLater(video.id) ? 'Remove Watch Later' : 'Save to Watch Later'}</span>
              </button>
              <button
                onClick={() => {
                  createRoom(video.id);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[#1E1E26] transition-colors text-left"
              >
                <Users className="w-4 h-4 text-rose-500" />
                <span>Start Watch Party</span>
              </button>
              <button
                onClick={() => {
                  handleShareClick({ stopPropagation: () => {} } as any);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[#1E1E26] transition-colors text-left"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Video</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
