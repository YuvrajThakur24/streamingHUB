/**
 * @file WatchPartyContext.tsx
 * @description Real-time Synchronized Watch Party Engine for StreamHub.
 * Enables synchronized video playback across users, live party chat, presence indicators, and animated reaction bursts.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { WatchPartyRoom, WatchPartyParticipant, WatchPartyMessage, FloatingReaction } from '../types';
import { useAuth } from './AuthContext';

interface WatchPartyContextValue {
  currentRoom: WatchPartyRoom | null;
  isInParty: boolean;
  createRoom: (videoId: string, customTitle?: string) => string;
  joinRoom: (roomCode: string) => boolean;
  leaveRoom: () => void;
  sendPartyMessage: (text: string) => void;
  emitReaction: (emoji: string) => void;
  broadcastPlayerState: (isPlaying: boolean, currentTime: number) => void;
  reactions: FloatingReaction[];
  isMuted: boolean;
  toggleMute: () => void;
  isHost: boolean;
}

const WatchPartyContext = createContext<WatchPartyContextValue | undefined>(undefined);

const AVATAR_COLORS = [
  'bg-emerald-500',
  'bg-blue-500',
  'bg-violet-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-indigo-500'
];

export const WatchPartyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, showToast, videos } = useAuth();
  const [currentRoom, setCurrentRoom] = useState<WatchPartyRoom | null>(null);
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);
  const [isMuted, setIsMuted] = useState(false);

  // Clean up floating reactions after animation ends
  useEffect(() => {
    if (reactions.length === 0) return;
    const timer = setTimeout(() => {
      setReactions(prev => prev.filter(r => Date.now() - parseInt(r.id.split('-')[1] || '0') < 3500));
    }, 1000);
    return () => clearTimeout(timer);
  }, [reactions]);

  const isHost = Boolean(user && currentRoom && currentRoom.hostId === user.id);

  const createRoom = (videoId: string, customTitle?: string): string => {
    const video = videos.find(v => v.id === videoId);
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const title = customTitle || `Watch Party: ${video?.title.substring(0, 35)}...`;

    const hostParticipant: WatchPartyParticipant = {
      id: user?.id || 'host-user',
      name: user?.name || 'Party Host',
      avatar: user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      isHost: true,
      isMuted: false,
      isSpeaking: false,
      color: 'bg-indigo-500'
    };

    // Add 2 simulated active friends to the party room for instant engagement
    const friend1: WatchPartyParticipant = {
      id: 'p-maya',
      name: 'Maya Torres',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      isHost: false,
      isMuted: false,
      isSpeaking: true,
      color: 'bg-emerald-500'
    };

    const friend2: WatchPartyParticipant = {
      id: 'p-liam',
      name: 'Liam Chen',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      isHost: false,
      isMuted: true,
      isSpeaking: false,
      color: 'bg-amber-500'
    };

    const initialMessages: WatchPartyMessage[] = [
      {
        id: 'msg-sys-1',
        userId: 'system',
        userName: 'StreamHub Party',
        userAvatar: '',
        text: `Room created! Invite friends with code ${roomCode}`,
        timestamp: new Date().toISOString(),
        isSystem: true
      },
      {
        id: 'msg-maya-1',
        userId: 'p-maya',
        userName: 'Maya Torres',
        userAvatar: friend1.avatar,
        text: 'Hey everyone! Excited to watch this together 🍿',
        timestamp: new Date(Date.now() - 15000).toISOString()
      },
      {
        id: 'msg-liam-1',
        userId: 'p-liam',
        userName: 'Liam Chen',
        userAvatar: friend2.avatar,
        text: 'Ready whenever you hit play! 🔥',
        timestamp: new Date(Date.now() - 8000).toISOString()
      }
    ];

    const room: WatchPartyRoom = {
      id: 'room-' + Date.now(),
      roomCode,
      title,
      hostId: user?.id || 'host-user',
      videoId,
      isPlaying: false,
      currentTime: 0,
      participants: [hostParticipant, friend1, friend2],
      messages: initialMessages,
      createdAt: new Date().toISOString()
    };

    setCurrentRoom(room);
    showToast(`🎉 Watch Party #${roomCode} is live!`);
    return roomCode;
  };

  const joinRoom = (roomCode: string): boolean => {
    const code = roomCode.trim().toUpperCase();
    if (!code) {
      showToast('Please enter a valid room code');
      return false;
    }

    // If joining an existing or generating a room
    const targetVideo = videos[0];
    const newParticipant: WatchPartyParticipant = {
      id: user?.id || 'u-guest-' + Math.random().toString(36).substr(2, 5),
      name: user?.name || 'Guest Viewer',
      avatar: user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      isHost: false,
      isMuted: false,
      isSpeaking: false,
      color: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]
    };

    const host: WatchPartyParticipant = {
      id: 'host-elena',
      name: 'Elena (Host)',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      isHost: true,
      isMuted: false,
      isSpeaking: false,
      color: 'bg-rose-500'
    };

    const room: WatchPartyRoom = {
      id: 'room-' + Date.now(),
      roomCode: code,
      title: `Watch Party: ${targetVideo.title.substring(0, 30)}...`,
      hostId: 'host-elena',
      videoId: targetVideo.id,
      isPlaying: true,
      currentTime: 45,
      participants: [host, newParticipant],
      messages: [
        {
          id: 'msg-sys-j',
          userId: 'system',
          userName: 'StreamHub Party',
          userAvatar: '',
          text: `${newParticipant.name} joined the room`,
          timestamp: new Date().toISOString(),
          isSystem: true
        },
        {
          id: 'msg-elena-1',
          userId: 'host-elena',
          userName: 'Elena (Host)',
          userAvatar: host.avatar,
          text: 'Welcome to the party! Syncing player now 🚀',
          timestamp: new Date().toISOString()
        }
      ],
      createdAt: new Date().toISOString()
    };

    setCurrentRoom(room);
    showToast(`Joined Watch Party #${code}`);
    return true;
  };

  const leaveRoom = () => {
    setCurrentRoom(null);
    showToast('Left Watch Party');
  };

  const sendPartyMessage = (text: string) => {
    if (!currentRoom || !text.trim()) return;

    const newMsg: WatchPartyMessage = {
      id: 'msg-' + Date.now(),
      userId: user?.id || 'u-me',
      userName: user?.name || 'You',
      userAvatar: user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      text: text.trim(),
      timestamp: new Date().toISOString()
    };

    setCurrentRoom(prev => (prev ? { ...prev, messages: [...prev.messages, newMsg] } : null));

    // Simulated responsive reply after 2-4 seconds occasionally
    if (Math.random() > 0.4) {
      setTimeout(() => {
        const responses = [
          'Agreed! 🔥',
          'Whoa check that out!',
          'Hahaha that was crazy 😂',
          'Nice catch! 👏',
          'Such crisp 4K quality'
        ];
        const randomResp = responses[Math.floor(Math.random() * responses.length)];
        const simMsg: WatchPartyMessage = {
          id: 'msg-' + Date.now(),
          userId: 'p-maya',
          userName: 'Maya Torres',
          userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          text: randomResp,
          timestamp: new Date().toISOString()
        };
        setCurrentRoom(prev => (prev ? { ...prev, messages: [...prev.messages, simMsg] } : null));
      }, 2500);
    }
  };

  const emitReaction = (emoji: string) => {
    const newReaction: FloatingReaction = {
      id: `react-${Date.now()}-${Math.random()}`,
      emoji,
      senderName: user?.name || 'Participant',
      startX: 15 + Math.random() * 70,
      speed: 2 + Math.random() * 1.5
    };

    setReactions(prev => [...prev.slice(-15), newReaction]);
  };

  const broadcastPlayerState = useCallback((isPlaying: boolean, currentTime: number) => {
    if (!currentRoom) return;
    setCurrentRoom(prev => (prev ? { ...prev, isPlaying, currentTime } : null));
  }, [currentRoom]);

  const toggleMute = () => {
    setIsMuted(prev => !prev);
    showToast(isMuted ? 'Microphone unmuted 🎙️' : 'Microphone muted 🔇');
  };

  return (
    <WatchPartyContext.Provider
      value={{
        currentRoom,
        isInParty: !!currentRoom,
        createRoom,
        joinRoom,
        leaveRoom,
        sendPartyMessage,
        emitReaction,
        broadcastPlayerState,
        reactions,
        isMuted,
        toggleMute,
        isHost
      }}
    >
      {children}
    </WatchPartyContext.Provider>
  );
};

export const useWatchParty = (): WatchPartyContextValue => {
  const context = useContext(WatchPartyContext);
  if (!context) {
    throw new Error('useWatchParty must be used within a WatchPartyProvider');
  }
  return context;
};
