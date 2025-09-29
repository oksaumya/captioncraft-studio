/**
 * Utility functions for video processing and audio extraction
 * Handles FFmpeg operations, file validation, and video metadata extraction
 */

import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import type { VideoFile, AppError } from '@/types';

// Initialize FFmpeg instance
let ffmpeg: FFmpeg | null = null;

/**
 * Initializes FFmpeg with WebAssembly support
 * Downloads and loads FFmpeg core files for browser usage
 */
export const initializeFFmpeg = async (): Promise<void> => {
  // Ensure this only runs in the browser
  if (typeof window === 'undefined') {
    throw new Error('FFmpeg can only be initialized in the browser environment');
  }

  if (ffmpeg) return;

  try {
    ffmpeg = new FFmpeg();
    
    // Set up logging for debugging
    ffmpeg.on('log', ({ message }) => {
      console.log('FFmpeg:', message);
    });
    
    ffmpeg.on('progress', ({ progress, time }) => {
      console.log(`FFmpeg progress: ${Math.round(progress * 100)}% (${time}s)`);
    });

    // Load FFmpeg core files from CDN with fallback URLs
    let baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
    
    try {
      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
      });
    } catch (primaryError) {
      console.warn('Primary CDN failed, trying alternative...', primaryError);
      
      // Fallback to different CDN
      baseURL = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm';
      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
      });
    }
    
    console.log('FFmpeg initialized successfully');
  } catch (error) {
    console.error('Failed to initialize FFmpeg:', error);
    ffmpeg = null;
    throw new Error('Failed to initialize video processing engine. Please check your internet connection and try again.');
  }
};

/**
 * Validates uploaded video file
 * Checks file type, size, and basic integrity
 */
export const validateVideoFile = (file: File): { isValid: boolean; error?: string } => {
  // Check file type
  const validTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/webm'];
  if (!validTypes.includes(file.type)) {
    return {
      isValid: false,
      error: 'Invalid file type. Please upload MP4, AVI, MOV, or WebM files only.',
    };
  }

  // Check file size (max 100MB)
  const maxSize = 100 * 1024 * 1024; // 100MB in bytes
  if (file.size > maxSize) {
    return {
      isValid: false,
      error: 'File too large. Please upload videos smaller than 100MB.',
    };
  }

  // Check minimum file size (1KB)
  if (file.size < 1024) {
    return {
      isValid: false,
      error: 'File too small. This might not be a valid video file.',
    };
  }

  return { isValid: true };
};

/**
 * Extracts video metadata using HTML5 Video API
 * Gets duration, dimensions, and creates object URL
 */
export const extractVideoMetadata = (file: File): Promise<VideoFile> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const url = URL.createObjectURL(file);
    
    video.onloadedmetadata = () => {
      const videoFile: VideoFile = {
        file,
        url,
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
        size: file.size,
        type: file.type,
      };
      
      resolve(videoFile);
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load video metadata'));
    };

    video.src = url;
  });
};

/**
 * Extracts audio from video file using Web API with FFmpeg fallback
 * Prioritizes Web Audio API for better browser compatibility
 */
export const extractAudioFromVideo = async (videoFile: File): Promise<Blob> => {
  // Check if we're in a browser environment
  if (typeof window === 'undefined') {
    throw new Error('Audio extraction is only available in the browser');
  }

  // Try Web API approach first (more reliable in browsers)
  try {
    console.log('Attempting audio extraction with Web Audio API...');
    return await extractAudioWithWebAPI(videoFile);
  } catch (webApiError) {
    console.warn('Web API extraction failed, trying FFmpeg approach:', webApiError);
    
    // Fallback to FFmpeg approach
    try {
      return await extractAudioWithFFmpeg(videoFile);
    } catch (ffmpegError) {
      console.error('Both Web API and FFmpeg extraction failed');
      console.error('Web API error:', webApiError);
      console.error('FFmpeg error:', ffmpegError);
      throw new Error('Failed to extract audio from video. Please try with a different video file format (MP4 recommended).');
    }
  }
};

/**
 * Extracts audio using FFmpeg (primary method)
 */
const extractAudioWithFFmpeg = async (videoFile: File): Promise<Blob> => {
  if (!ffmpeg) {
    await initializeFFmpeg();
  }

  if (!ffmpeg) {
    throw new Error('FFmpeg not available');
  }

  try {
    const inputFileName = 'input.mp4';
    const outputFileName = 'output.wav';

    // Write input video file to FFmpeg filesystem
    await ffmpeg.writeFile(inputFileName, await fetchFile(videoFile));

    // Extract audio with optimized settings for speech recognition
    await ffmpeg.exec([
      '-i', inputFileName,
      '-vn', // No video
      '-acodec', 'pcm_s16le', // PCM 16-bit little-endian
      '-ar', '16000', // 16kHz sample rate (optimal for Whisper)
      '-ac', '1', // Mono channel
      '-f', 'wav', // WAV format
      outputFileName
    ]);

    // Read the output audio file
    const audioData = await ffmpeg.readFile(outputFileName);
    
    // Clean up FFmpeg filesystem
    await ffmpeg.deleteFile(inputFileName);
    await ffmpeg.deleteFile(outputFileName);

    // Convert FileData to Blob
    const audioBlob = new Blob([audioData as BlobPart], { type: 'audio/wav' });
    
    return audioBlob;
  } catch (error) {
    console.error('FFmpeg audio extraction failed:', error);
    throw error;
  }
};

