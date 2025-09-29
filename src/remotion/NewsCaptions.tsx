/**
 * News-style Caption Component for Remotion
 * Top banner captions similar to breaking news tickers
 */

import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  Easing,
} from 'remotion';
import { HINGLISH_FONT_STACK, getResponsiveFontSize } from '@/lib/fontConfig';
import type { Caption } from '@/types';

interface NewsCaptionsProps {
  captions: Caption[];
  currentTime: number;
  videoWidth: number;
  videoHeight: number;
  fps: number;
  frame: number;
}

export const NewsCaptions: React.FC<NewsCaptionsProps> = ({
  captions,
  videoWidth,
  videoHeight,
  fps,
  frame,
}) => {
  const fontSize = getResponsiveFontSize('news', videoWidth);

  return (
    <AbsoluteFill>
      {captions.map((caption, index) => {
        // Calculate animation timing for this caption
        const captionStartFrame = caption.start * fps;
        const captionEndFrame = caption.end * fps;
        const slideInDuration = fps * 0.3; // 0.3 seconds slide in
        const slideOutDuration = fps * 0.3; // 0.3 seconds slide out

        // Slide animation from right to left
        const slideProgress = interpolate(
          frame,
          [captionStartFrame, captionStartFrame + slideInDuration],
          [videoWidth, 0],
          {
            easing: Easing.out(Easing.cubic),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        );

        // Slide out animation
        const slideOut = interpolate(
          frame,
          [captionEndFrame - slideOutDuration, captionEndFrame],
          [0, -videoWidth],
          {
            easing: Easing.in(Easing.cubic),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        );

        // Combine slide in and slide out
        const translateX = frame >= captionEndFrame - slideOutDuration ? slideOut : slideProgress;

        // Opacity for smooth appearance
        const opacity = interpolate(
          frame,
          [
            captionStartFrame,
            captionStartFrame + slideInDuration * 0.5,
            captionEndFrame - slideOutDuration * 0.5,
            captionEndFrame,
          ],
          [0, 1, 1, 0],
          {
            easing: Easing.out(Easing.ease),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        );

        return (
          <div
            key={`${caption.id}-${index}`}
            style={{
              position: 'absolute',
              top: videoHeight * 0.05, // 5% from top
              left: 0,
              right: 0,
              transform: `translateX(${translateX}px)`,
              opacity,
              zIndex: 10,
            }}
          >
            {/* News Banner Background */}
            <div
              style={{
                background: 'linear-gradient(135deg, #dc2626, #b91c1c)',
                padding: '12px 24px',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
              }}
            >
              {/* Animated background pattern */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)',
                  transform: `translateX(${interpolate(frame % (fps * 3), [0, fps * 3], [-100, videoWidth])}px)`,
                  opacity: 0.3,
                }}
              />
              
              <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                {/* Live indicator */}
                <div
                  style={{
                    backgroundColor: 'white',
                    color: '#dc2626',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: fontSize * 0.6,
                    fontWeight: 'bold',
                    marginRight: '16px',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <div
                    style={{
                      width: '8px',
                      height: '8px',
                      backgroundColor: '#dc2626',
                      borderRadius: '50%',
                      marginRight: '6px',
                      animation: 'pulse 1.5s ease-in-out infinite',
                    }}
                  />
                  LIVE
                </div>

                {/* Caption text */}
                <div
                  style={{
                    fontFamily: HINGLISH_FONT_STACK,
                    fontSize: fontSize,
                    fontWeight: 600,
                    color: 'white',
                    textShadow: '1px 1px 2px rgba(0, 0, 0, 0.5)',
                    flex: 1,
                  }}
                >
                  {caption.text}
                </div>
              </div>
            </div>

            {/* Bottom accent line */}
            <div
              style={{
                height: '3px',
                background: 'linear-gradient(90deg, #fbbf24, #f59e0b, #d97706)',
                opacity,
              }}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
