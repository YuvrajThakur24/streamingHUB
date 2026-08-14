/**
 * @file index.ts
 * @description Core TypeScript type definitions for the StreamHub video platform.
 * Encompasses data models for Videos, Channels, Comments, Watch Parties, and User State.
 */

export type VideoCategory =
  | 'All'
  | 'Technology'
  | 'Gaming'
  | 'Music'
  | 'Education'
  | 'Design'
  | 'Cinematic'
  | 'Podcasts'
  | 'Travel';

export type VideoQuality = 'Auto' | '1080p' | '720p' | '480p' | '360p';

export type VideoVisibility = 'public' | 'unlisted' | 'private';

export interface VideoChapter {
  title: string;
  time: number; // in seconds
}

export interface Video {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number; // in seconds
  views: number;
  likes: number;
  dislikes: number;
  createdAt: string; // ISO date string
  category: VideoCategory;
  tags: string[];
  channelId: string;
  channelName: string;
  channelAvatar: string;
  verified: boolean;
  visibility: VideoVisibility;
  chapters?: VideoChapter[];
  qualityAvailable?: VideoQuality[];
  isLive?: boolean;
}

export interface Comment {
  id: string;
  videoId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt: string;
  likes: number;
  isLiked?: boolean;
  isHeartedByCreator?: boolean;
  isPinned?: boolean;
  replies?: Comment[];
}

export interface Channel {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  banner: string;
  description: string;
  subscribersCount: number;
  isSubscribed?: boolean;
  verified: boolean;
  joinedDate: string;
  links: { title: string; url: string }[];
  featuredVideoId?: string;
  socialLinks?: {
    twitter?: string;
    github?: string;
    website?: string;
  };
}

export interface CommunityPost {
  id: string;
  channelId: string;
  channelName: string;
  channelAvatar: string;
  content: string;
  imageUrl?: string;
  poll?: {
    question: string;
    options: { text: string; votes: number; id: string }[];
    totalVotes: number;
    userVotedOptionId?: string;
  };
  createdAt: string;
  likes: number;
  commentsCount: number;
  isLiked?: boolean;
}

export interface WatchHistoryItem {
  id: string;
  videoId: string;
  video: Video;
  watchedAt: string;
  watchDuration: number; // seconds watched
  completed: boolean;
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoIds: string[];
  userId: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  handle: string;
  avatar: string;
  isPremium: boolean;
  channelId?: string;
  subscriptions: string[]; // array of channelIds
  likedVideoIds: string[];
  dislikedVideoIds: string[];
  watchLaterVideoIds: string[];
  savedPlaylists: string[];
}

export interface WatchPartyParticipant {
  id: string;
  name: string;
  avatar: string;
  isHost: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
  color: string;
}

export interface WatchPartyMessage {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  timestamp: string;
  isSystem?: boolean;
  reactionEmoji?: string;
}

export interface WatchPartyRoom {
  id: string;
  roomCode: string;
  title: string;
  hostId: string;
  videoId: string;
  isPlaying: boolean;
  currentTime: number;
  participants: WatchPartyParticipant[];
  messages: WatchPartyMessage[];
  createdAt: string;
}

export interface FloatingReaction {
  id: string;
  emoji: string;
  senderName: string;
  startX: number; // percentage 10-90
  speed: number;
}

export type ViewType =
  | 'home'
  | 'watch'
  | 'channel'
  | 'party'
  | 'history'
  | 'subscriptions'
  | 'liked'
  | 'trending'
  | 'library'
  | 'search';