/**
 * Extracts audio from video file using Web Audio API (fallback method)
 * More reliable than FFmpeg in browser environments
 */
const extractAudioWithWebAPI = async (videoFile: File): Promise<Blob> => {
  console.log('🎵 Starting Web API audio extraction for:', {
    name: videoFile.name,
    size: videoFile.size,
    type: videoFile.type
  });

  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    
    video.onloadedmetadata = () => {
      console.log('📹 Video metadata loaded:', {
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight
      });

      try {
        // Create audio context
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const audioContext = new AudioContextClass();
        
        console.log('🎤 Audio context created:', {
          state: audioContext.state,
          sampleRate: audioContext.sampleRate
        });
        
        // Create media element source
        const source = audioContext.createMediaElementSource(video);
        const destination = audioContext.createMediaStreamDestination();
        
        // Connect source to destination
        source.connect(destination);
        
        // Create media recorder to capture audio
        const mediaRecorder = new MediaRecorder(destination.stream, {
          mimeType: 'audio/webm;codecs=opus'
        });
        
        console.log('🎙️ MediaRecorder created:', {
          mimeType: mediaRecorder.mimeType,
          state: mediaRecorder.state
        });
        
        const chunks: Blob[] = [];
        
        mediaRecorder.ondataavailable = (event) => {
          console.log('📊 Audio data received:', event.data.size, 'bytes');
          if (event.data.size > 0) {
            chunks.push(event.data);
          }
        };
        
        mediaRecorder.onstop = () => {
          console.log('⏹️ Recording stopped, total chunks:', chunks.length);
          const audioBlob = new Blob(chunks, { type: 'audio/webm' });
          console.log('🎵 Audio blob created:', {
            size: audioBlob.size,
            type: audioBlob.type
          });
          
          // Clean up
          URL.revokeObjectURL(video.src);
          video.remove();
          audioContext.close();
          resolve(audioBlob);
        };
        
        mediaRecorder.onerror = (error) => {
          console.error('MediaRecorder error:', error);
          reject(new Error('Failed to record audio from video'));
        };
        
        // Set up video event handlers
        video.onended = () => {
          mediaRecorder.stop();
        };
        
        video.onerror = () => {
          reject(new Error('Failed to load video for audio extraction'));
        };
        
        // Start recording and play video (muted to avoid feedback)
        video.muted = true;
        video.crossOrigin = 'anonymous'; // Handle CORS issues
        mediaRecorder.start(100); // Collect data every 100ms
        
        // Play video to trigger audio extraction
        video.play().catch(error => {
          console.error('Video play error:', error);
          reject(new Error('Failed to play video for audio extraction'));
        });
        
      } catch (error) {
        console.error('Audio extraction setup failed:', error);
        reject(new Error(`Audio extraction failed: ${error}`));
      }
    };
    
    video.onerror = (error) => {
      console.error('Video loading failed:', error);
      reject(new Error('Failed to load video file'));
    };
    
    // Load the video file
    video.src = URL.createObjectURL(videoFile);
    video.preload = 'metadata';
    video.load();
  });
};

/**
 * Converts video timestamp to formatted string (HH:MM:SS.mmm)
 */
export const formatTimestamp = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const milliseconds = Math.floor((seconds % 1) * 1000);

  const pad = (num: number, size: number) => num.toString().padStart(size, '0');

  return `${pad(hours, 2)}:${pad(minutes, 2)}:${pad(secs, 2)}.${pad(milliseconds, 3)}`;
};

/**
 * Parses formatted timestamp string to seconds
 */
export const parseTimestamp = (timestamp: string): number => {
  const parts = timestamp.split(':');
  if (parts.length !== 3) return 0;

  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  const [seconds, milliseconds = '0'] = parts[2].split('.');

  return hours * 3600 + minutes * 60 + parseInt(seconds, 10) + parseInt(milliseconds, 10) / 1000;
};

/**
 * Calculates optimal video compression settings
 * Based on input video dimensions and target quality
 */
export const getOptimalCompressionSettings = (
  width: number,
  height: number,
  targetQuality: 'high' | 'medium' | 'low' = 'medium'
): string[] => {
  const settings = {
    high: ['-crf', '18', '-preset', 'slow'],
    medium: ['-crf', '23', '-preset', 'medium'],
    low: ['-crf', '28', '-preset', 'fast']
  };

  // Scale down large videos for better performance
  const maxDimension = Math.max(width, height);
  const scaleArgs = [];
  
  if (maxDimension > 1920) {
    scaleArgs.push('-vf', 'scale=1920:-2');
  } else if (maxDimension > 1280) {
    scaleArgs.push('-vf', 'scale=1280:-2');
  }

  return [...settings[targetQuality], ...scaleArgs];
};

/**
 * Creates a download link for processed video
 */
export const downloadVideo = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/**
 * Error handler with user-friendly messages
 */
export const handleVideoProcessingError = (error: unknown): AppError => {
  console.error('Video processing error:', error);
  
  if (error instanceof Error) {
    if (error.message.includes('FFmpeg')) {
      return {
        code: 'FFMPEG_ERROR',
        message: 'Video processing failed. Please try with a different video file.',
        details: error.message,
      };
    }
    
    if (error.message.includes('network') || error.message.includes('fetch')) {
      return {
        code: 'NETWORK_ERROR',
        message: 'Network error occurred. Please check your connection and try again.',
        details: error.message,
      };
    }
  }

  return {
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred during video processing.',
    details: error,
  };
};
