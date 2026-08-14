/**
 * @file SubscriptionsView.tsx
 * @description Subscriptions feed displaying latest uploads from followed channels and quick channel switching cards.
 */

import React from 'react';
import { Tv, CheckCircle2, BellRing, Sparkles } from 'lucide-react';
import { VideoCard } from '../video/VideoCard';
import { useAuth } from '../../context/AuthContext';
import { formatSubscribers } from '../../utils/formatters';

interface SubscriptionsViewProps {
  onSelectVideo: (videoId: string) => void;
  onSelectChannel: (channelId: string) => void;
}

export const SubscriptionsView: React.FC<SubscriptionsViewProps> = ({
  onSelectVideo,
  onSelectChannel
}) => {
  const { user, videos, channels, isSubscribed, toggleSubscribe } = useAuth();

  const subscribedChannels = channels.filter(ch => isSubscribed(ch.id));

  // Videos belonging to subscribed channels
  const subscriptionVideos = videos.filter(v => isSubscribed(v.channelId));

  return (
    <div id="subscriptions-view" className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Followed Creators Carousel / Avatars */}
      <div>
        <h2 className="text-lg font-bold text-[#EDEDED] mb-4">
          Subscribed Channels
        </h2>

        {subscribedChannels.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#16161B] border border-[#27272E] text-center space-y-3">
            <Tv className="w-8 h-8 text-[#71717A] mx-auto" />
            <h3 className="text-sm font-bold text-[#EDEDED]">
              You haven't subscribed to any channels yet
            </h3>
            <p className="text-xs text-[#71717A] max-w-sm mx-auto">
              Follow your favorite creators to see their newest releases right here.
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-2">
            {subscribedChannels.map(channel => (
              <div
                key={channel.id}
                onClick={() => onSelectChannel(channel.id)}
                className="flex flex-col items-center gap-1.5 p-3.5 rounded-2xl bg-[#16161B] hover:bg-[#1E1E26] border border-[#27272E] hover:border-rose-500/40 cursor-pointer min-w-[130px] transition-all group shrink-0"
              >
                <div className="w-14 h-14 rounded-full overflow-hidden bg-[#0D0D10] ring-2 ring-[#27272E] group-hover:ring-rose-500 transition-all">
                  <img
                    src={channel.avatar}
                    alt={channel.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-xs font-bold text-[#EDEDED] truncate max-w-[110px]">
                  {channel.name}
                </span>
                <span className="text-[10px] text-[#71717A]">
                  {formatSubscribers(channel.subscribersCount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Latest Feed from Subscriptions */}
      <div>
        <h2 className="text-lg font-bold text-[#EDEDED] mb-4">
          Latest Releases
        </h2>

        {subscriptionVideos.length === 0 ? (
          <div className="py-12 text-center text-[#71717A] text-xs">
            No recent videos from your subscriptions.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {subscriptionVideos.map(video => (
              <VideoCard
                key={video.id}
                video={video}
                onSelectVideo={onSelectVideo}
                onSelectChannel={onSelectChannel}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
