/**
 * YouTube-style Caption Component for Remotion
 * Bottom-centered captions with semi-transparent background
 */

import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  Easing,
} from 'remotion';
import { HINGLISH_FONT_STACK, getResponsiveFontSize, wrapText } from '@/lib/fontConfig';
import type { Caption } from '@/types';

interface YouTubeCaptionsProps {
  captions: Caption[];
  currentTime: number;
  videoWidth: number;
  videoHeight: number;
  fps: number;
  frame: number;
}

export const YouTubeCaptions: React.FC<YouTubeCaptionsProps> = ({
  captions,
  videoWidth,
  videoHeight,
  fps,
  frame,
}) => {
  const fontSize = getResponsiveFontSize('youtube', videoWidth);
  const maxWidth = videoWidth * 0.8; // 80% of video width

  return (
    <AbsoluteFill>
      {captions.map((caption, index) => {
        // Calculate animation timing for this caption
        const captionStartFrame = caption.start * fps;
        const captionEndFrame = caption.end * fps;
        const fadeInDuration = fps * 0.2; // 0.2 seconds fade in
        const fadeOutDuration = fps * 0.2; // 0.2 seconds fade out

        // Opacity animation
        const opacity = interpolate(
          frame,
          [
            captionStartFrame,
            captionStartFrame + fadeInDuration,
            captionEndFrame - fadeOutDuration,
            captionEndFrame,
          ],
          [0, 1, 1, 0],
          {
            easing: Easing.out(Easing.ease),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        );

        // Scale animation for entrance
        const scale = interpolate(
          frame,
          [captionStartFrame, captionStartFrame + fadeInDuration],
          [0.95, 1],
          {
            easing: Easing.out(Easing.back(1.2)),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        );

        // Split text into lines if needed
        const wrappedLines = wrapText(caption.text, maxWidth, fontSize);

        return (
          <div
            key={`${caption.id}-${index}`}
            style={{
              position: 'absolute',
              bottom: videoHeight * 0.1, // 10% from bottom
              left: '50%',
              transform: `translateX(-50%) scale(${scale})`,
              opacity,
              zIndex: 10,
            }}
          >
            <div
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                borderRadius: '6px',
                padding: '8px 16px',
                textAlign: 'center',
                backdropFilter: 'blur(4px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
              }}
            >
              {wrappedLines.map((line, lineIndex) => (
                <div
                  key={lineIndex}
                  style={{
                    fontFamily: HINGLISH_FONT_STACK,
                    fontSize: fontSize,
                    fontWeight: 600,
                    color: 'white',
                    lineHeight: 1.2,
                    textShadow: '2px 2px 4px rgba(0, 0, 0, 0.8)',
                    marginBottom: lineIndex < wrappedLines.length - 1 ? '4px' : '0',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {line}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
