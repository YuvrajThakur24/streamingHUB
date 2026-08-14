/**
 * @file Navbar.tsx
 * @description Top navigation bar for StreamHub.
 * Features search with voice input, upload studio trigger, watch party launcher,
 * notification center dropdown, theme toggle, and authenticated user account popover.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  Mic,
  Video,
  Bell,
  Sun,
  Moon,
  Sparkles,
  Users,
  LogOut,
  User,
  Plus,
  Tv,
  CheckCircle2,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useWatchParty } from '../../context/WatchPartyContext';

interface NavbarProps {
  onToggleSidebar: () => void;
  onOpenUpload: () => void;
  onOpenAuth: () => void;
  onOpenPremium: () => void;
  onOpenVoiceSearch: () => void;
  onNavigateHome: () => void;
  onSearchSubmit: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleSidebar,
  onOpenUpload,
  onOpenAuth,
  onOpenPremium,
  onOpenVoiceSearch,
  onNavigateHome,
  onSearchSubmit
}) => {
  const { user, logout, showToast, searchQuery, setSearchQuery } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { joinRoom, createRoom } = useWatchParty();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showPartyJoinPopup, setShowPartyJoinPopup] = useState(false);
  const [partyCodeInput, setPartyCodeInput] = useState('');
  const [unreadNotifications, setUnreadNotifications] = useState([
    {
      id: 'notif-1',
      title: 'Tech Nexus uploaded a new video',
      desc: 'Building a Real-Time Distributed Video Engine in 2026',
      time: '10m ago',
      unread: true
    },
    {
      id: 'notif-2',
      title: 'Maya Torres invited you to a Watch Party',
      desc: 'Room #SF9201 is now watching Tears of Steel [4K]',
      time: '1h ago',
      unread: true
    }
  ]);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearchSubmit(searchQuery.trim());
    }
  };

  const handleJoinPartySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partyCodeInput.trim()) return;
    const success = joinRoom(partyCodeInput.trim());
    if (success) {
      setShowPartyJoinPopup(false);
      setPartyCodeInput('');
    }
  };

  return (
    <header
      id="main-navbar"
      className="sticky top-0 z-40 flex items-center justify-between px-3 sm:px-5 h-14 bg-[#121215]/95 backdrop-blur-md border-b border-[#1F1F24] transition-colors"
    >
      {/* Left: Hamburger & Brand Logo */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        <button
          id="sidebar-toggle-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          className="p-2 text-[#EDEDED] hover:bg-[#16161B] rounded-full transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div
          id="brand-logo"
          onClick={onNavigateHome}
          className="flex items-center gap-2 cursor-pointer select-none group"
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-tr from-rose-600 to-rose-500 text-white font-black shadow-md shadow-rose-600/30 group-hover:scale-105 transition-transform">
            <Video className="w-4 h-4 fill-white" />
          </div>
          <div className="flex items-center">
            <span className="text-lg font-black tracking-tight text-[#EDEDED]">
              Stream<span className="text-rose-500">Hub</span>
            </span>
            <span className="ml-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#16161B] text-[#A1A1AA] border border-[#27272E] uppercase tracking-wider">
              Studio
            </span>
          </div>
        </div>
      </div>

      {/* Center: Search Bar with Voice search */}
      <div className="flex-1 max-w-xl mx-3 sm:mx-6 hidden sm:block">
        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative flex-1 flex items-center">
            <input
              id="global-search-input"
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search videos, creators, or topics..."
              className="w-full pl-4 pr-10 py-1.5 text-sm bg-[#16161B] text-[#EDEDED] placeholder-[#71717A] rounded-full border border-[#27272E] focus:border-rose-500 focus:outline-none transition-all"
            />
            <button
              id="submit-search-btn"
              type="submit"
              aria-label="Submit search"
              className="absolute right-1 p-1.5 text-[#71717A] hover:text-rose-400 rounded-full"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>

          <button
            id="voice-search-trigger-btn"
            type="button"
            onClick={onOpenVoiceSearch}
            aria-label="Search with voice"
            className="p-2 text-[#A1A1AA] hover:text-rose-400 bg-[#16161B] hover:bg-[#1E1E26] border border-[#27272E] rounded-full transition-colors shrink-0"
          >
            <Mic className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Right: Quick Actions & Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Watch Party Join / Launch Popover */}
        <div className="relative">
          <button
            id="watch-party-quick-btn"
            onClick={() => setShowPartyJoinPopup(!showPartyJoinPopup)}
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full bg-rose-950/30 border border-rose-500/30 text-rose-400 hover:bg-rose-900/40 text-xs font-bold transition-all"
          >
            <Users className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Party</span>
          </button>

          {showPartyJoinPopup && (
            <div className="absolute right-0 top-11 z-50 w-72 p-4 bg-[#16161B] rounded-2xl shadow-2xl border border-[#27272E] space-y-3">
              <h4 className="text-xs font-bold text-[#EDEDED] flex items-center gap-1.5">
                <Users className="w-4 h-4 text-rose-500" />
                Join a Watch Party
              </h4>
              <form onSubmit={handleJoinPartySubmit} className="space-y-2">
                <input
                  id="party-code-input"
                  type="text"
                  value={partyCodeInput}
                  onChange={e => setPartyCodeInput(e.target.value.toUpperCase())}
                  placeholder="Enter 6-digit room code (e.g. SF9201)"
                  className="w-full px-3 py-2 bg-[#121215] text-[#EDEDED] placeholder-[#71717A] rounded-xl text-xs uppercase font-mono font-bold tracking-wider border border-[#27272E] focus:border-rose-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 transition-colors shadow-sm"
                >
                  Join Room
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Create / Upload Studio Button */}
        <button
          id="navbar-create-video-btn"
          onClick={onOpenUpload}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#16161B] hover:bg-[#1E1E26] border border-[#27272E] text-[#EDEDED] text-xs font-semibold transition-colors"
        >
          <Plus className="w-4 h-4 text-rose-500" />
          <span className="hidden sm:inline">Create</span>
        </button>

        {/* Theme Toggle (Dark / Light) */}
        <button
          id="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2 text-[#A1A1AA] hover:text-[#EDEDED] hover:bg-[#16161B] rounded-full transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-neutral-300" />}
        </button>

        {/* Notifications Dropdown */}
        <div ref={notifMenuRef} className="relative">
          <button
            id="notifications-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label="View notifications"
            className="relative p-2 text-[#A1A1AA] hover:text-[#EDEDED] hover:bg-[#16161B] rounded-full transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifications.length > 0 && (
              <span className="absolute top-1 right-1 flex items-center justify-center w-4 h-4 bg-rose-600 text-white text-[10px] font-bold rounded-full">
                {unreadNotifications.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-11 z-50 w-80 p-3 bg-[#16161B] rounded-2xl shadow-2xl border border-[#27272E] space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-[#1F1F24]">
                <span className="text-xs font-bold text-[#EDEDED]">
                  Notifications
                </span>
                <button
                  onClick={() => setUnreadNotifications([])}
                  className="text-[11px] text-rose-400 font-semibold hover:underline"
                >
                  Mark all as read
                </button>
              </div>
              <div className="space-y-1.5 max-h-72 overflow-y-auto">
                {unreadNotifications.length === 0 ? (
                  <p className="text-xs text-[#71717A] text-center py-4">No new notifications</p>
                ) : (
                  unreadNotifications.map(n => (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-xl bg-[#121215] hover:bg-[#1E1E26] border border-[#27272E] text-xs space-y-1 cursor-pointer transition-colors"
                    >
                      <p className="font-bold text-[#EDEDED]">{n.title}</p>
                      <p className="text-[11px] text-[#A1A1AA] line-clamp-2">{n.desc}</p>
                      <span className="text-[10px] text-[#71717A]">{n.time}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Account Popover or Sign-In Trigger */}
        {user ? (
          <div ref={userMenuRef} className="relative">
            <button
              id="user-profile-menu-btn"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full hover:bg-[#16161B] transition-colors"
            >
              <div className="w-7 h-7 rounded-full overflow-hidden ring-2 ring-rose-500/50">
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#71717A]" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-11 z-50 w-64 p-3 bg-[#16161B] rounded-2xl shadow-2xl border border-[#27272E] space-y-3 text-xs">
                {/* User Header */}
                <div className="flex items-center gap-3 pb-3 border-b border-[#1F1F24]">
                  <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover ring-1 ring-[#27272E]" />
                  <div className="min-w-0">
                    <h4 className="font-bold text-[#EDEDED] truncate">
                      {user.name}
                    </h4>
                    <p className="text-[11px] text-[#71717A] truncate">{user.handle}</p>
                    {user.isPremium && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 text-[10px] font-bold mt-1 border border-amber-500/30">
                        <Sparkles className="w-2.5 h-2.5" /> PRO
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-1">
                  {!user.isPremium && (
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onOpenPremium();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-rose-950/50 to-amber-950/40 border border-rose-500/30 text-rose-300 font-bold rounded-xl hover:opacity-90"
                    >
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Upgrade to StreamHub Pro</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onOpenUpload();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-[#EDEDED] hover:bg-[#1E1E26] rounded-xl transition-colors"
                  >
                    <Video className="w-4 h-4 text-rose-500" />
                    <span>Creator Studio</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-rose-400 hover:bg-rose-950/30 rounded-xl transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button
            id="sign-in-nav-btn"
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm shadow-rose-600/30 transition-all"
          >
            <User className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};
