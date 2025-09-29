/**
 * OpenAI Whisper API integration for speech-to-text conversion
 * Handles audio transcription with timestamps and multilingual support
 */

import OpenAI from 'openai';
import type { Caption, WhisperResponse, WhisperSegment, TimestampedWord } from '@/types';

// Initialize OpenAI client
let openai: OpenAI;

try {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
  console.log('✅ OpenAI client initialized successfully');
} catch (error) {
  console.error('❌ Failed to initialize OpenAI client:', error);
  throw error;
}

/**
 * Configuration for Whisper API requests
 */
export interface WhisperConfig {
  model?: 'whisper-1';
  language?: string;
  response_format?: 'json' | 'verbose_json';
  temperature?: number;
  timestamp_granularities?: ('word' | 'segment')[];
}

/**
 * Generates captions from audio using OpenAI Whisper API
 * Supports word-level timestamps and multilingual detection
 */
export const generateCaptionsFromAudio = async (
  audioBlob: Blob,
  config: WhisperConfig = {}
): Promise<Caption[]> => {
  console.log('🎤 Starting Whisper transcription with config:', config);
  console.log('🎵 Audio blob details:', {
    size: audioBlob.size,
    type: audioBlob.type
  });

  try {
    // Check if API key is available
    if (!process.env.OPENAI_API_KEY) {
      console.error('❌ OPENAI_API_KEY not found in environment');
      throw new Error('OpenAI API key not configured');
    }

    console.log('🔑 OpenAI API Key available:', process.env.OPENAI_API_KEY.substring(0, 10) + '...');

    // Default configuration optimized for caption generation
    const defaultConfig: WhisperConfig = {
      model: 'whisper-1',
      response_format: 'verbose_json',
      temperature: 0, // Deterministic output
      timestamp_granularities: ['word', 'segment'],
      ...config,
    };

    console.log('⚙️ Final config for Whisper:', defaultConfig);

    // Convert Blob to File (required by OpenAI SDK)
    const audioFile = new File([audioBlob], 'audio.wav', {
      type: 'audio/wav',
    });

    console.log('📁 Audio file created for OpenAI:', {
      name: audioFile.name,
      size: audioFile.size,
      type: audioFile.type
    });

    console.log('🚀 Calling OpenAI Whisper API...');
    
    // Call OpenAI Whisper API with proper typing
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: defaultConfig.model || 'whisper-1',
      language: defaultConfig.language,
      response_format: defaultConfig.response_format || 'verbose_json',
      temperature: defaultConfig.temperature || 0,
      timestamp_granularities: defaultConfig.timestamp_granularities,
    });

    console.log('✅ Whisper API response received:', {
      hasText: !!(transcription as unknown as { text?: string }).text,
      hasSegments: !!(transcription as unknown as { segments?: unknown[] }).segments,
      hasWords: !!(transcription as unknown as { words?: unknown[] }).words,
      responseType: typeof transcription
    });

    // Process the response based on format
    if (defaultConfig.response_format === 'verbose_json') {
      return processVerboseResponse(transcription as unknown as WhisperResponse);
    } else {
      // Simple JSON format - create captions from basic text
      return processSimpleResponse({ text: (transcription as { text: string }).text });
    }
  } catch (error) {
    console.error('❌ Whisper API error details:', {
      error: error,
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      type: typeof error
    });
    
    // Check for specific OpenAI API errors
    if (error instanceof Error) {
      if (error.message.includes('429')) {
        console.warn('🔄 OpenAI API quota exceeded - This is the reason for demo captions!');
        console.warn('💳 Please check your OpenAI billing at: https://platform.openai.com/billing');
        return getDemoCaptions();
      }
      
      if (error.message.includes('401') || error.message.includes('invalid_api_key')) {
        console.error('🔑 Invalid API key detected');
        throw new Error('Invalid OpenAI API key. Please check your configuration.');
      }
      
      if (error.message.includes('400')) {
        console.error('📝 Bad request to Whisper API');
        throw new Error('Invalid audio file or request format.');
      }
      
      if (error.message.includes('network') || error.message.includes('fetch')) {
        console.error('🌐 Network error detected');
        throw new Error('Network error. Please check your internet connection.');
      }
    }
    
    throw new Error(
      error instanceof Error 
        ? `Speech-to-text failed: ${error.message}`
        : 'Failed to generate captions from audio'
    );
  }
};

