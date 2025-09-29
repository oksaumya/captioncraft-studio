/**
 * Karaoke-style Caption Component for Remotion
 * Word-by-word highlighting synchronized with speech timing
 */

import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  Easing,
} from 'remotion';
import { HINGLISH_FONT_STACK, getResponsiveFontSize, wrapText } from '@/lib/fontConfig';
import type { Caption } from '@/types';

interface KaraokeCaptionsProps {
  captions: Caption[];
  currentTime: number;
  videoWidth: number;
  videoHeight: number;
  fps: number;
  frame: number;
}

export const KaraokeCaptions: React.FC<KaraokeCaptionsProps> = ({
  captions,
  currentTime,
  videoWidth,
  videoHeight,
  fps,
  frame,
}) => {
  const fontSize = getResponsiveFontSize('karaoke', videoWidth);
  const maxWidth = videoWidth * 0.9; // 90% of video width for karaoke

  /**
   * Calculates which word should be highlighted based on timing
   */
  const getHighlightedWordIndex = (caption: Caption, currentTime: number): number => {
    const captionDuration = caption.end - caption.start;
    const timeInCaption = currentTime - caption.start;
    const words = caption.text.split(' ');
    
    // Estimate word timing (simple linear distribution)
    const wordDuration = captionDuration / words.length;
    const wordIndex = Math.floor(timeInCaption / wordDuration);
    
    return Math.max(0, Math.min(wordIndex, words.length - 1));
  };

  return (
    <AbsoluteFill>
      {captions.map((caption, index) => {
        // Calculate animation timing for this caption
        const captionStartFrame = caption.start * fps;
        const captionEndFrame = caption.end * fps;
        const fadeInDuration = fps * 0.15; // Quick fade in
        const fadeOutDuration = fps * 0.15; // Quick fade out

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

        // Bounce animation for entrance
        const bounceScale = interpolate(
          frame,
          [captionStartFrame, captionStartFrame + fadeInDuration],
          [0.8, 1],
          {
            easing: Easing.out(Easing.back(1.5)),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        );

        // Get currently highlighted word
        const highlightedWordIndex = getHighlightedWordIndex(caption, currentTime);
        
        // Split into lines if needed
        const wrappedLines = wrapText(caption.text, maxWidth, fontSize);
        
        return (
          <div
            key={`${caption.id}-${index}`}
            style={{
              position: 'absolute',
              bottom: videoHeight * 0.15, // 15% from bottom
              left: '50%',
              transform: `translateX(-50%) scale(${bounceScale})`,
              opacity,
              zIndex: 10,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
              }}
            >
              {wrappedLines.map((line, lineIndex) => {
                const lineWords = line.split(' ');
                let wordOffset = 0;
                
                // Calculate word offset for this line
                for (let i = 0; i < lineIndex; i++) {
                  wordOffset += wrappedLines[i].split(' ').length;
                }

                return (
                  <div
                    key={lineIndex}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                      marginBottom: lineIndex < wrappedLines.length - 1 ? '8px' : '0',
                    }}
                  >
                    {lineWords.map((word, wordIndex) => {
                      const globalWordIndex = wordOffset + wordIndex;
                      const isHighlighted = globalWordIndex === highlightedWordIndex;
                      const wasHighlighted = globalWordIndex < highlightedWordIndex;
                      
                      // Scale animation for highlighted word
                      const wordScale = interpolate(
                        frame,
                        [
                          captionStartFrame + (globalWordIndex * fps * 0.1),
                          captionStartFrame + (globalWordIndex * fps * 0.1) + fps * 0.1,
                        ],
                        [1, isHighlighted ? 1.15 : 1],
                        {
                          easing: Easing.out(Easing.back(1.2)),
                          extrapolateLeft: 'clamp',
                          extrapolateRight: 'clamp',
                        }
                      );

                      // Color animation
                      const wordColor = isHighlighted
                        ? '#fbbf24' // Bright yellow for current word
                        : wasHighlighted
                        ? '#60a5fa' // Light blue for completed words
                        : '#ffffff'; // White for upcoming words

                      // Glow effect for highlighted word
                      const textShadow = isHighlighted
                        ? '0 0 20px #fbbf24, 2px 2px 4px rgba(0, 0, 0, 0.8)'
                        : wasHighlighted
                        ? '0 0 10px #60a5fa, 1px 1px 2px rgba(0, 0, 0, 0.8)'
                        : '2px 2px 4px rgba(0, 0, 0, 0.8)';

                      return (
                        <span
                          key={`${globalWordIndex}-${word}`}
                          style={{
                            fontFamily: HINGLISH_FONT_STACK,
                            fontSize: fontSize,
                            fontWeight: 700,
                            color: wordColor,
                            textShadow,
                            marginRight: '8px',
                            marginBottom: '4px',
                            transform: `scale(${wordScale})`,
                            transition: 'all 0.1s ease-out',
                            display: 'inline-block',
                            cursor: 'default',
                          }}
                        >
                          {word}
                        </span>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Progress bar for caption timing */}
            <div
              style={{
                marginTop: '12px',
                width: '200px',
                height: '3px',
                backgroundColor: 'rgba(255, 255, 255, 0.3)',
                borderRadius: '2px',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  height: '100%',
                  backgroundColor: '#fbbf24',
                  borderRadius: '2px',
                  width: `${interpolate(
                    currentTime,
                    [caption.start, caption.end],
                    [0, 100],
                    {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    }
                  )}%`,
                  boxShadow: '0 0 8px #fbbf24',
                }}
              />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
