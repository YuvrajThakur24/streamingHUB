/**
 * @file App.tsx
 * @description Master Application Coordinator for StreamHub Video Platform.
 * Seamlessly integrates Navbar, Sidebar, Category Filters, Dynamic Grid Discovery,
 * Adaptive Watch Page, Creator Channels, Synchronized Watch Parties, and Studio Modals.
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { VideoCategory, ViewType, Video } from './types';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { WatchPartyProvider, useWatchParty } from './context/WatchPartyContext';

import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { CategoryChips } from './components/home/CategoryChips';
import { VideoCard } from './components/video/VideoCard';
import { WatchView } from './components/video/WatchView';
import { WatchPartyView } from './components/party/WatchPartyView';
import { ChannelView } from './components/channel/ChannelView';
import { HistoryView } from './components/library/HistoryView';
import { SubscriptionsView } from './components/library/SubscriptionsView';
import { UploadModal } from './components/upload/UploadModal';
import { AuthModal } from './components/modals/AuthModal';
import { PremiumModal } from './components/premium/PremiumModal';
import { VoiceSearchModal } from './components/modals/VoiceSearchModal';
import { Toast } from './components/ui/Toast';
import { Flame, ThumbsUp, Sparkles, Search, Compass } from 'lucide-react';

const CATEGORIES: VideoCategory[] = [
  'All',
  'Technology',
  'Gaming',
  'Music',
  'Education',
  'Design',
  'Cinematic',
  'Travel'
];

function StreamHubMain() {
  const { videos, channels, user, searchQuery, setSearchQuery } = useAuth();
  const { currentRoom, leaveRoom } = useWatchParty();

  // Navigation State
  const [activeView, setActiveView] = useState<ViewType>('home');
  const [selectedVideoId, setSelectedVideoId] = useState<string>('v-1');
  const [selectedChannelId, setSelectedChannelId] = useState<string>('ch-tech-nexus');
  const [selectedCategory, setSelectedCategory] = useState<VideoCategory>('All');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Modal States
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);
  const [isVoiceSearchOpen, setIsVoiceSearchOpen] = useState(false);

  // If a watch party is active, switch to party view automatically
  React.useEffect(() => {
    if (currentRoom) {
      setSelectedVideoId(currentRoom.videoId);
      setActiveView('party');
    }
  }, [currentRoom]);

  // Current Video and Channel Object Lookups
  const activeVideo = useMemo(() => {
    return videos.find(v => v.id === selectedVideoId) || videos[0];
  }, [videos, selectedVideoId]);

  const activeChannel = useMemo(() => {
    return (
      channels.find(c => c.id === selectedChannelId) ||
      channels.find(c => c.name === activeVideo?.channelName) ||
      channels[0]
    );
  }, [channels, selectedChannelId, activeVideo]);

  // Filtered Videos for Discovery Feed
  const filteredVideos = useMemo(() => {
    let result = [...videos];

    if (selectedCategory !== 'All') {
      result = result.filter(v => v.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        v =>
          v.title.toLowerCase().includes(q) ||
          v.channelName.toLowerCase().includes(q) ||
          v.tags.some(t => t.toLowerCase().includes(q)) ||
          v.description.toLowerCase().includes(q)
      );
    }

    return result;
  }, [videos, selectedCategory, searchQuery]);

  // Navigation Handlers
  const handleSelectVideo = (videoId: string) => {
    setSelectedVideoId(videoId);
    setActiveView('watch');
  };

  const handleSelectChannel = (channelId: string) => {
    setSelectedChannelId(channelId);
    setActiveView('channel');
  };

  const handleSearchSubmit = (query: string) => {
    setSearchQuery(query);
    setActiveView('search');
  };

  const handleNavigateHome = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setActiveView('home');
  };

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 flex flex-col font-sans antialiased selection:bg-red-500 selection:text-white transition-colors duration-200">
      {/* Top Navbar */}
      <Navbar
        onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
        onOpenUpload={() => setIsUploadModalOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenPremium={() => setIsPremiumModalOpen(true)}
        onOpenVoiceSearch={() => setIsVoiceSearchOpen(true)}
        onNavigateHome={handleNavigateHome}
        onSearchSubmit={handleSearchSubmit}
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          isOpen={isSidebarOpen}
          activeView={activeView}
          onSelectView={view => {
            setActiveView(view);
            if (window.innerWidth < 768) {
              setIsSidebarOpen(false);
            }
          }}
          onSelectChannel={channelId => {
            handleSelectChannel(channelId);
            if (window.innerWidth < 768) {
              setIsSidebarOpen(false);
            }
          }}
          onOpenPremium={() => setIsPremiumModalOpen(true)}
        />

        {/* Backdrop for mobile sidebar drawer */}
        {isSidebarOpen && (
          <div
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-xs"
          />
        )}

        {/* Dynamic Main Content Canvas */}
        <main className="flex-1 overflow-y-auto min-h-0 bg-[#0A0A0B]">
          <AnimatePresence mode="wait">
            {/* View: Home Discovery Feed */}
            {activeView === 'home' && (
              <motion.div
                key="view-home"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 py-4 space-y-4"
              >
                {/* Horizontal Category Filters */}
                <CategoryChips
                  categories={CATEGORIES}
                  selectedCategory={selectedCategory}
                  onSelectCategory={cat => setSelectedCategory(cat)}
                />

                {/* Video Cards Grid */}
                {filteredVideos.length === 0 ? (
                  <div className="py-20 text-center space-y-3">
                    <Compass className="w-12 h-12 text-[#71717A] mx-auto" />
                    <h3 className="text-base font-bold text-[#EDEDED]">
                      No videos found in "{selectedCategory}"
                    </h3>
                    <p className="text-xs text-[#71717A]">
                      Try selecting another category chip or clear search filters.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-y-6 gap-x-4">
                    {filteredVideos.map(video => (
                      <VideoCard
                        key={video.id}
                        video={video}
                        onSelectVideo={handleSelectVideo}
                        onSelectChannel={handleSelectChannel}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* View: Search Results */}
            {activeView === 'search' && (
              <motion.div
                key="view-search"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-4"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#1F1F24]">
                  <div className="flex items-center gap-2">
                    <Search className="w-5 h-5 text-rose-500" />
                    <h2 className="text-lg font-bold text-[#EDEDED]">
                      Results for "{searchQuery}"
                    </h2>
                  </div>
                  <span className="text-xs text-[#71717A]">
                    {filteredVideos.length} videos found
                  </span>
                </div>

                <div className="space-y-4">
                  {filteredVideos.map(video => (
                    <VideoCard
                      key={video.id}
                      video={video}
                      layout="horizontal"
                      onSelectVideo={handleSelectVideo}
                      onSelectChannel={handleSelectChannel}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {/* View: Video Player Watch Page */}
            {activeView === 'watch' && activeVideo && (
              <motion.div
                key={`view-watch-${activeVideo.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <WatchView
                  video={activeVideo}
                  onSelectVideo={handleSelectVideo}
                  onSelectChannel={handleSelectChannel}
                  onOpenPremium={() => setIsPremiumModalOpen(true)}
                />
              </motion.div>
            )}

            {/* View: Synchronized Watch Party Room */}
            {activeView === 'party' && activeVideo && (
              <motion.div
                key="view-party"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <WatchPartyView
                  video={activeVideo}
                  onLeaveParty={() => setActiveView('watch')}
                  onSelectVideo={handleSelectVideo}
                />
              </motion.div>
            )}

            {/* View: Creator Channel Profile */}
            {activeView === 'channel' && activeChannel && (
              <motion.div
                key={`view-channel-${activeChannel.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChannelView
                  channel={activeChannel}
                  onSelectVideo={handleSelectVideo}
                />
              </motion.div>
            )}

            {/* View: Watch History */}
            {activeView === 'history' && (
              <motion.div
                key="view-history"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <HistoryView
                  onSelectVideo={handleSelectVideo}
                  onSelectChannel={handleSelectChannel}
                />
              </motion.div>
            )}

            {/* View: Subscriptions Feed */}
            {activeView === 'subscriptions' && (
              <motion.div
                key="view-subscriptions"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <SubscriptionsView
                  onSelectVideo={handleSelectVideo}
                  onSelectChannel={handleSelectChannel}
                />
              </motion.div>
            )}

            {/* View: Trending Videos */}
            {activeView === 'trending' && (
              <motion.div
                key="view-trending"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 py-6 space-y-6"
              >
                <div className="flex items-center gap-2.5 pb-3 border-b border-[#1F1F24]">
                  <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-rose-600 text-white font-bold shadow-md shadow-rose-600/30">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#EDEDED]">
                      Trending on StreamHub
                    </h2>
                    <p className="text-xs text-[#71717A]">
                      Most viewed and highest engagement videos across all creators today
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {[...videos]
                    .sort((a, b) => b.views - a.views)
                    .map(video => (
                      <VideoCard
                        key={video.id}
                        video={video}
                        onSelectVideo={handleSelectVideo}
                        onSelectChannel={handleSelectChannel}
                      />
                    ))}
                </div>
              </motion.div>
            )}

            {/* View: Liked Videos */}
            {activeView === 'liked' && (
              <motion.div
                key="view-liked"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 py-6 space-y-6"
              >
                <div className="flex items-center gap-2.5 pb-3 border-b border-[#1F1F24]">
                  <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-rose-600 text-white font-bold shadow-md shadow-rose-600/30">
                    <ThumbsUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#EDEDED]">
                      Liked Videos
                    </h2>
                    <p className="text-xs text-[#71717A]">
                      {user?.likedVideoIds.length || 0} videos saved to your liked playlist
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {videos
                    .filter(v => user?.likedVideoIds.includes(v.id))
                    .map(video => (
                      <VideoCard
                        key={video.id}
                        video={video}
                        onSelectVideo={handleSelectVideo}
                        onSelectChannel={handleSelectChannel}
                      />
                    ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Studio Upload Modal */}
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUploadComplete={newVideoId => {
          setSelectedVideoId(newVideoId);
          setActiveView('watch');
        }}
      />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Stripe Subscription Upgrade Modal */}
      <PremiumModal
        isOpen={isPremiumModalOpen}
        onClose={() => setIsPremiumModalOpen(false)}
      />

      {/* Voice Search Speech Capture Modal */}
      <VoiceSearchModal
        isOpen={isVoiceSearchOpen}
        onClose={() => setIsVoiceSearchOpen(false)}
        onSearch={handleSearchSubmit}
      />

      {/* Universal Floating Toast Notifications */}
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WatchPartyProvider>
          <StreamHubMain />
        </WatchPartyProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