/**
 * Processes verbose JSON response with detailed timing information
 */
const processVerboseResponse = (response: WhisperResponse): Caption[] => {
  const captions: Caption[] = [];

  // Process segments first
  response.segments?.forEach((segment: WhisperSegment, index: number) => {
    // Skip very short segments or segments with low confidence
    if (segment.end - segment.start < 0.5 || segment.no_speech_prob > 0.8) {
      return;
    }

    const caption: Caption = {
      id: `caption-${index}`,
      start: segment.start,
      end: segment.end,
      text: segment.text.trim(),
      confidence: Math.round((1 - segment.no_speech_prob) * 100) / 100,
    };

    captions.push(caption);
  });

  // If word-level timestamps are available, create more granular captions
  if (response.words && response.words.length > 0) {
    return createWordLevelCaptions(response.words);
  }

  return captions;
};

/**
 * Processes simple JSON response (basic text only)
 */
const processSimpleResponse = (response: { text: string }): Caption[] => {
  // Split text into sentences and create rough timing estimates
  const sentences = response.text.split(/[.!?]+/).filter(s => s.trim());
  const averageDuration = 3; // Average seconds per sentence
  
  return sentences.map((sentence, index) => ({
    id: `caption-${index}`,
    start: index * averageDuration,
    end: (index + 1) * averageDuration,
    text: sentence.trim(),
  }));
};

/**
 * Creates captions with word-level granularity for karaoke-style highlighting
 */
const createWordLevelCaptions = (words: TimestampedWord[]): Caption[] => {
  const captions: Caption[] = [];
  const maxWordsPerCaption = 8; // Maximum words per caption line
  const minCaptionDuration = 1.5; // Minimum duration in seconds
  
  let wordBuffer: TimestampedWord[] = [];

  words.forEach((word, index) => {
    wordBuffer.push(word);
    
    // Create new caption when buffer is full or at sentence boundaries
    const shouldCreateCaption = 
      wordBuffer.length >= maxWordsPerCaption ||
      word.word.match(/[.!?]/) ||
      index === words.length - 1 ||
      (wordBuffer.length > 0 && word.start - wordBuffer[0].start > 5); // Max 5 seconds per caption

    if (shouldCreateCaption && wordBuffer.length > 0) {
      const startTime = wordBuffer[0].start;
      const endTime = wordBuffer[wordBuffer.length - 1].end;
      const text = wordBuffer.map(w => w.word).join(' ').trim();
      
      // Ensure minimum caption duration
      const adjustedEndTime = Math.max(endTime, startTime + minCaptionDuration);
      
      captions.push({
        id: `caption-${captions.length}`,
        start: startTime,
        end: adjustedEndTime,
        text: text,
        confidence: calculateAverageConfidence(wordBuffer),
      });
      
      wordBuffer = [];
    }
  });

  return captions;
};

/**
 * Calculates average confidence score for a group of words
 */
const calculateAverageConfidence = (words: TimestampedWord[]): number => {
  if (words.length === 0) return 0;
  
  const totalConfidence = words.reduce((sum, word) => sum + (word.confidence || 0), 0);
  return Math.round((totalConfidence / words.length) * 100) / 100;
};

/**
 * Optimizes caption timing to prevent overlaps and ensure readability
 */
export const optimizeCaptionTiming = (captions: Caption[]): Caption[] => {
  const optimized = [...captions].sort((a, b) => a.start - b.start);
  
  for (let i = 0; i < optimized.length - 1; i++) {
    const current = optimized[i];
    const next = optimized[i + 1];
    
    // Prevent overlapping captions
    if (current.end > next.start) {
      // Leave 0.1 second gap between captions
      current.end = Math.max(next.start - 0.1, current.start + 0.5);
    }
    
    // Ensure minimum caption duration (1 second)
    const minDuration = 1.0;
    if (current.end - current.start < minDuration) {
      current.end = current.start + minDuration;
    }
  }
  
  return optimized;
};

/**
 * Filters captions based on confidence and duration
 */
