/**
 * VideoPreview Component
 * Real-time video preview with captions using Remotion Player
 */

'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  SkipBack, 
  SkipForward,
  Maximize,
  Settings
} from 'lucide-react';
import { CaptionComposition } from '@/remotion/CaptionComposition';
import type { VideoPreviewProps } from '@/types';

// Extended player ref type to include fallback video element
interface ExtendedPlayerRef extends PlayerRef {
  videoElement?: HTMLVideoElement;
}

const VideoPreview: React.FC<VideoPreviewProps> = ({
  video,
  captions,
  captionStyle,
  onTimeChange: _onTimeChange
}) => {
  const playerRef = useRef<ExtendedPlayerRef | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playerTime, setPlayerTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showFallback, setShowFallback] = useState(false);

  // Update duration when video changes
  useEffect(() => {
    if (video?.duration) {
      setDuration(video.duration);
    }
  }, [video?.duration]);

  // Sync player time when playing
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying && playerRef.current) {
      interval = setInterval(() => {
        if (playerRef.current) {
          const currentFrame = playerRef.current.getCurrentFrame();
          const time = currentFrame / 30;
          setPlayerTime(time);
          if (_onTimeChange) {
            _onTimeChange(time);
          }
        }
      }, 100); // Update every 100ms
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isPlaying, _onTimeChange]);

  // Auto-hide controls in fullscreen mode
  useEffect(() => {
    let hideControlsTimer: NodeJS.Timeout;
    
    if (isFullscreen && showControls) {
      hideControlsTimer = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }

    return () => {
      if (hideControlsTimer) {
        clearTimeout(hideControlsTimer);
      }
    };
  }, [isFullscreen, showControls]);

  /**
   * Handles play/pause toggle
   */
  const handlePlayPause = useCallback(() => {
    if (showFallback) {
      // Handle fallback video element
      const videoEl = playerRef.current?.videoElement;
      if (videoEl) {
        if (isPlaying) {
          videoEl.pause();
          setIsPlaying(false);
        } else {
          videoEl.play();
          setIsPlaying(true);
        }
      }
    } else {
      // Handle Remotion player
      if (playerRef.current) {
        if (isPlaying) {
          playerRef.current.pause();
          setIsPlaying(false);
        } else {
          playerRef.current.play();
          setIsPlaying(true);
        }
      }
    }
  }, [isPlaying, showFallback]);

  /**
   * Handles volume toggle
   */
  const handleVolumeToggle = useCallback(() => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    
    if (showFallback) {
      const videoEl = playerRef.current?.videoElement;
      if (videoEl) {
        videoEl.muted = newMuted;
        videoEl.volume = newMuted ? 0 : volume;
      }
    }
  }, [isMuted, volume, showFallback]);

  /**
   * Handles volume change
   */
  const handleVolumeChange = useCallback((newVolume: number) => {
    setVolume(newVolume);
    if (newVolume === 0) {
      setIsMuted(true);
    } else {
      setIsMuted(false);
    }
    
    if (showFallback) {
      const videoEl = playerRef.current?.videoElement;
      if (videoEl) {
        videoEl.volume = newVolume;
        videoEl.muted = newVolume === 0;
      }
    }
  }, [showFallback]);

  /**
   * Handles seeking (skip forward/backward)
   */
  const handleSeek = useCallback((seconds: number) => {
    const newTime = Math.max(0, Math.min(playerTime + seconds, duration));
    setPlayerTime(newTime);
    
    if (showFallback) {
      // Handle fallback video element
      const videoEl = playerRef.current?.videoElement;
      if (videoEl) {
        videoEl.currentTime = newTime;
      }
    } else {
      // Handle Remotion player
      if (playerRef.current) {
        const frame = Math.floor(newTime * 30); // Convert to frame number
        playerRef.current.seekTo(frame);
      }
    }
  }, [playerTime, duration, showFallback]);

  /**
   * Handles playback rate change
   */
  const handlePlaybackRateChange = useCallback((rate: number) => {
    setPlaybackRate(rate);
    // Note: Remotion Player doesn't expose setPlaybackRate directly
    // Playback rate is controlled via the playbackRate prop
  }, []);

  /**
   * Toggles fullscreen mode
   */
  const handleFullscreen = useCallback(() => {
    setIsFullscreen(!isFullscreen);
    setShowControls(true);
  }, [isFullscreen]);

  /**
   * Formats time for display (MM:SS)
   */
  const formatTime = (time: number): string => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!video) {
    return (
      <div className="w-full max-w-4xl mx-auto bg-gray-100 rounded-lg p-12 text-center">
        <Play className="mx-auto h-16 w-16 text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-600 mb-2">
          No Video Selected
        </h3>
        <p className="text-gray-500">
          Upload a video to see the preview with captions
        </p>
      </div>
    );
  }

  // Ensure we have valid video dimensions with constraints
  const videoWidth = Math.min(video.width || 1920, 1920);
  const videoHeight = Math.min(video.height || 1080, 1080);
  const videoDuration = video.duration || 30;
  const durationInFrames = Math.floor(videoDuration * 30); // 30 fps

  // Calculate responsive container size
  const containerMaxWidth = Math.min(videoWidth, 800); // Max 800px wide
  const containerHeight = (containerMaxWidth * videoHeight) / videoWidth;
  const maxContainerHeight = Math.min(containerHeight, (typeof window !== 'undefined' ? window.innerHeight * 0.7 : 600));

  const compositionProps = {
    videoSrc: video.url,
    captions: captions || [],
    style: captionStyle || 'youtube',
    videoDuration,
    videoWidth,
    videoHeight,
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      <h2 className="text-2xl font-bold text-gray-900 text-center mb-6">
        Video Preview
      </h2>

      {/* Player Container with constrained size */}
      <div
        className={`
          relative bg-black rounded-lg overflow-hidden shadow-lg mx-auto
          ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''}
        `}
        onMouseMove={() => setShowControls(true)}
        style={!isFullscreen ? { 
          aspectRatio: `${videoWidth}/${videoHeight}`,
          maxHeight: `${maxContainerHeight}px`,
          maxWidth: `${containerMaxWidth}px`,
          width: '100%'
        } : {}}
      >
        {/* Remotion Player or Fallback */}
        {!showFallback ? (
          <Player
            ref={playerRef}
            component={CaptionComposition}
            inputProps={compositionProps}
            durationInFrames={durationInFrames}
            compositionWidth={videoWidth}
            compositionHeight={videoHeight}
            fps={30}
            style={isFullscreen ? {
              width: '100vw',
              height: '100vh',
            } : {
              width: '100%',
              height: '100%',
              objectFit: 'contain',
            }}
            controls={false}
            loop={false}
            autoPlay={false}
            playbackRate={playbackRate}
            errorFallback={({ error }: { error: Error }) => {
              console.error('Remotion Player Error:', error);
              setShowFallback(true);
              return (
                <div className="flex flex-col items-center justify-center h-64 bg-gray-100 text-gray-600">
                  <div className="text-red-500 mb-2">⚠ Switching to fallback player...</div>
                  <div className="text-sm">{error.message}</div>
                </div>
              );
            }}
          />
        ) : (
          /* Fallback HTML5 Video Player */
          <div className="relative w-full">
            <video
              ref={(el) => {
                if (el) {
                  el.volume = isMuted ? 0 : volume;
                  // Sync the video element with our player ref for controls
                  if (playerRef.current) {
                    playerRef.current.videoElement = el;
                  }
                }
              }}
              src={video.url}
              className="w-full h-auto object-contain"
              style={isFullscreen ? {
                width: '100vw',
                height: '100vh',
                objectFit: 'contain'
              } : {
                width: '100%',
                height: '100%',
                objectFit: 'contain'
              }}
              onTimeUpdate={(e) => {
                const time = (e.target as HTMLVideoElement).currentTime;
                setPlayerTime(time);
                if (_onTimeChange) {
                  _onTimeChange(time);
                }
              }}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              muted={isMuted}
            />
            {/* Caption overlay for fallback */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="relative w-full h-full">
                {captions
                  .filter((caption) => playerTime >= caption.start && playerTime <= caption.end)
                  .map((caption) => (
                    <div
                      key={caption.id}
                      className="absolute bottom-16 left-1/2 transform -translate-x-1/2 bg-black/80 text-white px-4 py-2 rounded text-center max-w-[80%]"
                      style={{ 
                        fontSize: `${Math.max(14, Math.min(videoWidth / 50, 24))}px`,
                        lineHeight: '1.2'
                      }}
                    >
                      {caption.text}
                    </div>
                  ))
                }
              </div>
            </div>
          </div>
        )}

        {/* Custom Controls Overlay */}
        <div
          className={`
            absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent
            flex flex-col justify-end transition-opacity duration-300
            ${showControls ? 'opacity-100' : 'opacity-0'}
          `}
        >
          {/* Control Bar */}
          <div className="p-4 space-y-3">
            {/* Progress Bar */}
            <div className="relative">
              <input
                type="range"
                min={0}
                max={duration}
                value={playerTime}
                onChange={(e) => {
                  const time = parseFloat(e.target.value);
                  setPlayerTime(time);
                  
                  if (showFallback) {
                    const videoEl = playerRef.current?.videoElement;
                    if (videoEl) {
                      videoEl.currentTime = time;
                    }
                  } else {
                    const frame = Math.floor(time * 30);
                    playerRef.current?.seekTo(frame);
                  }
                }}
                className="w-full h-2 bg-white/30 rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(playerTime / duration) * 100}%, rgba(255,255,255,0.3) ${(playerTime / duration) * 100}%, rgba(255,255,255,0.3) 100%)`
                }}
              />
            </div>

            {/* Control Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {/* Play/Pause */}
                <button
                  onClick={handlePlayPause}
                  className="bg-white/20 backdrop-blur-sm rounded-full p-2 hover:bg-white/30 transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 text-white" />
                  ) : (
                    <Play className="w-6 h-6 text-white ml-0.5" />
                  )}
                </button>

                {/* Skip Backward */}
                <button
                  onClick={() => handleSeek(-10)}
                  className="bg-white/20 backdrop-blur-sm rounded-full p-2 hover:bg-white/30 transition-colors"
                >
                  <SkipBack className="w-5 h-5 text-white" />
                </button>

                {/* Skip Forward */}
                <button
                  onClick={() => handleSeek(10)}
                  className="bg-white/20 backdrop-blur-sm rounded-full p-2 hover:bg-white/30 transition-colors"
                >
                  <SkipForward className="w-5 h-5 text-white" />
                </button>

                {/* Volume Control */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleVolumeToggle}
                    className="bg-white/20 backdrop-blur-sm rounded-full p-2 hover:bg-white/30 transition-colors"
                  >
                    {isMuted ? (
                      <VolumeX className="w-5 h-5 text-white" />
                    ) : (
                      <Volume2 className="w-5 h-5 text-white" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.1}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                    className="w-20 h-2 bg-white/30 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Time Display */}
                <span className="text-white text-sm font-mono">
                  {formatTime(playerTime)} / {formatTime(video.duration)}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                {/* Playback Speed */}
                <select
                  value={playbackRate}
                  onChange={(e) => handlePlaybackRateChange(parseFloat(e.target.value))}
                  className="bg-white/20 backdrop-blur-sm text-white text-sm rounded px-2 py-1 border-none outline-none"
                >
                  <option value={0.25}>0.25x</option>
                  <option value={0.5}>0.5x</option>
                  <option value={0.75}>0.75x</option>
                  <option value={1}>1x</option>
                  <option value={1.25}>1.25x</option>
                  <option value={1.5}>1.5x</option>
                  <option value={2}>2x</option>
                </select>

                {/* Settings */}
                <button className="bg-white/20 backdrop-blur-sm rounded-full p-2 hover:bg-white/30 transition-colors">
                  <Settings className="w-5 h-5 text-white" />
                </button>

                {/* Fullscreen */}
                <button
                  onClick={handleFullscreen}
                  className="bg-white/20 backdrop-blur-sm rounded-full p-2 hover:bg-white/30 transition-colors"
                >
                  <Maximize className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Caption Info */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium text-gray-900">
              Caption Style: {captionStyle} 
              {showFallback && <span className="ml-2 text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Fallback Mode</span>}
            </h4>
            <p className="text-sm text-gray-600">
              {captions.length} caption{captions.length !== 1 ? 's' : ''} • 
              {' '}{Math.floor(duration / 60)}m {Math.floor(duration % 60)}s duration
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowFallback(!showFallback)}
              className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded hover:bg-blue-200 transition-colors"
            >
              {showFallback ? 'Try Remotion' : 'Use Fallback'}
            </button>
            <span className="text-sm text-gray-500">
              {formatTime(playerTime)} / {formatTime(duration)}
            </span>
          </div>
        </div>
      </div>

      {/* Keyboard Shortcuts Info */}
      <div className="text-xs text-gray-500 text-center">
        <p>
          <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-gray-700">Space</kbd> Play/Pause • 
          <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-gray-700 ml-1">←/→</kbd> Seek • 
          <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-gray-700 ml-1">M</kbd> Mute • 
          <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-gray-700 ml-1">F</kbd> Fullscreen
        </p>
      </div>
    </div>
  );
};

export default VideoPreview;
