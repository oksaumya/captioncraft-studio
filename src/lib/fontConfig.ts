/**
 * Font configuration for multilingual text rendering
 * Handles Noto Sans and Noto Sans Devanagari fonts for Hinglish support
 */

import type { FontConfig } from '@/types';

/**
 * Font configurations for different languages and scripts
 */
export const FONT_CONFIGS: FontConfig[] = [
  // Primary Latin font for English text
  {
    family: 'Noto Sans',
    weight: 400,
    style: 'normal',
    src: '/fonts/NotoSans-Regular.ttf',
  },
  {
    family: 'Noto Sans',
    weight: 600,
    style: 'normal',
    src: '/fonts/NotoSans-SemiBold.ttf',
  },
  {
    family: 'Noto Sans',
    weight: 700,
    style: 'normal',
    src: '/fonts/NotoSans-Bold.ttf',
  },
  
  // Devanagari font for Hindi text
  {
    family: 'Noto Sans Devanagari',
    weight: 400,
    style: 'normal',
    src: '/fonts/NotoSansDevanagari-Regular.ttf',
    unicodeRange: 'U+0900-097F, U+1CD0-1CDF, U+200C-200D, U+20A8, U+20B9, U+25CC, U+A830-A839, U+A8E0-A8FB',
  },
  {
    family: 'Noto Sans Devanagari',
    weight: 600,
    style: 'normal',
    src: '/fonts/NotoSansDevanagari-SemiBold.ttf',
    unicodeRange: 'U+0900-097F, U+1CD0-1CDF, U+200C-200D, U+20A8, U+20B9, U+25CC, U+A830-A839, U+A8E0-A8FB',
  },
  {
    family: 'Noto Sans Devanagari',
    weight: 700,
    style: 'normal',
    src: '/fonts/NotoSansDevanagari-Bold.ttf',
    unicodeRange: 'U+0900-097F, U+1CD0-1CDF, U+200C-200D, U+20A8, U+20B9, U+25CC, U+A830-A839, U+A8E0-A8FB',
  },
];

/**
 * Font stack for optimal Hinglish rendering
 * Prioritizes Devanagari font for Hindi characters, falls back to Noto Sans
 */
export const HINGLISH_FONT_STACK = '"Noto Sans Devanagari", "Noto Sans", sans-serif';
export const LATIN_FONT_STACK = '"Noto Sans", sans-serif';

/**
 * Generates CSS font-face declarations for all configured fonts
 */
export const generateFontFaceCSS = (): string => {
  return FONT_CONFIGS.map(font => `
    @font-face {
      font-family: "${font.family}";
      font-weight: ${font.weight};
      font-style: ${font.style};
      font-display: swap;
      src: url("${font.src}") format("truetype");
      ${font.unicodeRange ? `unicode-range: ${font.unicodeRange};` : ''}
    }
  `).join('\n');
};

/**
 * Detects if text contains Devanagari characters
 */
export const hasDevanagariScript = (text: string): boolean => {
  return /[\u0900-\u097F]/.test(text);
};

/**
 * Detects if text contains mixed scripts (Hinglish)
 */
export const isMixedScript = (text: string): boolean => {
  const hasDevanagari = hasDevanagariScript(text);
  const hasLatin = /[a-zA-Z]/.test(text);
  return hasDevanagari && hasLatin;
};

/**
 * Returns appropriate font stack based on text content
 */
export const getFontStackForText = (text: string): string => {
  if (hasDevanagariScript(text)) {
    return HINGLISH_FONT_STACK;
  }
  return LATIN_FONT_STACK;
};

/**
 * Font loading utility for Remotion compositions
 */
export const loadFontsForRemotion = async (): Promise<void> => {
  // Preload fonts in the browser
  const fontPromises = FONT_CONFIGS.map(async (font) => {
    try {
      const fontFace = new FontFace(font.family, `url(${font.src})`);
      const loadedFont = await fontFace.load();
      document.fonts.add(loadedFont);
      console.log(`Loaded font: ${font.family} ${font.weight}`);
    } catch (error) {
      console.error(`Failed to load font: ${font.family}`, error);
    }
  });

  await Promise.allSettled(fontPromises);
};

/**
 * Font size calculations for different caption styles
 */
export const FONT_SIZE_CONFIG = {
  youtube: {
    base: 24,
    mobile: 18,
    tablet: 20,
  },
  news: {
    base: 22,
    mobile: 16,
    tablet: 18,
  },
  karaoke: {
    base: 28,
    mobile: 20,
    tablet: 24,
  },
};

/**
 * Calculates responsive font size based on video dimensions
 */
export const getResponsiveFontSize = (
  style: keyof typeof FONT_SIZE_CONFIG,
  videoWidth: number
): number => {
  const config = FONT_SIZE_CONFIG[style];
  
  // Base calculations on video width
  if (videoWidth <= 480) {
    return config.mobile;
  } else if (videoWidth <= 768) {
    return config.tablet;
  } else {
    // Scale font size for larger videos
    const scaleFactor = Math.min(videoWidth / 1920, 2); // Max 2x scaling
    return Math.round(config.base * scaleFactor);
  }
};

/**
 * Text measurement utilities for caption positioning
 */
export const measureText = (
  text: string,
  fontSize: number,
  fontFamily: string = HINGLISH_FONT_STACK
): { width: number; height: number } => {
  // Create a temporary canvas for text measurement
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  
  if (!context) {
    return { width: text.length * fontSize * 0.6, height: fontSize };
  }
  
  context.font = `${fontSize}px ${fontFamily}`;
  const metrics = context.measureText(text);
  
  return {
    width: metrics.width,
    height: fontSize * 1.2, // Approximate line height
  };
};

/**
 * Word wrapping utility for long captions
 */
export const wrapText = (
  text: string,
  maxWidth: number,
  fontSize: number,
  fontFamily: string = HINGLISH_FONT_STACK
): string[] => {
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';
  
  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const { width } = measureText(testLine, fontSize, fontFamily);
    
    if (width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        // Single word is too long, force it on a line
        lines.push(word);
      }
    }
  }
  
  if (currentLine) {
    lines.push(currentLine);
  }
  
  return lines;
};
