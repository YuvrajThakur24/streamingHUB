/**
 * @file HistoryView.tsx
 * @description Watch History and User Library component featuring history search,
 * watch progress resume indicators, individual item removal, and full history purge.
 */

import React, { useState } from 'react';
import {
  History,
  Trash2,
  Search,
  Clock,
  Play,
  CheckCircle2,
  ListVideo,
  ThumbsUp,
  Flame,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatViews, formatRelativeTime, formatDuration } from '../../utils/formatters';

interface HistoryViewProps {
  onSelectVideo: (videoId: string) => void;
  onSelectChannel: (channelId: string) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ onSelectVideo, onSelectChannel }) => {
  const { history, removeHistoryItem, clearAllHistory, showToast } = useAuth();
  const [historySearch, setHistorySearch] = useState('');

  const filteredHistory = history.filter(item =>
    item.video.title.toLowerCase().includes(historySearch.toLowerCase()) ||
    item.video.channelName.toLowerCase().includes(historySearch.toLowerCase())
  );

  return (
    <div id="history-view-container" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left / History Videos List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1F1F24]">
            <div className="flex items-center gap-2.5">
              <History className="w-6 h-6 text-rose-500" />
              <h1 className="text-xl sm:text-2xl font-bold text-[#EDEDED]">
                Watch History
              </h1>
            </div>
            <span className="text-xs text-[#71717A] font-medium">
              {filteredHistory.length} videos recorded
            </span>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-[#16161B] border border-[#27272E] text-[#71717A] mx-auto">
                <History className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-[#EDEDED]">
                {historySearch ? 'No videos match your search' : 'No watch history yet'}
              </h3>
              <p className="text-xs text-[#71717A] max-w-sm mx-auto">
                Videos you watch on StreamHub will show up here with your exact playback resume point.
              </p>
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              {filteredHistory.map(item => {
                const percent =
                  item.video.duration > 0
                    ? Math.min(100, Math.round((item.watchDuration / item.video.duration) * 100))
                    : 0;

                return (
                  <div
                    key={item.id}
                    id={`history-item-${item.videoId}`}
                    className="group relative flex flex-col sm:flex-row gap-3 sm:gap-4 p-3 rounded-2xl bg-[#16161B] hover:bg-[#1A1A20] transition-all border border-[#27272E] hover:border-[#3F3F46]"
                  >
                    {/* Thumbnail with Resume Progress Bar */}
                    <div
                      onClick={() => onSelectVideo(item.videoId)}
                      className="relative w-full sm:w-56 aspect-video rounded-xl overflow-hidden bg-[#0D0D10] shrink-0 cursor-pointer shadow-sm"
                    >
                      <img
                        src={item.video.thumbnailUrl}
                        alt={item.video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/85 text-[#EDEDED] text-[11px] font-medium backdrop-blur-xs">
                        {formatDuration(item.video.duration)}
                      </div>

                      {/* Rose Progress Bar */}
                      <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#27272E]">
                        <div className="h-full bg-rose-600" style={{ width: `${percent}%` }} />
                      </div>
                    </div>

                    {/* Metadata & Actions */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                      <div>
                        <h3
                          onClick={() => onSelectVideo(item.videoId)}
                          className="text-sm font-bold text-[#EDEDED] line-clamp-2 cursor-pointer hover:text-rose-400 transition-colors"
                        >
                          {item.video.title}
                        </h3>
                        <div
                          onClick={() => onSelectChannel(item.video.channelId)}
                          className="flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-[#EDEDED] mt-1 cursor-pointer transition-colors"
                        >
                          <span>{item.video.channelName}</span>
                          {item.video.verified && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          )}
                        </div>
                        <div className="text-[11px] text-[#71717A] mt-1">
                          <span>{formatViews(item.video.views)} views</span> •{' '}
                          <span>Watched {formatRelativeTime(item.watchedAt)}</span>
                        </div>
                      </div>

                      {/* Resume hint */}
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-[11px] font-semibold text-rose-400">
                          {percent >= 90
                            ? '✓ Finished watching'
                            : `Resume at ${formatDuration(item.watchDuration)} (${percent}%)`}
                        </span>

                        <button
                          onClick={() => removeHistoryItem(item.videoId)}
                          title="Remove from history"
                          className="p-1.5 text-[#71717A] hover:text-rose-400 hover:bg-[#1E1E26] rounded-lg transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right / History Search & Management Hub */}
        <div className="lg:col-span-4 space-y-5">
          {/* History Search */}
          <div className="p-4 bg-[#16161B] rounded-2xl border border-[#27272E] space-y-4">
            <h3 className="text-sm font-bold text-[#EDEDED]">
              Search History
            </h3>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#71717A]" />
              <input
                id="search-history-input"
                type="text"
                value={historySearch}
                onChange={e => setHistorySearch(e.target.value)}
                placeholder="Search watched videos..."
                className="w-full pl-9 pr-3 py-2 bg-[#121215] text-[#EDEDED] text-xs rounded-xl border border-[#27272E] focus:border-rose-500 focus:outline-none placeholder-[#71717A]"
              />
            </div>
          </div>

          {/* Management Actions */}
          <div className="p-4 bg-[#16161B] rounded-2xl border border-[#27272E] space-y-3">
            <h3 className="text-sm font-bold text-[#EDEDED]">
              History Controls
            </h3>
            <button
              id="clear-all-history-btn"
              onClick={clearAllHistory}
              disabled={history.length === 0}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#121215] hover:bg-rose-950/30 border border-[#27272E] text-[#EDEDED] hover:text-rose-400 disabled:opacity-50 text-xs font-bold rounded-xl transition-all"
            >
              <Trash2 className="w-4 h-4 text-rose-500" />
              <span>Clear All Watch History</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
