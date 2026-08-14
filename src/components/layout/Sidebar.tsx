/**
 * @file Sidebar.tsx
 * @description Responsive collapsible sidebar navigation supporting full drawer and compact mini layouts,
 * subscribed channel feeds, active view indicators, and quick library shortcuts.
 */

import React from 'react';
import {
  Home,
  Tv,
  History,
  Clock,
  ThumbsUp,
  Flame,
  Gamepad2,
  Music2,
  Cpu,
  Compass,
  Sparkles,
  Users,
  Video,
  FolderHeart,
  HelpCircle,
  Radio
} from 'lucide-react';
import { ViewType } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  activeView: ViewType;
  onSelectView: (view: ViewType) => void;
  onSelectChannel: (channelId: string) => void;
  onOpenPremium: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  activeView,
  onSelectView,
  onSelectChannel,
  onOpenPremium
}) => {
  const { user, channels, isSubscribed } = useAuth();

  const subscribedChannels = channels.filter(ch => isSubscribed(ch.id));

  const mainNavItems = [
    { key: 'home', label: 'Home', icon: Home },
    { key: 'subscriptions', label: 'Subscriptions', icon: Tv },
    { key: 'trending', label: 'Trending', icon: Flame }
  ];

  const libraryItems = [
    { key: 'history', label: 'History', icon: History },
    { key: 'liked', label: 'Liked Videos', icon: ThumbsUp }
  ];

  const exploreCategories = [
    { label: 'Technology', icon: Cpu },
    { label: 'Gaming', icon: Gamepad2 },
    { label: 'Music', icon: Music2 },
    { label: 'Travel', icon: Compass }
  ];

  /* Compact Mini Sidebar (When closed on Desktop) */
  if (!isOpen) {
    return (
      <aside
        id="mini-sidebar"
        className="hidden md:flex flex-col items-center py-3 w-18 bg-[#121215] border-r border-[#1F1F24] shrink-0 select-none z-20"
      >
        <div className="space-y-4 w-full px-1">
          {mainNavItems.map(item => {
            const Icon = item.icon;
            const isActive = activeView === item.key;
            return (
              <button
                key={item.key}
                id={`mini-nav-${item.key}`}
                onClick={() => onSelectView(item.key as ViewType)}
                className={`flex flex-col items-center justify-center w-full py-2.5 rounded-xl text-[10px] font-semibold transition-all ${
                  isActive
                    ? 'text-rose-400 bg-rose-950/30'
                    : 'text-[#71717A] hover:bg-[#16161B] hover:text-[#EDEDED]'
                }`}
              >
                <Icon className="w-5 h-5 mb-1" />
                <span className="truncate max-w-[56px]">{item.label}</span>
              </button>
            );
          })}

          <button
            id="mini-nav-history"
            onClick={() => onSelectView('history')}
            className={`flex flex-col items-center justify-center w-full py-2.5 rounded-xl text-[10px] font-semibold transition-all ${
              activeView === 'history'
                ? 'text-rose-400 bg-rose-950/30'
                : 'text-[#71717A] hover:bg-[#16161B] hover:text-[#EDEDED]'
            }`}
          >
            <History className="w-5 h-5 mb-1" />
            <span>History</span>
          </button>
        </div>
      </aside>
    );
  }

  /* Full Expanded Sidebar */
  return (
    <aside
      id="full-sidebar"
      className="fixed md:static inset-y-0 left-0 z-30 w-60 bg-[#121215] border-r border-[#1F1F24] flex flex-col justify-between py-3 overflow-y-auto shrink-0 select-none shadow-xl md:shadow-none"
    >
      <div className="space-y-6 px-3">
        {/* Main Section */}
        <div className="space-y-1">
          {mainNavItems.map(item => {
            const Icon = item.icon;
            const isActive = activeView === item.key;
            return (
              <button
                key={item.key}
                id={`sidebar-nav-${item.key}`}
                onClick={() => onSelectView(item.key as ViewType)}
                className={`w-full flex items-center gap-4 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#1E1E26] text-white border border-[#27272E]'
                    : 'text-[#A1A1AA] hover:bg-[#16161B] hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-rose-400' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="h-[1px] bg-[#1F1F24]" />

        {/* You / Library Section */}
        <div className="space-y-1">
          <div className="px-3 text-[11px] font-bold text-[#71717A] uppercase tracking-wider mb-1">
            You & Library
          </div>
          {libraryItems.map(item => {
            const Icon = item.icon;
            const isActive = activeView === item.key;
            return (
              <button
                key={item.key}
                id={`sidebar-library-${item.key}`}
                onClick={() => onSelectView(item.key as ViewType)}
                className={`w-full flex items-center gap-4 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#1E1E26] text-white border border-[#27272E]'
                    : 'text-[#A1A1AA] hover:bg-[#16161B] hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-rose-400' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="h-[1px] bg-[#1F1F24]" />

        {/* Subscriptions List */}
        <div className="space-y-1">
          <div className="px-3 text-[11px] font-bold text-[#71717A] uppercase tracking-wider mb-1">
            Subscriptions
          </div>
          {subscribedChannels.length === 0 ? (
            <p className="px-3 text-xs text-[#71717A]">No subscriptions yet</p>
          ) : (
            subscribedChannels.map(channel => (
              <button
                key={channel.id}
                id={`sidebar-ch-${channel.id}`}
                onClick={() => onSelectChannel(channel.id)}
                className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-medium text-[#A1A1AA] hover:text-[#EDEDED] hover:bg-[#16161B] transition-colors group"
              >
                <div className="flex items-center gap-3 truncate">
                  <img
                    src={channel.avatar}
                    alt={channel.name}
                    className="w-6 h-6 rounded-full object-cover shrink-0 ring-1 ring-[#27272E]"
                  />
                  <span className="truncate font-semibold">{channel.name}</span>
                </div>
                {channel.id === 'ch-lofi-beats' && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" title="Live Now" />
                )}
              </button>
            ))
          )}
        </div>

        <div className="h-[1px] bg-[#1F1F24]" />

        {/* Explore Categories */}
        <div className="space-y-1">
          <div className="px-3 text-[11px] font-bold text-[#71717A] uppercase tracking-wider mb-1">
            Explore
          </div>
          {exploreCategories.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                onClick={() => onSelectView('home')}
                className="w-full flex items-center gap-4 px-3 py-2 rounded-xl text-xs font-semibold text-[#A1A1AA] hover:text-[#EDEDED] hover:bg-[#16161B] transition-colors"
              >
                <Icon className="w-5 h-5 text-[#71717A]" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Upgrade to Pro Promo Card */}
      <div className="p-3">
        {!user?.isPremium && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-rose-950/40 via-[#16161B] to-amber-950/30 border border-rose-500/20 text-center space-y-2">
            <div className="flex items-center justify-center gap-1 text-xs font-bold text-rose-400">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>StreamHub Pro</span>
            </div>
            <p className="text-[11px] text-[#A1A1AA] leading-tight">
              Ad-free 4K playback & unlimited synced watch parties.
            </p>
            <button
              onClick={onOpenPremium}
              className="w-full py-1.5 px-3 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold rounded-xl text-xs shadow-sm transition-all"
            >
              Upgrade Now
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
