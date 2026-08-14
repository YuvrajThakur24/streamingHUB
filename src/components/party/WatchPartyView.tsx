/**
 * @file WatchPartyView.tsx
 * @description Real-time Synchronized Watch Party Room interface.
 * Features live playback synchronization, floating emoji reaction storms,
 * participant presence tracking, and real-time room chat.
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users,
  Copy,
  Check,
  Send,
  Mic,
  MicOff,
  LogOut,
  Sparkles,
  Radio,
  Smile,
  Shield,
  Volume2,
  Crown,
  Play,
  Pause
} from 'lucide-react';
import { Video } from '../../types';
import { CustomVideoPlayer } from '../video/CustomVideoPlayer';
import { useWatchParty } from '../../context/WatchPartyContext';
import { useAuth } from '../../context/AuthContext';

interface WatchPartyViewProps {
  video: Video;
  onLeaveParty: () => void;
  onSelectVideo: (videoId: string) => void;
}

const EMOJI_REACTIONS = ['❤️', '🔥', '👏', '😂', '🚀', '🍿', '😮', '💯'];

export const WatchPartyView: React.FC<WatchPartyViewProps> = ({
  video,
  onLeaveParty,
  onSelectVideo
}) => {
  const { user, showToast } = useAuth();
  const {
    currentRoom,
    leaveRoom,
    sendPartyMessage,
    emitReaction,
    broadcastPlayerState,
    reactions,
    isMuted,
    toggleMute,
    isHost
  } = useWatchParty();

  const [activeTab, setActiveTab] = useState<'chat' | 'people'>('chat');
  const [chatInput, setChatInput] = useState('');
  const [codeCopied, setCodeCopied] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentRoom?.messages]);

  if (!currentRoom) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentRoom.roomCode);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
    showToast(`Room code ${currentRoom.roomCode} copied!`);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendPartyMessage(chatInput);
    setChatInput('');
  };

  const handlePlayerSyncAction = (isPlaying: boolean, currentTime: number) => {
    broadcastPlayerState(isPlaying, currentTime);
  };

  return (
    <div id="watch-party-room" className="w-full max-w-[1720px] mx-auto px-2 sm:px-4 lg:px-6 py-3">
      {/* Party Room Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 mb-4 bg-[#16161B] rounded-2xl border border-[#27272E] shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-red-600 text-white font-bold shadow-md shadow-rose-600/30">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm md:text-base font-bold text-[#EDEDED] truncate max-w-xs md:max-w-md">
                {currentRoom.title}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-bold tracking-wide flex items-center gap-1 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Live Sync
              </span>
            </div>
            <p className="text-xs text-[#71717A]">
              Host: {isHost ? 'You (Host)' : 'Host Active'} • {currentRoom.participants.length} watching together
            </p>
          </div>
        </div>

        {/* Room Code Pill & Controls */}
        <div className="flex items-center gap-2">
          <button
            id="party-room-code-badge"
            onClick={handleCopyCode}
            title="Click to copy room code"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#121215] hover:bg-[#1E1E26] border border-[#27272E] text-xs font-mono font-bold text-[#EDEDED] rounded-xl shadow-xs transition-all"
          >
            <span>#{currentRoom.roomCode}</span>
            {codeCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#71717A]" />}
          </button>

          <button
            id="party-mute-mic-btn"
            onClick={toggleMute}
            className={`p-2 rounded-xl border text-xs font-semibold transition-all ${
              isMuted
                ? 'bg-rose-950/40 border-rose-900/40 text-rose-400'
                : 'bg-[#121215] border-[#27272E] text-[#EDEDED]'
            }`}
            title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
          >
            {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <button
            id="leave-party-btn"
            onClick={() => {
              leaveRoom();
              onLeaveParty();
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#121215] hover:bg-rose-950/40 text-[#A1A1AA] hover:text-rose-400 border border-[#27272E] text-xs font-bold rounded-xl transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Leave Party</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Player on left, Live Chat / People on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Player & Reactions */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative">
            {/* Synced Video Player */}
            <CustomVideoPlayer
              video={video}
              syncCurrentTime={currentRoom.currentTime}
              syncIsPlaying={currentRoom.isPlaying}
              onPlayerAction={handlePlayerSyncAction}
            />

            {/* Floating Reaction Particles Overlay */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
              <AnimatePresence>
                {reactions.map(react => (
                  <motion.div
                    key={react.id}
                    initial={{ opacity: 1, y: '85%', x: `${react.startX}%`, scale: 0.8 }}
                    animate={{ opacity: 0, y: '10%', scale: 1.6 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 2.8, ease: 'easeOut' }}
                    className="absolute text-3xl select-none drop-shadow-lg"
                  >
                    {react.emoji}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Quick Reaction Emoji Bar */}
          <div className="flex items-center justify-between p-3 bg-[#16161B] rounded-2xl border border-[#27272E]">
            <span className="text-xs font-bold text-[#A1A1AA] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Live Reactions:
            </span>
            <div className="flex items-center gap-1.5 sm:gap-2">
              {EMOJI_REACTIONS.map((emoji, idx) => (
                <button
                  key={idx}
                  id={`party-reaction-btn-${idx}`}
                  onClick={() => emitReaction(emoji)}
                  className="text-xl sm:text-2xl p-1 sm:p-1.5 hover:scale-130 active:scale-95 transition-transform"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Live Chat & Presence */}
        <div className="lg:col-span-4 flex flex-col h-[580px] bg-[#121215] border border-[#27272E] rounded-2xl shadow-md overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-[#27272E] shrink-0">
            <button
              id="party-tab-chat"
              onClick={() => setActiveTab('chat')}
              className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${
                activeTab === 'chat'
                  ? 'border-rose-500 text-rose-400'
                  : 'border-transparent text-[#71717A] hover:text-[#EDEDED]'
              }`}
            >
              <span>Live Party Chat</span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#1F1F24] text-[#EDEDED] text-[10px]">
                {currentRoom.messages.length}
              </span>
            </button>
            <button
              id="party-tab-people"
              onClick={() => setActiveTab('people')}
              className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${
                activeTab === 'people'
                  ? 'border-rose-500 text-rose-400'
                  : 'border-transparent text-[#71717A] hover:text-[#EDEDED]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Participants ({currentRoom.participants.length})</span>
            </button>
          </div>

          {/* Chat Panel */}
          {activeTab === 'chat' ? (
            <div className="flex-1 flex flex-col min-h-0">
              {/* Message List */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3">
                {currentRoom.messages.map(msg => (
                  <div key={msg.id} className="text-xs space-y-0.5">
                    {msg.isSystem ? (
                      <div className="text-center py-1 px-2 rounded-lg bg-[#16161B] text-[11px] text-[#A1A1AA] font-medium border border-[#27272E]">
                        {msg.text}
                      </div>
                    ) : (
                      <div className="flex items-start gap-2">
                        <img
                          src={msg.userAvatar}
                          alt={msg.userName}
                          className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5 ring-1 ring-[#27272E]"
                        />
                        <div className="flex-1 bg-[#16161B] border border-[#27272E] p-2.5 rounded-xl">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#EDEDED]">
                              {msg.userName}
                            </span>
                            <span className="text-[10px] text-[#71717A]">
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-[#A1A1AA] mt-0.5 leading-relaxed">
                            {msg.text}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                <div ref={chatBottomRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-[#27272E] flex gap-2 shrink-0">
                <input
                  id="party-chat-input"
                  type="text"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder="Chat with watch party..."
                  className="flex-1 px-3 py-2 bg-[#16161B] text-[#EDEDED] placeholder-[#71717A] rounded-xl text-xs border border-[#27272E] focus:border-rose-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="p-2 bg-rose-600 text-white rounded-xl hover:bg-rose-700 active:scale-95 shadow-md shadow-rose-600/30 transition-all shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          ) : (
            /* Participants Panel */
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {currentRoom.participants.map(participant => (
                <div
                  key={participant.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#16161B] border border-[#27272E]"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <img
                        src={participant.avatar}
                        alt={participant.name}
                        className="w-8 h-8 rounded-full object-cover ring-1 ring-[#27272E]"
                      />
                      {participant.isSpeaking && (
                        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-[#121215] animate-pulse" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[#EDEDED]">
                          {participant.name}
                        </span>
                        {participant.isHost && (
                          <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        )}
                      </div>
                      <span className="text-[10px] text-[#71717A]">
                        {participant.isHost ? 'Room Leader' : 'Viewer'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-[#71717A]">
                    {participant.isMuted ? (
                      <MicOff className="w-3.5 h-3.5 text-rose-500" />
                    ) : (
                      <Mic className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
