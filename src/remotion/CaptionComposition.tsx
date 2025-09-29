/**
 * Remotion Video Composition
 * Main composition that combines video with caption overlays
 */

import React from 'react';
import {
  AbsoluteFill,
  Video,
  useVideoConfig,
  useCurrentFrame,
  interpolate,
  Easing,
} from 'remotion';
import type { CaptionCompositionProps } from '@/types';
import { YouTubeCaptions } from './YouTubeCaptions';
import { NewsCaptions } from './NewsCaptions';
import { KaraokeCaptions } from './KaraokeCaptions';

export const CaptionComposition: React.FC<CaptionCompositionProps> = ({
  videoSrc,
  captions,
  style,
  videoWidth,
  videoHeight,
}) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const currentTime = frame / fps;

  /**
   * Find active captions for current timestamp
   */
  const activeCaptions = captions.filter(
    (caption) => currentTime >= caption.start && currentTime <= caption.end
  );

  /**
   * Calculate video fade-in effect
   */
  const videoOpacity = interpolate(
    frame,
    [0, fps * 0.5], // Fade in over 0.5 seconds
    [0, 1],
    {
      easing: Easing.out(Easing.ease),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  /**
   * Render appropriate caption component based on style
   */
  const renderCaptions = () => {
    if (activeCaptions.length === 0) return null;

    const commonProps = {
      captions: activeCaptions,
      currentTime,
      videoWidth,
      videoHeight,
      fps,
      frame,
    };

    switch (style) {
      case 'youtube':
        return <YouTubeCaptions {...commonProps} />;
      case 'news':
        return <NewsCaptions {...commonProps} />;
      case 'karaoke':
        return <KaraokeCaptions {...commonProps} />;
      default:
        return <YouTubeCaptions {...commonProps} />;
    }
  };

  return (
    <AbsoluteFill>
      {/* Background Video */}
      <Video
        src={videoSrc}
        style={{
          opacity: videoOpacity,
        }}
        muted={false}
      />
      
      {/* Caption Overlay */}
      {renderCaptions()}
      
      {/* Optional: Video border/frame effect */}
      <AbsoluteFill
        style={{
          border: '2px solid rgba(0, 0, 0, 0.1)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
