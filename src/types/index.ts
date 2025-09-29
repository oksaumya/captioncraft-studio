/**
 * Core TypeScript interfaces for the video captioning application
 * Defines types for captions, video processing, and API responses
 */

// Caption-related types
export interface Caption {
  id: string;
  start: number; // Start time in seconds
  end: number; // End time in seconds
  text: string;
  confidence?: number; // Whisper API confidence score
}

export interface TimestampedWord {
  word: string;
  start: number;
  end: number;
  confidence?: number;
}

// OpenAI Whisper API response types
export interface WhisperSegment {
  id: number;
  seek: number;
  start: number;
  end: number;
  text: string;
  tokens: number[];
  temperature: number;
  avg_logprob: number;
  compression_ratio: number;
  no_speech_prob: number;
  words?: TimestampedWord[];
}

export interface WhisperResponse {
  task: string;
  language: string;
  duration: number;
  segments: WhisperSegment[];
  words?: TimestampedWord[];
}

// Caption style types
export type CaptionStyle = 'youtube' | 'news' | 'karaoke';

export interface CaptionStyleConfig {
  id: CaptionStyle;
  name: string;
  description: string;
  preview: string;
  position: 'bottom' | 'top' | 'center';
  background: boolean;
  animation: 'none' | 'fade' | 'slide' | 'highlight';
}

// Video processing types
export interface VideoFile {
  file: File;
  url: string;
  duration: number;
  width: number;
  height: number;
  size: number;
  type: string;
}

export interface ProcessingJob {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  message: string;
  startTime: Date;
  endTime?: Date;
}

// Component props types
export interface VideoUploaderProps {
  onVideoUpload: (video: VideoFile) => void;
  isLoading?: boolean;
  error?: string;
}

export interface CaptionGeneratorProps {
  video: VideoFile | null;
  onCaptionsGenerated: (captions: Caption[]) => void;
  isLoading?: boolean;
  error?: string;
}

export interface StyleSelectorProps {
  selectedStyle: CaptionStyle;
  onStyleChange: (style: CaptionStyle) => void;
  availableStyles?: CaptionStyleConfig[];
}

export interface VideoPreviewProps {
  video: VideoFile | null;
  captions: Caption[];
  captionStyle: CaptionStyle;
  currentTime?: number;
  onTimeChange?: (time: number) => void;
}

export interface ExportButtonProps {
  video: VideoFile | null;
  captions: Caption[];
  captionStyle: CaptionStyle;
  onExportStart: () => void;
  onExportComplete: (outputPath: string) => void;
  onExportError: (error: string) => void;
  isExporting?: boolean;
}

// Remotion composition props
export interface CaptionCompositionProps {
  videoSrc: string;
  captions: Caption[];
  style: CaptionStyle;
  videoDuration: number;
  videoWidth: number;
  videoHeight: number;
}

// API route types
export interface GenerateCaptionsRequest {
  audioBlob: Blob;
  language?: string;
  model?: 'whisper-1';
}

export interface GenerateCaptionsResponse {
  success: boolean;
  captions?: Caption[];
  error?: string;
  jobId?: string;
}

export interface ExportVideoRequest {
  videoUrl: string;
  captions: Caption[];
  style: CaptionStyle;
  quality?: 'high' | 'medium' | 'low';
  format?: 'mp4';
  filename?: string;
  videoWidth?: number;
  videoHeight?: number;
  videoDuration?: number;
  fps?: number;
}

export interface ExportVideoResponse {
  success: boolean;
  outputUrl?: string;
  error?: string;
  jobId?: string;
}

// Error types
export interface AppError {
  code: string;
  message: string;
  details?: unknown;
}

// Font configuration for multilingual support
export interface FontConfig {
  family: string;
  weight: number;
  style: 'normal' | 'italic';
  src: string;
  unicodeRange?: string;
}

// Application state
export interface AppState {
  video: VideoFile | null;
  captions: Caption[];
  selectedStyle: CaptionStyle;
  isProcessing: boolean;
  isExporting: boolean;
  error: string | null;
  processingJobs: ProcessingJob[];
}
