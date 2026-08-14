/**
 * @file AuthContext.tsx
 * @description Centralized State and Authentication Context for StreamHub.
 * Manages user session, subscription states, video reactions, watch history, video catalog mutations, and notification toasts.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Video, Channel, Comment, WatchHistoryItem } from '../types';
import { MOCK_VIDEOS, MOCK_CHANNELS, MOCK_COMMENTS } from '../data/mockData';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  videos: Video[];
  channels: Channel[];
  history: WatchHistoryItem[];
  comments: Record<string, Comment[]>;
  toast: string | null;
  login: (email: string, password?: string) => boolean;
  loginAsDemo: (role: 'creator' | 'viewer' | 'premium') => void;
  register: (name: string, email: string, handle: string) => boolean;
  logout: () => void;
  isSubscribed: (channelId: string) => boolean;
  toggleSubscribe: (channelId: string) => void;
  getSubscriberCount: (channelId: string) => number;
  isLiked: (videoId: string) => boolean;
  isDisliked: (videoId: string) => boolean;
  toggleLike: (videoId: string) => void;
  toggleDislike: (videoId: string) => void;
  isWatchLater: (videoId: string) => boolean;
  toggleWatchLater: (videoId: string) => void;
  recordWatchProgress: (videoId: string, watchDuration: number, totalDuration: number) => void;
  removeHistoryItem: (videoId: string) => void;
  clearAllHistory: () => void;
  addComment: (videoId: string, content: string, parentCommentId?: string) => void;
  toggleCommentLike: (videoId: string, commentId: string) => void;
  uploadVideo: (videoPayload: Omit<Video, 'id' | 'createdAt' | 'views' | 'likes' | 'dislikes' | 'verified'>) => Video;
  upgradeToPremium: () => void;
  showToast: (message: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const DEFAULT_USER: User = {
  id: 'u-current',
  name: 'Dev Explorer',
  email: 'explorer@streamhub.io',
  handle: '@devexplorer',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  isPremium: false,
  channelId: 'ch-my-channel',
  subscriptions: ['ch-tech-nexus', 'ch-aurora-cinema'],
  likedVideoIds: ['v-1'],
  dislikedVideoIds: [],
  watchLaterVideoIds: ['v-4'],
  savedPlaylists: ['pl-1']
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem('streamhub_user');
      return stored ? JSON.parse(stored) : DEFAULT_USER;
    } catch {
      return DEFAULT_USER;
    }
  });

  const [videos, setVideos] = useState<Video[]>(() => {
    try {
      const stored = localStorage.getItem('streamhub_videos');
      return stored ? JSON.parse(stored) : MOCK_VIDEOS;
    } catch {
      return MOCK_VIDEOS;
    }
  });

  const [channels, setChannels] = useState<Channel[]>(() => {
    try {
      const stored = localStorage.getItem('streamhub_channels');
      return stored ? JSON.parse(stored) : MOCK_CHANNELS;
    } catch {
      return MOCK_CHANNELS;
    }
  });

  const [history, setHistory] = useState<WatchHistoryItem[]>(() => {
    try {
      const stored = localStorage.getItem('streamhub_history');
      if (stored) return JSON.parse(stored);
      // Seed initial history
      return [
        {
          id: 'hist-1',
          videoId: 'v-1',
          video: MOCK_VIDEOS[0],
          watchedAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
          watchDuration: 240,
          completed: false
        },
        {
          id: 'hist-2',
          videoId: 'v-2',
          video: MOCK_VIDEOS[1],
          watchedAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
          watchDuration: 734,
          completed: true
        }
      ];
    } catch {
      return [];
    }
  });

  const [comments, setComments] = useState<Record<string, Comment[]>>(() => {
    try {
      const stored = localStorage.getItem('streamhub_comments');
      return stored ? JSON.parse(stored) : MOCK_COMMENTS;
    } catch {
      return MOCK_COMMENTS;
    }
  });

  const [toast, setToast] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Persist state updates to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('streamhub_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('streamhub_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('streamhub_videos', JSON.stringify(videos));
  }, [videos]);

  useEffect(() => {
    localStorage.setItem('streamhub_channels', JSON.stringify(channels));
  }, [channels]);

  useEffect(() => {
    localStorage.setItem('streamhub_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('streamhub_comments', JSON.stringify(comments));
  }, [comments]);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast(prev => (prev === message ? null : prev));
    }, 3200);
  };

  const login = (email: string) => {
    const newUser: User = {
      id: 'u-' + Math.random().toString(36).substr(2, 9),
      name: email.split('@')[0],
      email,
      handle: '@' + email.split('@')[0],
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      isPremium: false,
      subscriptions: ['ch-tech-nexus'],
      likedVideoIds: [],
      dislikedVideoIds: [],
      watchLaterVideoIds: [],
      savedPlaylists: []
    };
    setUser(newUser);
    showToast(`Welcome back, ${newUser.name}!`);
    return true;
  };

  const loginAsDemo = (role: 'creator' | 'viewer' | 'premium') => {
    if (role === 'creator') {
      setUser({
        id: 'ch-tech-nexus',
        name: 'Tech Nexus (Creator)',
        email: 'creator@technexus.dev',
        handle: '@TechNexusOfficial',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        isPremium: true,
        channelId: 'ch-tech-nexus',
        subscriptions: ['ch-aurora-cinema', 'ch-lofi-beats'],
        likedVideoIds: ['v-2', 'v-3'],
        dislikedVideoIds: [],
        watchLaterVideoIds: ['v-5'],
        savedPlaylists: ['pl-1']
      });
      showToast('Switched to Creator Account (Tech Nexus)');
    } else if (role === 'premium') {
      setUser({
        id: 'u-premium-member',
        name: 'Alex Vance (Pro)',
        email: 'alex@streamhub.pro',
        handle: '@alexvance',
        avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
        isPremium: true,
        subscriptions: ['ch-tech-nexus', 'ch-aurora-cinema', 'ch-game-vault'],
        likedVideoIds: ['v-1', 'v-2', 'v-4'],
        dislikedVideoIds: [],
        watchLaterVideoIds: ['v-3'],
        savedPlaylists: ['pl-1', 'pl-2']
      });
      showToast('Signed in as StreamHub Premium Member');
    } else {
      setUser({
        id: 'u-regular-viewer',
        name: 'Jordan Lee',
        email: 'jordan@gmail.com',
        handle: '@jordanlee',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        isPremium: false,
        subscriptions: ['ch-lofi-beats'],
        likedVideoIds: ['v-3'],
        dislikedVideoIds: [],
        watchLaterVideoIds: [],
        savedPlaylists: []
      });
      showToast('Signed in as Viewer (Jordan Lee)');
    }
  };

  const register = (name: string, email: string, handle: string) => {
    const newUser: User = {
      id: 'u-' + Math.random().toString(36).substr(2, 9),
      name,
      email,
      handle: handle.startsWith('@') ? handle : `@${handle}`,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      isPremium: false,
      subscriptions: [],
      likedVideoIds: [],
      dislikedVideoIds: [],
      watchLaterVideoIds: [],
      savedPlaylists: []
    };
    setUser(newUser);
    showToast(`Account created for ${newUser.name}`);
    return true;
  };

  const logout = () => {
    setUser(null);
    showToast('Signed out of StreamHub');
  };

  const isSubscribed = (channelId: string): boolean => {
    if (!user) return false;
    return user.subscriptions.includes(channelId);
  };

  const toggleSubscribe = (channelId: string) => {
    if (!user) {
      showToast('Please sign in to subscribe');
      return;
    }

    const subscribed = user.subscriptions.includes(channelId);
    const updatedSubs = subscribed
      ? user.subscriptions.filter(id => id !== channelId)
      : [...user.subscriptions, channelId];

    setUser({ ...user, subscriptions: updatedSubs });

    // Update channel count in mock channels
    setChannels(prev =>
      prev.map(ch => {
        if (ch.id === channelId) {
          return {
            ...ch,
            subscribersCount: subscribed ? ch.subscribersCount - 1 : ch.subscribersCount + 1
          };
        }
        return ch;
      })
    );

    const channel = channels.find(c => c.id === channelId);
    showToast(subscribed ? `Unsubscribed from ${channel?.name || 'channel'}` : `Subscribed to ${channel?.name || 'channel'}! 🔔`);
  };

  const getSubscriberCount = (channelId: string): number => {
    const ch = channels.find(c => c.id === channelId);
    return ch ? ch.subscribersCount : 0;
  };

  const isLiked = (videoId: string): boolean => {
    return user ? user.likedVideoIds.includes(videoId) : false;
  };

  const isDisliked = (videoId: string): boolean => {
    return user ? user.dislikedVideoIds.includes(videoId) : false;
  };

  const toggleLike = (videoId: string) => {
    if (!user) {
      showToast('Please sign in to like videos');
      return;
    }
    const alreadyLiked = user.likedVideoIds.includes(videoId);
    const alreadyDisliked = user.dislikedVideoIds.includes(videoId);

    let newLikes = user.likedVideoIds;
    let newDislikes = user.dislikedVideoIds;

    if (alreadyLiked) {
      newLikes = newLikes.filter(id => id !== videoId);
    } else {
      newLikes = [...newLikes, videoId];
      if (alreadyDisliked) {
        newDislikes = newDislikes.filter(id => id !== videoId);
      }
    }

    setUser({
      ...user,
      likedVideoIds: newLikes,
      dislikedVideoIds: newDislikes
    });

    setVideos(prev =>
      prev.map(v => {
        if (v.id === videoId) {
          return {
            ...v,
            likes: alreadyLiked ? Math.max(0, v.likes - 1) : v.likes + 1,
            dislikes: alreadyDisliked ? Math.max(0, v.dislikes - 1) : v.dislikes
          };
        }
        return v;
      })
    );

    showToast(alreadyLiked ? 'Removed from Liked Videos' : 'Added to Liked Videos 👍');
  };

  const toggleDislike = (videoId: string) => {
    if (!user) {
      showToast('Please sign in to rate videos');
      return;
    }
    const alreadyDisliked = user.dislikedVideoIds.includes(videoId);
    const alreadyLiked = user.likedVideoIds.includes(videoId);

    let newDislikes = user.dislikedVideoIds;
    let newLikes = user.likedVideoIds;

    if (alreadyDisliked) {
      newDislikes = newDislikes.filter(id => id !== videoId);
    } else {
      newDislikes = [...newDislikes, videoId];
      if (alreadyLiked) {
        newLikes = newLikes.filter(id => id !== videoId);
      }
    }

    setUser({
      ...user,
      likedVideoIds: newLikes,
      dislikedVideoIds: newDislikes
    });

    setVideos(prev =>
      prev.map(v => {
        if (v.id === videoId) {
          return {
            ...v,
            dislikes: alreadyDisliked ? Math.max(0, v.dislikes - 1) : v.dislikes + 1,
            likes: alreadyLiked ? Math.max(0, v.likes - 1) : v.likes
          };
        }
        return v;
      })
    );
  };

  const isWatchLater = (videoId: string): boolean => {
    return user ? user.watchLaterVideoIds.includes(videoId) : false;
  };

  const toggleWatchLater = (videoId: string) => {
    if (!user) {
      showToast('Please sign in to save videos');
      return;
    }
    const exists = user.watchLaterVideoIds.includes(videoId);
    const updated = exists
      ? user.watchLaterVideoIds.filter(id => id !== videoId)
      : [...user.watchLaterVideoIds, videoId];

    setUser({ ...user, watchLaterVideoIds: updated });
    showToast(exists ? 'Removed from Watch Later' : 'Saved to Watch Later 🕒');
  };

  const recordWatchProgress = (videoId: string, watchDuration: number, totalDuration: number) => {
    const video = videos.find(v => v.id === videoId);
    if (!video) return;

    setHistory(prev => {
      const existingIdx = prev.findIndex(item => item.videoId === videoId);
      const isCompleted = totalDuration > 0 && watchDuration / totalDuration > 0.92;

      const newEntry: WatchHistoryItem = {
        id: existingIdx >= 0 ? prev[existingIdx].id : 'hist-' + Date.now(),
        videoId,
        video,
        watchedAt: new Date().toISOString(),
        watchDuration,
        completed: isCompleted
      };

      if (existingIdx >= 0) {
        const copy = [...prev];
        copy.splice(existingIdx, 1);
        return [newEntry, ...copy];
      }
      return [newEntry, ...prev];
    });
  };

  const removeHistoryItem = (videoId: string) => {
    setHistory(prev => prev.filter(item => item.videoId !== videoId));
    showToast('Removed from Watch History');
  };

  const clearAllHistory = () => {
    setHistory([]);
    showToast('Watch history cleared');
  };

  const addComment = (videoId: string, content: string, parentCommentId?: string) => {
    if (!user) {
      showToast('Please sign in to leave a comment');
      return;
    }
    if (!content.trim()) return;

    const newComment: Comment = {
      id: 'c-' + Date.now(),
      videoId,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      content: content.trim(),
      createdAt: new Date().toISOString(),
      likes: 0,
      replies: []
    };

    setComments(prev => {
      const videoComments = prev[videoId] || [];
      if (parentCommentId) {
        return {
          ...prev,
          [videoId]: videoComments.map(c => {
            if (c.id === parentCommentId) {
              return {
                ...c,
                replies: [...(c.replies || []), newComment]
              };
            }
            return c;
          })
        };
      }
      return {
        ...prev,
        [videoId]: [newComment, ...videoComments]
      };
    });

    showToast('Comment posted! 💬');
  };

  const toggleCommentLike = (videoId: string, commentId: string) => {
    if (!user) {
      showToast('Please sign in to like comments');
      return;
    }

    setComments(prev => {
      const list = prev[videoId] || [];
      return {
        ...prev,
        [videoId]: list.map(c => {
          if (c.id === commentId) {
            const isLiked = !!c.isLiked;
            return {
              ...c,
              isLiked: !isLiked,
              likes: isLiked ? Math.max(0, c.likes - 1) : c.likes + 1
            };
          }
          if (c.replies && c.replies.length > 0) {
            return {
              ...c,
              replies: c.replies.map(r => {
                if (r.id === commentId) {
                  const isLiked = !!r.isLiked;
                  return {
                    ...r,
                    isLiked: !isLiked,
                    likes: isLiked ? Math.max(0, r.likes - 1) : r.likes + 1
                  };
                }
                return r;
              })
            };
          }
          return c;
        })
      };
    });
  };

  const uploadVideo = (videoPayload: Omit<Video, 'id' | 'createdAt' | 'views' | 'likes' | 'dislikes' | 'verified'>): Video => {
    const newVideo: Video = {
      ...videoPayload,
      id: 'v-' + Date.now(),
      createdAt: new Date().toISOString(),
      views: 1,
      likes: 1,
      dislikes: 0,
      verified: true
    };

    setVideos(prev => [newVideo, ...prev]);
    showToast('Video published successfully to StreamHub! 🚀');
    return newVideo;
  };

  const upgradeToPremium = () => {
    if (user) {
      setUser({ ...user, isPremium: true });
    }
    showToast('🎉 Upgraded to StreamHub Pro! Ad-free & 4K enabled.');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        videos,
        channels,
        history,
        comments,
        toast,
        login,
        loginAsDemo,
        register,
        logout,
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
        removeHistoryItem,
        clearAllHistory,
        addComment,
        toggleCommentLike,
        uploadVideo,
        upgradeToPremium,
        showToast,
        searchQuery,
        setSearchQuery
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
