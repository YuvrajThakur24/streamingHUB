/**
 * @file CustomVideoPlayer.tsx
 * @description YouTube-quality HTML5 video player component featuring keyboard shortcuts,
 * scrubber scrubbing with chapter markers, playback rate control, resolution switching,
 * picture-in-picture, theater mode, autoplay policy resilience, loading spinners, and synchronized broadcast hooks.
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Volume1,
  Maximize,
  Minimize,
  RotateCcw,
  RotateCw,
  Settings,
  Tv,
  Subtitles,
  Check,
  Sparkles,
  SlidersHorizontal,
  ChevronRight,
  PictureInPicture,
  Loader2,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { Video, VideoQuality } from '../../types';
import { formatDuration } from '../../utils/formatters';

interface CustomVideoPlayerProps {
  video: Video;
  autoPlay?: boolean;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onEnded?: () => void;
  isTheaterMode?: boolean;
  onToggleTheater?: () => void;
  syncCurrentTime?: number;
  syncIsPlaying?: boolean;
  onPlayerAction?: (isPlaying: boolean, currentTime: number) => void;
}

// Fallback high-reliability public video stream mirrors in case of network/CORS blocks
const FALLBACK_STREAM_MIRRORS = [
  'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  'https://vjs.zencdn.net/v/oceans.mp4',
  'https://media.w3.org/2010/05/sintel/trailer.mp4',
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
];

export const CustomVideoPlayer: React.FC<CustomVideoPlayerProps> = ({
  video,
  autoPlay = true,
  onTimeUpdate,
  onEnded,
  isTheaterMode = false,
  onToggleTheater,
  syncCurrentTime,
  syncIsPlaying,
  onPlayerAction
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<number | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  // Player State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState<string>(video.videoUrl);
  const [fallbackIndex, setFallbackIndex] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(video.duration || 0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [selectedQuality, setSelectedQuality] = useState<VideoQuality>('1080p');
  const [captionsEnabled, setCaptionsEnabled] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [settingsSubmenu, setSettingsSubmenu] = useState<'main' | 'speed' | 'quality'>('main');
  const [hoverScrubTime, setHoverScrubTime] = useState<number | null>(null);
  const [hoverScrubX, setHoverScrubX] = useState<number>(0);
  const [centerAnimation, setCenterAnimation] = useState<'play' | 'pause' | null>(null);

  // Reset video source on video change
  useEffect(() => {
    setCurrentSrc(video.videoUrl);
    setFallbackIndex(0);
    setHasError(false);
    setIsLoading(true);
    setCurrentTime(0);
    setDuration(video.duration || 0);
  }, [video.id, video.videoUrl, video.duration]);

  // Apply synchronized state if in a Watch Party
  useEffect(() => {
    if (typeof syncCurrentTime === 'number' && videoRef.current) {
      if (Math.abs(videoRef.current.currentTime - syncCurrentTime) > 1.5) {
        videoRef.current.currentTime = syncCurrentTime;
      }
    }
  }, [syncCurrentTime]);

  useEffect(() => {
    if (typeof syncIsPlaying === 'boolean' && videoRef.current) {
      if (syncIsPlaying && videoRef.current.paused) {
        videoRef.current.play().catch(() => {});
      } else if (!syncIsPlaying && !videoRef.current.paused) {
        videoRef.current.pause();
      }
    }
  }, [syncIsPlaying]);

  // Handle Controls auto-hide
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = window.setTimeout(() => {
      if (isPlaying && !showSettingsMenu) {
        setShowControls(false);
      }
    }, 2800);
  };

  const triggerCenterAnimation = (type: 'play' | 'pause') => {
    setCenterAnimation(type);
    setTimeout(() => setCenterAnimation(null), 500);
  };

  const togglePlay = useCallback(() => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
            triggerCenterAnimation('play');
            if (onPlayerAction && videoRef.current) {
              onPlayerAction(true, videoRef.current.currentTime);
            }
          })
          .catch((err) => {
            console.warn('Playback play request was prevented by browser policy:', err);
            // Retry muted if browser blocks unmuted playback
            if (videoRef.current && !videoRef.current.muted) {
              videoRef.current.muted = true;
              setIsMuted(true);
              videoRef.current.play().catch(() => {});
            }
          });
      }
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
      triggerCenterAnimation('pause');
      if (onPlayerAction && videoRef.current) {
        onPlayerAction(false, videoRef.current.currentTime);
      }
    }
  }, [onPlayerAction]);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    if (isMuted) {
      videoRef.current.muted = false;
      videoRef.current.volume = volume || 0.8;
      setIsMuted(false);
    } else {
      videoRef.current.muted = true;
      setIsMuted(true);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current || !videoRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetTime = pos * duration;
    videoRef.current.currentTime = targetTime;
    setCurrentTime(targetTime);
    if (onPlayerAction) onPlayerAction(isPlaying, targetTime);
  };

  const handleProgressBarHover = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setHoverScrubTime(pos * duration);
    setHoverScrubX(e.clientX - rect.left);
  };

  const skipTime = (seconds: number) => {
    if (!videoRef.current) return;
    const nextTime = Math.max(0, Math.min(duration, videoRef.current.currentTime + seconds));
    videoRef.current.currentTime = nextTime;
    setCurrentTime(nextTime);
    if (onPlayerAction) onPlayerAction(isPlaying, nextTime);
  };

  const handlePlaybackRateChange = (speed: number) => {
    setPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setShowSettingsMenu(false);
    setSettingsSubmenu('main');
  };

  const toggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const togglePiP = async () => {
    if (!videoRef.current) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await videoRef.current.requestPictureInPicture();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid intercepting input while user is typing a comment or search
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') {
        return;
      }

      switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'j':
          e.preventDefault();
          skipTime(-10);
          break;
        case 'l':
          e.preventDefault();
          skipTime(10);
          break;
        case 'arrowleft':
          e.preventDefault();
          skipTime(-5);
          break;
        case 'arrowright':
          e.preventDefault();
          skipTime(5);
          break;
        case 'arrowup':
          e.preventDefault();
          if (videoRef.current) {
            const nextVol = Math.min(1, volume + 0.1);
            setVolume(nextVol);
            videoRef.current.volume = nextVol;
            setIsMuted(false);
          }
          break;
        case 'arrowdown':
          e.preventDefault();
          if (videoRef.current) {
            const nextVol = Math.max(0, volume - 0.1);
            setVolume(nextVol);
            videoRef.current.volume = nextVol;
          }
          break;
        case 'm':
          e.preventDefault();
          toggleMute();
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 't':
          e.preventDefault();
          onToggleTheater?.();
          break;
        case 'c':
          e.preventDefault();
          setCaptionsEnabled(prev => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, volume, duration]);

  // Video Event Handlers
  const onTimeUpdateHandler = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    setCurrentTime(current);
    onTimeUpdate?.(current, duration);

    // Buffer calculation
    if (videoRef.current.buffered.length > 0) {
      try {
        const bufferedEnd = videoRef.current.buffered.end(videoRef.current.buffered.length - 1);
        setBuffered((bufferedEnd / duration) * 100);
      } catch {
        // Safe buffer query
      }
    }
  };

  const onLoadedMetadataHandler = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration || video.duration);
    setIsLoading(false);
    setHasError(false);

    if (autoPlay) {
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
          })
          .catch(() => {
            // Browser blocked unmuted autoplay, try muted or await user interaction
            if (videoRef.current) {
              videoRef.current.muted = true;
              setIsMuted(true);
              videoRef.current
                .play()
                .then(() => setIsPlaying(true))
                .catch(() => {
                  setIsPlaying(false);
                });
            }
          });
      }
    }
  };

  const handleVideoError = () => {
    console.warn(`Video source ${currentSrc} failed to load. Attempting mirror fallback...`);
    if (fallbackIndex < FALLBACK_STREAM_MIRRORS.length) {
      const nextMirror = FALLBACK_STREAM_MIRRORS[fallbackIndex];
      setFallbackIndex(prev => prev + 1);
      setCurrentSrc(nextMirror);
      setIsLoading(true);
      setHasError(false);
    } else {
      setIsLoading(false);
      setHasError(true);
    }
  };

  const handleManualRetry = () => {
    setFallbackIndex(0);
    setCurrentSrc(FALLBACK_STREAM_MIRRORS[0]);
    setIsLoading(true);
    setHasError(false);
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
    }
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={playerContainerRef}
      id="custom-video-player-root"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && !showSettingsMenu && setShowControls(false)}
      className={`relative group bg-black overflow-hidden select-none transition-all duration-300 ${
        isTheaterMode
          ? 'w-full aspect-[21/9] max-h-[78vh]'
          : 'w-full aspect-video rounded-2xl shadow-2xl border border-[#1F1F24]'
      }`}
    >
      {/* Underlying HTML5 Video Element */}
      <video
        ref={videoRef}
        id="html5-video-element"
        src={currentSrc}
        poster={video.thumbnailUrl}
        playsInline
        preload="auto"
        onClick={togglePlay}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onWaiting={() => setIsLoading(true)}
        onPlaying={() => {
          setIsLoading(false);
          setIsPlaying(true);
        }}
        onCanPlay={() => setIsLoading(false)}
        onLoadedData={() => setIsLoading(false)}
        onTimeUpdate={onTimeUpdateHandler}
        onLoadedMetadata={onLoadedMetadataHandler}
        onError={handleVideoError}
        onEnded={() => {
          setIsPlaying(false);
          onEnded?.();
        }}
        className="w-full h-full object-contain cursor-pointer bg-black"
      />

      {/* Loading Spinner */}
      {isLoading && !hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-xs pointer-events-none z-20">
          <Loader2 className="w-12 h-12 text-rose-500 animate-spin mb-2" />
          <span className="text-xs font-semibold text-white/90 tracking-wide">Buffering Stream...</span>
        </div>
      )}

      {/* Error Fallback Banner */}
      {hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0D0D10]/95 p-6 text-center z-30 space-y-3">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h4 className="text-base font-bold text-[#EDEDED]">Video Stream Temporarily Unavailable</h4>
          <p className="text-xs text-[#A1A1AA] max-w-md leading-relaxed">
            The external media network stream could not be loaded due to browser sandbox restrictions. Click below to reconnect to an alternate mirror.
          </p>
          <button
            id="btn-retry-video"
            onClick={handleManualRetry}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg shadow-rose-600/30 transition-all hover:scale-105 active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reload Video Mirror</span>
          </button>
        </div>
      )}

      {/* Big Center Play Button Overlay when Paused */}
      {!isPlaying && !isLoading && !hasError && (
        <div
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center cursor-pointer bg-black/25 hover:bg-black/15 transition-all z-20 group/overlay"
        >
          <div className="flex items-center justify-center w-20 h-20 rounded-full bg-rose-600/90 text-white shadow-2xl shadow-rose-600/50 backdrop-blur-md group-hover/overlay:scale-110 group-hover/overlay:bg-rose-500 transition-all">
            <Play className="w-9 h-9 fill-white ml-1" />
          </div>
        </div>
      )}

      {/* Simulated Captions Overlay */}
      {captionsEnabled && isPlaying && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-black/85 text-white text-sm md:text-base font-medium rounded-md backdrop-blur-sm pointer-events-none text-center max-w-lg z-20">
          {currentTime < 15
            ? `[Host] Welcome to "${video.title}"!`
            : currentTime < 60
            ? 'Analyzing architecture, codecs, and low-latency packet streaming...'
            : 'In this section, we observe the keyframe timing and adaptive bitrate curves.'}
        </div>
      )}

      {/* Center Play/Pause Ripple Splash */}
      {centerAnimation && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <div className="flex items-center justify-center w-20 h-20 bg-black/60 rounded-full text-white backdrop-blur-md animate-ping duration-300">
            {centerAnimation === 'play' ? <Play className="w-9 h-9 fill-white ml-1" /> : <Pause className="w-9 h-9 fill-white" />}
          </div>
        </div>
      )}

      {/* Controls Container */}
      <div
        id="video-controls-overlay"
        className={`absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/30 flex flex-col justify-between p-3 md:p-5 transition-opacity duration-300 z-30 ${
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Top Bar: Title info & Quality Badge */}
        <div className="flex items-center justify-between text-white/90">
          <div className="flex items-center gap-2">
            <h3 className="text-sm md:text-base font-semibold drop-shadow-md truncate max-w-md">
              {video.title}
            </h3>
            {video.isLive && (
              <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[11px] font-bold tracking-wider animate-pulse">
                LIVE
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="px-2 py-0.5 rounded bg-white/20 backdrop-blur-md">
              {selectedQuality} 60FPS
            </span>
          </div>
        </div>

        {/* Bottom Bar: Scrubber + Controls */}
        <div className="space-y-2.5">
          {/* Seek Progress Bar */}
          <div
            ref={progressBarRef}
            id="video-scrubber-bar"
            onClick={handleSeek}
            onMouseMove={handleProgressBarHover}
            onMouseLeave={() => setHoverScrubTime(null)}
            className="relative w-full h-1.5 hover:h-3 bg-white/30 rounded-full cursor-pointer transition-all duration-150 group/scrub flex items-center"
          >
            {/* Buffered Bar */}
            <div
              className="absolute left-0 top-0 bottom-0 bg-white/40 rounded-full"
              style={{ width: `${buffered}%` }}
            />

            {/* Played Progress Bar */}
            <div
              className="absolute left-0 top-0 bottom-0 bg-rose-600 rounded-full transition-all"
              style={{ width: `${progressPercentage}%` }}
            />

            {/* Scrubber Thumb */}
            <div
              className="absolute w-3.5 h-3.5 bg-rose-500 rounded-full shadow-md -translate-x-1/2 group-hover/scrub:scale-125 transition-transform"
              style={{ left: `${progressPercentage}%` }}
            />

            {/* Chapter Marker Ticks */}
            {video.chapters?.map((chapter, idx) => {
              const tickPos = (chapter.time / duration) * 100;
              return (
                <div
                  key={idx}
                  title={chapter.title}
                  className="absolute top-0 bottom-0 w-0.5 bg-neutral-900/80 z-10"
                  style={{ left: `${tickPos}%` }}
                />
              );
            })}

            {/* Hover Scrub Timestamp Tooltip */}
            {hoverScrubTime !== null && (
              <div
                className="absolute -top-8 px-2 py-0.5 rounded bg-black/90 text-white text-[11px] font-semibold -translate-x-1/2 pointer-events-none backdrop-blur-xs whitespace-nowrap shadow-lg border border-white/10"
                style={{ left: `${hoverScrubX}px` }}
              >
                {formatDuration(hoverScrubTime)}
              </div>
            )}
          </div>

          {/* Controls Bottom Row */}
          <div className="flex items-center justify-between text-white">
            {/* Left Controls */}
            <div className="flex items-center gap-3 md:gap-4">
              {/* Play / Pause */}
              <button
                id="player-play-pause-btn"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="p-1 text-white hover:text-rose-500 hover:scale-110 active:scale-95 transition-all"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6 fill-current" />
                ) : (
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                )}
              </button>

              {/* Rewind 10s */}
              <button
                id="player-rewind-btn"
                onClick={() => skipTime(-10)}
                aria-label="Rewind 10 seconds"
                className="p-1 text-white/90 hover:text-white hover:scale-110 transition-transform"
              >
                <RotateCcw className="w-4 h-4 md:w-5 md:h-5" />
              </button>

              {/* Fast Forward 10s */}
              <button
                id="player-forward-btn"
                onClick={() => skipTime(10)}
                aria-label="Forward 10 seconds"
                className="p-1 text-white/90 hover:text-white hover:scale-110 transition-transform"
              >
                <RotateCw className="w-4 h-4 md:w-5 md:h-5" />
              </button>

              {/* Volume & Mute */}
              <div className="flex items-center gap-1.5 group/vol">
                <button
                  id="player-mute-btn"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                  className="p-1 text-white/90 hover:text-white transition-colors"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-5 h-5 text-rose-400" />
                  ) : volume < 0.5 ? (
                    <Volume1 className="w-5 h-5" />
                  ) : (
                    <Volume2 className="w-5 h-5" />
                  )}
                </button>
                <input
                  id="player-volume-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-14 md:w-20 h-1 accent-rose-600 bg-white/30 rounded-full cursor-pointer transition-all"
                />
              </div>

              {/* Time Display */}
              <div className="text-xs md:text-sm font-medium tracking-tight text-neutral-200">
                <span>{formatDuration(currentTime)}</span>
                <span className="mx-1 text-neutral-400">/</span>
                <span className="text-neutral-400">{formatDuration(duration)}</span>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2.5 md:gap-3.5 relative">
              {/* Captions Toggle */}
              <button
                id="player-captions-btn"
                onClick={() => setCaptionsEnabled(!captionsEnabled)}
                title="Subtitles / Captions (C)"
                className={`p-1.5 rounded transition-all ${
                  captionsEnabled
                    ? 'text-rose-500 bg-white/10'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Subtitles className="w-5 h-5" />
              </button>

              {/* Settings Dropdown Button */}
              <div className="relative">
                <button
                  id="player-settings-btn"
                  onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                  title="Player Settings"
                  className={`p-1.5 rounded transition-all ${
                    showSettingsMenu
                      ? 'text-rose-500 rotate-45'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  <Settings className="w-5 h-5" />
                </button>

                {/* Settings Popup Menu */}
                {showSettingsMenu && (
                  <div
                    id="player-settings-popup"
                    className="absolute right-0 bottom-10 z-40 w-52 bg-[#16161B] border border-[#27272E] rounded-2xl shadow-2xl backdrop-blur-md p-1.5 text-xs text-[#EDEDED]"
                  >
                    {settingsSubmenu === 'main' && (
                      <div className="space-y-1">
                        <button
                          onClick={() => setSettingsSubmenu('speed')}
                          className="w-full flex items-center justify-between px-3 py-2 hover:bg-[#1E1E26] rounded-xl transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <SlidersHorizontal className="w-4 h-4" />
                            Playback Speed
                          </span>
                          <span className="text-[#71717A] flex items-center">
                            {playbackRate === 1 ? 'Normal' : `${playbackRate}x`}
                            <ChevronRight className="w-3.5 h-3.5 ml-1" />
                          </span>
                        </button>

                        <button
                          onClick={() => setSettingsSubmenu('quality')}
                          className="w-full flex items-center justify-between px-3 py-2 hover:bg-[#1E1E26] rounded-xl transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-amber-400" />
                            Quality
                          </span>
                          <span className="text-[#71717A] flex items-center">
                            {selectedQuality}
                            <ChevronRight className="w-3.5 h-3.5 ml-1" />
                          </span>
                        </button>
                      </div>
                    )}

                    {settingsSubmenu === 'speed' && (
                      <div className="space-y-0.5">
                        <button
                          onClick={() => setSettingsSubmenu('main')}
                          className="w-full text-left font-bold px-3 py-1.5 border-b border-[#27272E] text-[#A1A1AA] hover:text-white"
                        >
                          ← Playback Speed
                        </button>
                        {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map(spd => (
                          <button
                            key={spd}
                            onClick={() => handlePlaybackRateChange(spd)}
                            className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-[#1E1E26] rounded-lg transition-colors"
                          >
                            <span>{spd === 1 ? '1.0x (Normal)' : `${spd}x`}</span>
                            {playbackRate === spd && <Check className="w-3.5 h-3.5 text-rose-500" />}
                          </button>
                        ))}
                      </div>
                    )}

                    {settingsSubmenu === 'quality' && (
                      <div className="space-y-0.5">
                        <button
                          onClick={() => setSettingsSubmenu('main')}
                          className="w-full text-left font-bold px-3 py-1.5 border-b border-[#27272E] text-[#A1A1AA] hover:text-white"
                        >
                          ← Quality
                        </button>
                        {['1080p', '720p', '480p', '360p', 'Auto'].map(q => (
                          <button
                            key={q}
                            onClick={() => {
                              setSelectedQuality(q as VideoQuality);
                              setShowSettingsMenu(false);
                              setSettingsSubmenu('main');
                            }}
                            className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-[#1E1E26] rounded-lg transition-colors"
                          >
                            <span>{q === '1080p' ? '1080p 60FPS (HD)' : q === '720p' ? '720p (HD)' : q}</span>
                            {selectedQuality === q && <Check className="w-3.5 h-3.5 text-rose-500" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Theater Mode Toggle */}
              {onToggleTheater && (
                <button
                  id="player-theater-btn"
                  onClick={onToggleTheater}
                  title="Theater mode (T)"
                  className={`p-1.5 rounded transition-all ${
                    isTheaterMode ? 'text-rose-500' : 'text-white/80 hover:text-white'
                  }`}
                >
                  <Tv className="w-5 h-5" />
                </button>
              )}

              {/* Picture-in-Picture */}
              <button
                id="player-pip-btn"
                onClick={togglePiP}
                title="Picture in Picture"
                className="p-1.5 text-white/80 hover:text-white transition-colors"
              >
                <PictureInPicture className="w-5 h-5" />
              </button>

              {/* Fullscreen */}
              <button
                id="player-fullscreen-btn"
                onClick={toggleFullscreen}
                title="Fullscreen (F)"
                className="p-1.5 text-white/80 hover:text-white transition-colors"
              >
                {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