export const filterLowQualityCaptions = (
  captions: Caption[],
  minConfidence: number = 0.3,
  minDuration: number = 0.5
): Caption[] => {
  return captions.filter(caption => {
    const hasGoodConfidence = !caption.confidence || caption.confidence >= minConfidence;
    const hasMinDuration = (caption.end - caption.start) >= minDuration;
    const hasValidText = caption.text.trim().length > 0;
    
    return hasGoodConfidence && hasMinDuration && hasValidText;
  });
};

/**
 * Detects Hinglish content and applies appropriate text processing
 * Handles mixed Hindi-English text for better rendering
 */
export const processHinglishText = (text: string): string => {
  // Common Hinglish patterns and corrections
  const hinglishPatterns = [
    // Common transliteration fixes
    { pattern: /\bhai\b/gi, replacement: 'है' },
    { pattern: /\bke\b/gi, replacement: 'के' },
    { pattern: /\bki\b/gi, replacement: 'की' },
    { pattern: /\bmein\b/gi, replacement: 'में' },
    { pattern: /\bse\b/gi, replacement: 'से' },
  ];
  
  let processedText = text;
  
  // Apply pattern replacements only if the text contains mixed script
  const hasDevanagari = /[\u0900-\u097F]/.test(text);
  const hasLatin = /[a-zA-Z]/.test(text);
  
  if (hasLatin && !hasDevanagari) {
    // Text is in Latin script, might need transliteration
    hinglishPatterns.forEach(({ pattern, replacement }) => {
      processedText = processedText.replace(pattern, replacement);
    });
  }
  
  return processedText.trim();
};

/**
 * Validates OpenAI API key and configuration
 */
export const validateWhisperConfig = (): { isValid: boolean; error?: string } => {
  console.log('🔍 Validating Whisper config...');
  
  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ OPENAI_API_KEY environment variable not found');
    return {
      isValid: false,
      error: 'OpenAI API key is not configured. Please add OPENAI_API_KEY to your environment variables.',
    };
  }

  const apiKey = process.env.OPENAI_API_KEY;
  console.log('🔑 API key found:', {
    length: apiKey.length,
    prefix: apiKey.substring(0, 10),
    startsWithSk: apiKey.startsWith('sk-')
  });

  if (!apiKey.startsWith('sk-')) {
    console.error('❌ Invalid API key format');
    return {
      isValid: false,
      error: 'Invalid OpenAI API key format. API key should start with "sk-".',
    };
  }

  console.log('✅ Whisper config validation passed');
  return { isValid: true };
};

/**
 * Provides demo captions when API is unavailable
 * This helps users test the application without API credits
 */
const getDemoCaptions = (): Caption[] => {
  console.warn('⚠️ Returning demo captions - OpenAI API quota exceeded');
  return [
    {
      id: 'demo-caption-1',
      start: 0.0,
      end: 3.5,
      text: '[DEMO] Welcome to CaptionCraft Studio!',
      confidence: 0.95,
    },
    {
      id: 'demo-caption-2',
      start: 3.5,
      end: 7.0,
      text: '[DEMO] OpenAI API quota exceeded - showing demo captions',
      confidence: 0.92,
    },
    {
      id: 'demo-caption-3',
      start: 7.0,
      end: 10.5,
      text: '[DEMO] Please check your OpenAI billing to enable real transcription',
      confidence: 0.88,
    },
    {
      id: 'demo-caption-4',
      start: 10.5,
      end: 14.0,
      text: '[DEMO] You can choose from different caption styles.',
      confidence: 0.91,
    },
    {
      id: 'demo-caption-5',
      start: 14.0,
      end: 17.5,
      text: '[DEMO] YouTube style, News style, and Karaoke style.',
      confidence: 0.89,
    },
    {
      id: 'demo-caption-6',
      start: 17.5,
      end: 21.0,
      text: '[DEMO] Each style has unique formatting and animations.',
      confidence: 0.93,
    },
    {
      id: 'demo-caption-7',
      start: 21.0,
      end: 24.5,
      text: '[DEMO] Perfect for social media और professional videos!',
      confidence: 0.87,
    },
    {
      id: 'demo-caption-8',
      start: 24.5,
      end: 28.0,
      text: '[DEMO] Add credits to OpenAI account to enable real transcription.',
      confidence: 0.94,
    },
  ];
};
