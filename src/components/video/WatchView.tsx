/**
 * @file WatchView.tsx
 * @description Primary Watch interface featuring adaptive player integration, creator subscribe controls,
 * interactive like/dislike ratios, synchronized watch party launcher, timestamped description parser,
 * multi-threaded comment system, and dynamic recommendations.
 */

import React, { useState, useEffect } from 'react';
import {
  ThumbsUp,
  ThumbsDown,
  Share2,
  Clock,
  Download,
  Users,
  Bell,
  BellRing,
  MoreHorizontal,
  Sparkles,
  CheckCircle2,
  MessageSquare,
  Flame,
  Send,
  CornerDownRight,
  Heart
} from 'lucide-react';
import { Video, Comment } from '../../types';
import { CustomVideoPlayer } from './CustomVideoPlayer';
import { VideoCard } from './VideoCard';
import { ShareModal } from '../modals/ShareModal';
import { formatViews, formatRelativeTime, formatSubscribers } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import { useWatchParty } from '../../context/WatchPartyContext';

interface WatchViewProps {
  video: Video;
  onSelectVideo: (videoId: string) => void;
  onSelectChannel: (channelId: string) => void;
  onOpenPremium: () => void;
}

export const WatchView: React.FC<WatchViewProps> = ({
  video,
  onSelectVideo,
  onSelectChannel,
  onOpenPremium
}) => {
  const {
    user,
    videos,
    comments,
    isSubscribed,
    toggleSubscribe,
    getSubscriberCount,
    isLiked,
    isDisliked,
    toggleLike,
    toggleDislike,
    isWatchLater,
    toggleWatchLater,
    recordWatchProgress,
    addComment,
    toggleCommentLike,
    showToast
  } = useAuth();

  const { createRoom } = useWatchParty();

  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentSort, setCommentSort] = useState<'top' | 'newest'>('top');
  const [replyingToCommentId, setReplyingToCommentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [currentPlaybackTime, setCurrentPlaybackTime] = useState(0);
  const [autoplayNext, setAutoplayNext] = useState(true);

  // Scroll to top on video change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [video.id]);

  const videoComments = comments[video.id] || [];
  const subscribed = isSubscribed(video.channelId);
  const subscriberCount = getSubscriberCount(video.channelId);
  const liked = isLiked(video.id);
  const disliked = isDisliked(video.id);
  const watchLater = isWatchLater(video.id);

  // Recommended list excluding current video
  const recommendedVideos = videos.filter(v => v.id !== video.id);

  const handleTimeUpdate = (current: number, duration: number) => {
    setCurrentPlaybackTime(current);
    recordWatchProgress(video.id, current, duration);
  };

  const handleAutoplayEnded = () => {
    if (autoplayNext && recommendedVideos.length > 0) {
      showToast(`Autoplaying: ${recommendedVideos[0].title.substring(0, 30)}...`);
      onSelectVideo(recommendedVideos[0].id);
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(video.id, commentText);
    setCommentText('');
  };

  const handleReplySubmit = (commentId: string) => {
    if (!replyText.trim()) return;
    addComment(video.id, replyText, commentId);
    setReplyText('');
    setReplyingToCommentId(null);
  };

  const handleDownloadClick = () => {
    if (!user?.isPremium) {
      onOpenPremium();
    } else {
      showToast('Downloading 1080p offline copy to browser storage... 📥');
    }
  };

  const handleStartParty = () => {
    createRoom(video.id);
  };

  // Clickable timestamp processor for video description
  const renderDescriptionWithLinks = (text: string) => {
    return text.split('\n').map((line, lineIdx) => {
      // Highlight timestamps (e.g. 0:00, 3:40)
      const timestampMatch = line.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*(.+)$/);
      if (timestampMatch) {
        return (
          <div key={lineIdx} className="my-1">
            <button
              onClick={() => {
                const parts = timestampMatch[1].split(':').map(Number);
                const seconds = parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0] * 3600 + parts[1] * 60 + parts[2];
                const videoEl = document.getElementById('html5-video-element') as HTMLVideoElement;
                if (videoEl) {
                  videoEl.currentTime = seconds;
                  videoEl.play().catch(() => {});
                }
              }}
              className="text-red-500 hover:text-red-400 font-semibold hover:underline mr-2"
            >
              {timestampMatch[1]}
            </button>
            <span className="text-neutral-800 dark:text-neutral-200">{timestampMatch[2]}</span>
          </div>
        );
      }

      return (
        <p key={lineIdx} className="min-h-4">
          {line}
        </p>
      );
    });
  };

  return (
    <div id="watch-view-container" className="w-full max-w-[1720px] mx-auto px-2 sm:px-4 lg:px-6 py-4">
      <div className={`grid gap-6 ${isTheaterMode ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
        {/* Left / Primary Column */}
        <div className={isTheaterMode ? 'w-full' : 'lg:col-span-8 xl:col-span-8'}>
          {/* Custom Adaptive Video Player */}
          <CustomVideoPlayer
            video={video}
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleAutoplayEnded}
            isTheaterMode={isTheaterMode}
            onToggleTheater={() => setIsTheaterMode(!isTheaterMode)}
          />

          {/* Video Metadata & Action Hub */}
          <div className="mt-4 space-y-3">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-neutral-900 dark:text-white leading-tight">
              {video.title}
            </h1>

            {/* Creator Bar & Interactive Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#1F1F24]">
              {/* Creator Info */}
              <div className="flex items-center gap-3">
                <div
                  onClick={() => onSelectChannel(video.channelId)}
                  className="w-11 h-11 rounded-full overflow-hidden bg-[#16161B] cursor-pointer ring-1 ring-[#27272E] hover:ring-2 hover:ring-rose-500 transition-all shrink-0"
                >
                  <img
                    src={video.channelAvatar}
                    alt={video.channelName}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div>
                  <div
                    onClick={() => onSelectChannel(video.channelId)}
                    className="flex items-center gap-1.5 font-bold text-sm text-[#EDEDED] hover:text-rose-400 cursor-pointer transition-colors"
                  >
                    <span>{video.channelName}</span>
                    {video.verified && (
                      <CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[#71717A]">
                    {formatSubscribers(subscriberCount)}
                  </p>
                </div>

                {/* Subscribe Button */}
                <button
                  id="watch-subscribe-btn"
                  onClick={() => toggleSubscribe(video.channelId)}
                  className={`ml-2 px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-1.5 shadow-sm ${
                    subscribed
                      ? 'bg-[#16161B] text-[#EDEDED] border border-[#27272E] hover:bg-[#1E1E26]'
                      : 'bg-rose-600 text-white hover:bg-rose-700 active:scale-95 shadow-rose-600/30'
                  }`}
                >
                  {subscribed ? (
                    <>
                      <BellRing className="w-3.5 h-3.5 text-rose-400" />
                      <span>Subscribed</span>
                    </>
                  ) : (
                    <>
                      <Bell className="w-3.5 h-3.5" />
                      <span>Subscribe</span>
                    </>
                  )}
                </button>
              </div>

              {/* Action Buttons Row */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Like / Dislike Pill */}
                <div className="inline-flex items-center rounded-full bg-[#16161B] border border-[#27272E] overflow-hidden">
                  <button
                    id="watch-like-btn"
                    onClick={() => toggleLike(video.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold hover:bg-[#1E1E26] transition-colors ${
                      liked ? 'text-rose-400' : 'text-[#EDEDED]'
                    }`}
                  >
                    <ThumbsUp className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                    <span>{formatViews(video.likes)}</span>
                  </button>
                  <div className="w-[1px] h-5 bg-[#27272E]" />
                  <button
                    id="watch-dislike-btn"
                    onClick={() => toggleDislike(video.id)}
                    className={`px-3 py-2 text-xs hover:bg-[#1E1E26] transition-colors ${
                      disliked ? 'text-rose-400' : 'text-[#EDEDED]'
                    }`}
                  >
                    <ThumbsDown className={`w-4 h-4 ${disliked ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Watch Party Button */}
                <button
                  id="watch-start-party-btn"
                  onClick={handleStartParty}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 active:scale-95 text-white text-xs font-bold shadow-md shadow-rose-600/30 transition-all"
                >
                  <Users className="w-4 h-4" />
                  <span>Watch Party</span>
                </button>

                {/* Share Button */}
                <button
                  id="watch-share-btn"
                  onClick={() => setIsShareModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#16161B] text-[#EDEDED] hover:bg-[#1E1E26] border border-[#27272E] text-xs font-semibold transition-colors"
                >
                  <Share2 className="w-4 h-4 text-[#A1A1AA]" />
                  <span>Share</span>
                </button>

                {/* Watch Later / Save */}
                <button
                  id="watch-save-btn"
                  onClick={() => toggleWatchLater(video.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors border ${
                    watchLater
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-[#16161B] text-[#EDEDED] border-[#27272E] hover:bg-[#1E1E26]'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  <span>{watchLater ? 'Saved' : 'Watch Later'}</span>
                </button>

                {/* Download Offline */}
                <button
                  id="watch-download-btn"
                  onClick={handleDownloadClick}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#16161B] text-[#EDEDED] border border-[#27272E] hover:bg-[#1E1E26] text-xs font-semibold transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                  {!user?.isPremium && (
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 ml-0.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Expandable Description Card */}
            <div
              id="watch-description-box"
              onClick={() => !isDescriptionExpanded && setIsDescriptionExpanded(true)}
              className="p-4 bg-[#16161B] border border-[#27272E] hover:border-[#3F3F46] rounded-2xl transition-colors cursor-pointer"
            >
              <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#EDEDED] mb-2">
                <span>{video.views.toLocaleString()} views</span>
                <span>•</span>
                <span>{formatRelativeTime(video.createdAt)}</span>
                <span className="px-2 py-0.5 rounded bg-[#1F1F24] text-[#A1A1AA] font-medium border border-[#27272E]">
                  #{video.category}
                </span>
                {video.tags.map((tag, i) => (
                  <span key={i} className="text-rose-400 font-medium">
                    #{tag}
                  </span>
                ))}
              </div>

              <div
                className={`text-xs md:text-sm text-[#A1A1AA] leading-relaxed font-sans ${
                  isDescriptionExpanded ? '' : 'line-clamp-3'
                }`}
              >
                {renderDescriptionWithLinks(video.description)}
              </div>

              <button
                id="toggle-description-btn"
                onClick={e => {
                  e.stopPropagation();
                  setIsDescriptionExpanded(!isDescriptionExpanded);
                }}
                className="mt-2 text-xs font-bold text-[#EDEDED] hover:text-rose-400"
              >
                {isDescriptionExpanded ? 'Show less' : '...more'}
              </button>
            </div>

            {/* Comments Section */}
            <div id="watch-comments-section" className="pt-6 space-y-6">
              {/* Comments Header & Sorter */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h3 className="text-base sm:text-lg font-bold text-[#EDEDED]">
                    {videoComments.length} Comments
                  </h3>
                  <div className="flex items-center gap-1 p-1 bg-[#16161B] border border-[#27272E] rounded-xl text-xs font-semibold">
                    <button
                      onClick={() => setCommentSort('top')}
                      className={`px-2.5 py-1 rounded-lg transition-colors ${
                        commentSort === 'top'
                          ? 'bg-[#1F1F24] text-[#EDEDED] shadow-xs'
                          : 'text-[#71717A]'
                      }`}
                    >
                      Top Comments
                    </button>
                    <button
                      onClick={() => setCommentSort('newest')}
                      className={`px-2.5 py-1 rounded-lg transition-colors ${
                        commentSort === 'newest'
                          ? 'bg-[#1F1F24] text-[#EDEDED] shadow-xs'
                          : 'text-[#71717A]'
                      }`}
                    >
                      Newest First
                    </button>
                  </div>
                </div>
              </div>

              {/* Add New Comment Box */}
              <form onSubmit={handleCommentSubmit} className="flex gap-3">
                <div className="w-9 h-9 rounded-full overflow-hidden bg-[#16161B] shrink-0 ring-1 ring-[#27272E]">
                  <img
                    src={user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}
                    alt="User"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <input
                    id="new-comment-input"
                    type="text"
                    value={commentText}
                    onChange={e => setCommentText(e.target.value)}
                    placeholder="Add a friendly comment..."
                    className="w-full px-3 py-2 bg-[#16161B] text-[#EDEDED] text-sm rounded-xl border border-[#27272E] focus:border-rose-500 focus:outline-none transition-colors placeholder-[#71717A]"
                  />
                  {commentText.trim() && (
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setCommentText('')}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#A1A1AA] hover:bg-[#1E1E26]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-md shadow-rose-600/30"
                      >
                        Comment
                      </button>
                    </div>
                  )}
                </div>
              </form>

              {/* Comments Stream */}
              <div className="space-y-5 pt-2">
                {videoComments.map(comment => (
                  <div key={comment.id} className="flex gap-3 group">
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-[#16161B] shrink-0 ring-1 ring-[#27272E]">
                      <img
                        src={comment.userAvatar}
                        alt={comment.userName}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#EDEDED]">
                          {comment.userName}
                        </span>
                        {comment.isPinned && (
                          <span className="px-1.5 py-0.5 rounded bg-[#1F1F24] border border-[#27272E] text-[10px] font-bold text-[#EDEDED]">
                            📌 Pinned by creator
                          </span>
                        )}
                        <span className="text-[11px] text-[#71717A]">
                          {formatRelativeTime(comment.createdAt)}
                        </span>
                      </div>

                      <p className="text-xs md:text-sm text-[#A1A1AA] leading-relaxed">
                        {comment.content}
                      </p>

                      {/* Comment Actions (Like, Dislike, Reply) */}
                      <div className="flex items-center gap-4 pt-1">
                        <button
                          onClick={() => toggleCommentLike(video.id, comment.id)}
                          className={`flex items-center gap-1 text-xs transition-colors ${
                            comment.isLiked
                              ? 'text-rose-400 font-bold'
                              : 'text-[#71717A] hover:text-[#EDEDED]'
                          }`}
                        >
                          <ThumbsUp className={`w-3.5 h-3.5 ${comment.isLiked ? 'fill-current' : ''}`} />
                          <span>{comment.likes > 0 ? comment.likes : ''}</span>
                        </button>

                        <button
                          onClick={() =>
                            setReplyingToCommentId(
                              replyingToCommentId === comment.id ? null : comment.id
                            )
                          }
                          className="text-xs font-semibold text-[#71717A] hover:text-[#EDEDED] transition-colors"
                        >
                          Reply
                        </button>

                        {comment.isHeartedByCreator && (
                          <div
                            title={`Hearted by ${video.channelName}`}
                            className="flex items-center gap-1 text-[11px] text-rose-500 font-medium"
                          >
                            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                          </div>
                        )}
                      </div>

                      {/* Reply Input */}
                      {replyingToCommentId === comment.id && (
                        <div className="flex gap-2 pt-2">
                          <input
                            type="text"
                            value={replyText}
                            onChange={e => setReplyText(e.target.value)}
                            placeholder={`Reply to ${comment.userName}...`}
                            className="flex-1 px-3 py-1.5 bg-[#16161B] text-[#EDEDED] rounded-xl text-xs border border-[#27272E] focus:border-rose-500 focus:outline-none placeholder-[#71717A]"
                          />
                          <button
                            onClick={() => handleReplySubmit(comment.id)}
                            className="px-3 py-1.5 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700"
                          >
                            Reply
                          </button>
                        </div>
                      )}

                      {/* Replies List */}
                      {comment.replies && comment.replies.length > 0 && (
                        <div className="pl-4 border-l-2 border-[#1F1F24] space-y-3 mt-3">
                          {comment.replies.map(reply => (
                            <div key={reply.id} className="flex gap-2.5">
                              <div className="w-7 h-7 rounded-full overflow-hidden bg-[#16161B] shrink-0 ring-1 ring-[#27272E]">
                                <img
                                  src={reply.userAvatar}
                                  alt={reply.userName}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-[#EDEDED]">
                                    {reply.userName}
                                  </span>
                                  <span className="text-[10px] text-[#71717A]">
                                    {formatRelativeTime(reply.createdAt)}
                                  </span>
                                </div>
                                <p className="text-xs text-[#A1A1AA]">
                                  {reply.content}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right / Recommended Videos Sidebar */}
        <div className={isTheaterMode ? 'w-full mt-6' : 'lg:col-span-4 xl:col-span-4 space-y-4'}>
          {/* Autoplay Next Toggle Bar */}
          <div className="flex items-center justify-between px-1">
            <span className="text-sm font-bold text-neutral-900 dark:text-white">
              Up Next
            </span>
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Autoplay
              </span>
              <input
                id="autoplay-next-toggle"
                type="checkbox"
                checked={autoplayNext}
                onChange={e => setAutoplayNext(e.target.checked)}
                className="w-4 h-4 text-red-600 rounded focus:ring-red-500 cursor-pointer"
              />
            </label>
          </div>

          {/* Recommended Horizontal Cards List */}
          <div className="space-y-3">
            {recommendedVideos.map(recVideo => (
              <VideoCard
                key={recVideo.id}
                video={recVideo}
                layout="compact"
                onSelectVideo={onSelectVideo}
                onSelectChannel={onSelectChannel}
                onOpenShare={v => {
                  setIsShareModalOpen(true);
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Share Modal Dialog */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        video={video}
        currentTime={currentPlaybackTime}
      />
    </div>
  );
};
