/**
 * @file ChannelView.tsx
 * @description Comprehensive Creator Channel page with banner header, custom video tabs (Uploads, Playlists, Community, About),
 * interactive polls, subscriber metrics, and featured video showcase.
 */

import React, { useState } from 'react';
import {
  CheckCircle2,
  Bell,
  BellRing,
  ExternalLink,
  Calendar,
  Eye,
  Film,
  PlaySquare,
  MessageSquare,
  ThumbsUp,
  Share2
} from 'lucide-react';
import { Channel, Video } from '../../types';
import { VideoCard } from '../video/VideoCard';
import { MOCK_COMMUNITY_POSTS, MOCK_PLAYLISTS } from '../../data/mockData';
import { formatSubscribers, formatViews, formatRelativeTime } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';

interface ChannelViewProps {
  channel: Channel;
  onSelectVideo: (videoId: string) => void;
}

type TabType = 'home' | 'videos' | 'playlists' | 'community' | 'about';

export const ChannelView: React.FC<ChannelViewProps> = ({ channel, onSelectVideo }) => {
  const {
    videos,
    isSubscribed,
    toggleSubscribe,
    getSubscriberCount,
    showToast
  } = useAuth();

  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [videoSort, setVideoSort] = useState<'latest' | 'popular' | 'oldest'>('latest');
  const [communityPosts, setCommunityPosts] = useState(
    MOCK_COMMUNITY_POSTS.filter(p => p.channelId === channel.id || channel.id === 'ch-tech-nexus')
  );

  const subscribed = isSubscribed(channel.id);
  const subscriberCount = getSubscriberCount(channel.id);

  // Channel videos
  const channelVideos = videos.filter(v => v.channelId === channel.id || v.channelName === channel.name);
  const featuredVideo = channelVideos[0] || videos[0];

  // Sorting
  const sortedVideos = [...channelVideos].sort((a, b) => {
    if (videoSort === 'popular') return b.views - a.views;
    if (videoSort === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const handleVotePoll = (postId: string, optionId: string) => {
    setCommunityPosts(prev =>
      prev.map(post => {
        if (post.id === postId && post.poll && !post.poll.userVotedOptionId) {
          return {
            ...post,
            poll: {
              ...post.poll,
              userVotedOptionId: optionId,
              totalVotes: post.poll.totalVotes + 1,
              options: post.poll.options.map(opt =>
                opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
              )
            }
          };
        }
        return post;
      })
    );
    showToast('Vote recorded on Community poll! 📊');
  };

  return (
    <div id="channel-view-container" className="w-full max-w-[1720px] mx-auto pb-12">
      {/* Channel Banner */}
      <div className="relative w-full h-36 sm:h-52 md:h-64 lg:h-72 rounded-2xl overflow-hidden bg-[#16161B] shadow-md border border-[#27272E]">
        <img
          src={channel.banner}
          alt={channel.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
      </div>

      {/* Channel Header Profile */}
      <div className="px-4 sm:px-8 pt-4 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1F1F24]">
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full overflow-hidden bg-[#16161B] ring-4 ring-[#0D0D10] shrink-0 shadow-lg -mt-10 sm:-mt-14 z-10">
            <img
              src={channel.avatar}
              alt={channel.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#EDEDED]">
                {channel.name}
              </h1>
              {channel.verified && (
                <CheckCircle2 className="w-5 h-5 text-rose-400 shrink-0" />
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A] font-medium">
              <span>{channel.handle}</span>
              <span>•</span>
              <span>{formatSubscribers(subscriberCount)}</span>
              <span>•</span>
              <span>{channelVideos.length} videos</span>
            </div>
            <p className="text-xs text-[#A1A1AA] line-clamp-1 max-w-xl">
              {channel.description}
            </p>
          </div>
        </div>

        {/* Subscribe Action */}
        <div className="flex items-center gap-3 self-start md:self-center">
          <button
            id="channel-subscribe-main-btn"
            onClick={() => toggleSubscribe(channel.id)}
            className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-200 flex items-center gap-2 shadow-sm ${
              subscribed
                ? 'bg-[#16161B] text-[#EDEDED] border border-[#27272E] hover:bg-[#1E1E26]'
                : 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/30 active:scale-95'
            }`}
          >
            {subscribed ? (
              <>
                <BellRing className="w-4 h-4 text-rose-400" />
                <span>Subscribed</span>
              </>
            ) : (
              <>
                <Bell className="w-4 h-4" />
                <span>Subscribe</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="px-4 sm:px-8 border-b border-[#1F1F24] flex gap-6 overflow-x-auto no-scrollbar">
        {[
          { key: 'home', label: 'Home' },
          { key: 'videos', label: `Videos (${channelVideos.length})` },
          { key: 'playlists', label: 'Playlists' },
          { key: 'community', label: 'Community' },
          { key: 'about', label: 'About' }
        ].map(tab => (
          <button
            key={tab.key}
            id={`channel-tab-${tab.key}`}
            onClick={() => setActiveTab(tab.key as TabType)}
            className={`py-3.5 text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === tab.key
                ? 'border-rose-500 text-rose-400'
                : 'border-transparent text-[#71717A] hover:text-[#EDEDED]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="px-4 sm:px-8 py-6">
        {/* Home Tab: Featured Video + Uploads Grid */}
        {activeTab === 'home' && (
          <div className="space-y-8">
            {featuredVideo && (
              <div
                onClick={() => onSelectVideo(featuredVideo.id)}
                className="group flex flex-col md:flex-row gap-6 p-4 rounded-2xl bg-[#16161B] hover:bg-[#1A1A20] border border-[#27272E] hover:border-[#3F3F46] cursor-pointer transition-all"
              >
                <div className="w-full md:w-96 aspect-video rounded-xl overflow-hidden bg-[#0D0D10] shrink-0 shadow-md">
                  <img
                    src={featuredVideo.thumbnailUrl}
                    alt={featuredVideo.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="flex-1 space-y-2 py-1">
                  <span className="px-2 py-0.5 rounded bg-rose-600/10 text-rose-400 text-xs font-bold uppercase tracking-wider border border-rose-500/20">
                    Featured Upload
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-[#EDEDED] group-hover:text-rose-400 transition-colors">
                    {featuredVideo.title}
                  </h3>
                  <div className="text-xs text-[#71717A]">
                    <span>{formatViews(featuredVideo.views)} views</span> •{' '}
                    <span>{formatRelativeTime(featuredVideo.createdAt)}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#A1A1AA] line-clamp-3 leading-relaxed">
                    {featuredVideo.description}
                  </p>
                </div>
              </div>
            )}

            <div>
              <h3 className="text-lg font-bold text-[#EDEDED] mb-4">
                Latest Uploads
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {channelVideos.map(vid => (
                  <VideoCard
                    key={vid.id}
                    video={vid}
                    onSelectVideo={onSelectVideo}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Videos Tab */}
        {activeTab === 'videos' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              {(['latest', 'popular', 'oldest'] as const).map(sort => (
                <button
                  key={sort}
                  onClick={() => setVideoSort(sort)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors border ${
                    videoSort === sort
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-[#16161B] text-[#A1A1AA] border-[#27272E] hover:text-[#EDEDED] hover:bg-[#1E1E26]'
                  }`}
                >
                  {sort}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {sortedVideos.map(vid => (
                <VideoCard
                  key={vid.id}
                  video={vid}
                  onSelectVideo={onSelectVideo}
                />
              ))}
            </div>
          </div>
        )}

        {/* Playlists Tab */}
        {activeTab === 'playlists' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {MOCK_PLAYLISTS.map(pl => (
              <div
                key={pl.id}
                onClick={() => onSelectVideo(pl.videoIds[0])}
                className="group flex flex-col cursor-pointer p-2.5 rounded-2xl bg-[#16161B] border border-[#27272E] hover:border-[#3F3F46] hover:bg-[#1E1E26] transition-all"
              >
                <div className="relative aspect-video rounded-xl overflow-hidden bg-[#0D0D10]">
                  <img src={pl.thumbnailUrl} alt={pl.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  <div className="absolute right-0 top-0 bottom-0 w-24 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center text-white text-xs font-bold gap-1">
                    <PlaySquare className="w-5 h-5 text-rose-400" />
                    <span>{pl.videoIds.length} videos</span>
                  </div>
                </div>
                <h4 className="text-sm font-bold text-[#EDEDED] mt-2.5 line-clamp-1 group-hover:text-rose-400 transition-colors">
                  {pl.title}
                </h4>
                <p className="text-xs text-[#71717A] line-clamp-2 mt-1">
                  {pl.description}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Community Tab */}
        {activeTab === 'community' && (
          <div className="max-w-2xl mx-auto space-y-6">
            {communityPosts.map(post => (
              <div
                key={post.id}
                className="p-5 rounded-2xl bg-[#16161B] border border-[#27272E] space-y-4"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={post.channelAvatar}
                    alt={post.channelName}
                    className="w-10 h-10 rounded-full object-cover ring-1 ring-[#27272E]"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-[#EDEDED]">
                      {post.channelName}
                    </h4>
                    <span className="text-[11px] text-[#71717A]">
                      {formatRelativeTime(post.createdAt)}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-[#EDEDED] leading-relaxed">
                  {post.content}
                </p>

                {post.imageUrl && (
                  <div className="rounded-xl overflow-hidden aspect-video bg-[#0D0D10] border border-[#27272E]">
                    <img src={post.imageUrl} alt="Post asset" className="w-full h-full object-cover" />
                  </div>
                )}

                {/* Poll voting */}
                {post.poll && (
                  <div className="space-y-2 pt-2">
                    <h5 className="text-xs font-bold text-[#EDEDED]">
                      {post.poll.question}
                    </h5>
                    <div className="space-y-1.5">
                      {post.poll.options.map(option => {
                        const percent =
                          post.poll!.totalVotes > 0
                            ? Math.round((option.votes / post.poll!.totalVotes) * 100)
                            : 0;
                        const isVoted = post.poll!.userVotedOptionId === option.id;

                        return (
                          <button
                            key={option.id}
                            disabled={!!post.poll!.userVotedOptionId}
                            onClick={() => handleVotePoll(post.id, option.id)}
                            className={`relative w-full p-2.5 rounded-xl border text-left text-xs font-semibold overflow-hidden transition-all ${
                              isVoted
                                ? 'border-rose-500 bg-rose-950/20 text-rose-400'
                                : 'border-[#27272E] hover:border-rose-500/50 text-[#EDEDED]'
                            }`}
                          >
                            <div
                              className="absolute top-0 bottom-0 left-0 bg-rose-600/15 transition-all duration-500"
                              style={{ width: `${percent}%` }}
                            />
                            <div className="relative flex justify-between items-center">
                              <span>{option.text}</span>
                              <span className="font-bold text-[#71717A]">{percent}%</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[11px] text-[#71717A]">
                      {post.poll.totalVotes.toLocaleString()} votes total
                    </p>
                  </div>
                )}

                {/* Likes & Comments */}
                <div className="flex items-center gap-4 pt-2 border-t border-[#1F1F24] text-xs text-[#71717A]">
                  <button className="flex items-center gap-1.5 hover:text-rose-400 transition-colors">
                    <ThumbsUp className="w-4 h-4" />
                    <span>{post.likes}</span>
                  </button>
                  <button className="flex items-center gap-1.5 hover:text-[#EDEDED] transition-colors">
                    <MessageSquare className="w-4 h-4" />
                    <span>{post.commentsCount} comments</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* About Tab */}
        {activeTab === 'about' && (
          <div className="max-w-3xl space-y-6">
            <div>
              <h3 className="text-base font-bold text-[#EDEDED] mb-2">
                Description
              </h3>
              <p className="text-sm text-[#A1A1AA] leading-relaxed whitespace-pre-line">
                {channel.description}
              </p>
            </div>

            <div className="pt-4 border-t border-[#1F1F24]">
              <h3 className="text-base font-bold text-[#EDEDED] mb-3">
                Channel Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#71717A]">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-rose-400" />
                  <span>Joined {channel.joinedDate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-rose-400" />
                  <span>
                    {channelVideos.reduce((acc, v) => acc + v.views, 0).toLocaleString()} Total Views
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-rose-400" />
                  <span>{channelVideos.length} Uploaded Videos</span>
                </div>
              </div>
            </div>

            {channel.links && channel.links.length > 0 && (
              <div className="pt-4 border-t border-[#1F1F24]">
                <h3 className="text-base font-bold text-[#EDEDED] mb-3">
                  Official Links
                </h3>
                <div className="flex flex-wrap gap-3">
                  {channel.links.map((link, idx) => (
                    <a
                      key={idx}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#16161B] border border-[#27272E] hover:border-rose-500/40 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{link.title}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
