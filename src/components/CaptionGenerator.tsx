/**
 * CaptionGenerator Component
 * Handles automatic caption generation using OpenAI Whisper API
 */

'use client';

import React, { useState, useCallback } from 'react';
import { 
  Wand2, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Languages,
  Clock,
  Volume2
} from 'lucide-react';
import { extractAudioFromVideo } from '@/lib/videoUtils';
import type { CaptionGeneratorProps, Caption } from '@/types';

const CaptionGenerator: React.FC<CaptionGeneratorProps> = ({
  video,
  onCaptionsGenerated,
  error
}) => {
  const [generationStatus, setGenerationStatus] = useState<
    'idle' | 'extracting' | 'transcribing' | 'processing' | 'completed' | 'error'
  >('idle');
  const [progress, setProgress] = useState<number>(0);
  const [estimatedTime, setEstimatedTime] = useState<number>(0);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('auto');

  /**
   * Supported languages for caption generation
   */
  const supportedLanguages = [
    { code: 'auto', name: 'Auto-detect', flag: '🌐' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'de', name: 'German', flag: '🇩🇪' },
    { code: 'it', name: 'Italian', flag: '🇮🇹' },
    { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
    { code: 'ru', name: 'Russian', flag: '🇷🇺' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
    { code: 'ko', name: 'Korean', flag: '🇰🇷' },
    { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  ];

  /**
   * Estimates processing time based on video duration
   */
  const estimateProcessingTime = useCallback((videoDuration: number): number => {
    // Rough estimate: 10-30 seconds per minute of video
    const baseTime = videoDuration * 0.5; // 30 seconds per minute
    const varianceTime = videoDuration * 0.2; // ±20% variance
    return Math.max(baseTime - varianceTime, 10); // Minimum 10 seconds
  }, []);

  /**
   * Handles the caption generation process
   */
  const handleGenerateCaptions = useCallback(async () => {
    if (!video) return;

    try {
      setGenerationStatus('extracting');
      setProgress(10);
      setEstimatedTime(estimateProcessingTime(video.duration));

      // Step 1: Extract audio from video
      console.log('Extracting audio from video...');
      const audioBlob = await extractAudioFromVideo(video.file);
      setProgress(30);
      setGenerationStatus('transcribing');

      // Step 2: Send audio to Whisper API
      console.log('Sending audio to Whisper API...');
      const formData = new FormData();
      formData.append('audio', audioBlob, 'audio.wav');
      if (selectedLanguage !== 'auto') {
        formData.append('language', selectedLanguage);
      }

      const response = await fetch('/api/generate-captions', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.statusText}`);
      }

      setProgress(70);
      setGenerationStatus('processing');

      const result = await response.json();
      
      if (!result.success) {
        // Check for quota-related errors
        if (result.error && result.error.includes('quota')) {
          throw new Error('OpenAI API quota exceeded. Please check your billing at https://platform.openai.com/billing');
        }
        throw new Error(result.error || 'Caption generation failed');
      }

      // Step 3: Process and optimize captions
      setProgress(90);
      console.log('Processing captions...');
      
      const captions: Caption[] = result.captions || [];
      
      setProgress(100);
      setGenerationStatus('completed');
      
      // Pass captions to parent component
      onCaptionsGenerated(captions);

      // Reset state after brief delay
      setTimeout(() => {
        setGenerationStatus('idle');
        setProgress(0);
        setEstimatedTime(0);
      }, 2000);

    } catch (err) {
      console.error('Caption generation error:', err);
      setGenerationStatus('error');
      setProgress(0);
      
      // Reset error state after delay
      setTimeout(() => {
        setGenerationStatus('idle');
      }, 3000);
    }
  }, [video, selectedLanguage, onCaptionsGenerated, estimateProcessingTime]);

  /**
   * Returns status message based on current generation status
   */
  const getStatusMessage = () => {
    switch (generationStatus) {
      case 'extracting':
        return 'Extracting audio from video...';
      case 'transcribing':
        return 'Transcribing audio with Whisper AI...';
      case 'processing':
        return 'Processing and optimizing captions...';
      case 'completed':
        return 'Captions generated successfully!';
      case 'error':
        return error || 'Caption generation failed';
      default:
        return 'Ready to generate captions';
    }
  };

  /**
   * Returns appropriate icon for current status
   */
  const getStatusIcon = () => {
    switch (generationStatus) {
      case 'extracting':
      case 'transcribing':
      case 'processing':
        return <Loader2 className="w-5 h-5 animate-spin" />;
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Wand2 className="w-5 h-5" />;
    }
  };

  const isProcessing = ['extracting', 'transcribing', 'processing'].includes(generationStatus);
  const canGenerate = video && !isProcessing && generationStatus !== 'completed';

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Language Selection */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Languages className="w-5 h-5 mr-2" />
          Language Settings
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {supportedLanguages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => setSelectedLanguage(lang.code)}
              disabled={isProcessing}
              className={`
                p-3 rounded-lg text-sm font-medium transition-all duration-200
                flex items-center justify-center space-x-2
                ${selectedLanguage === lang.code
                  ? 'bg-blue-100 border-2 border-blue-500 text-blue-700'
                  : 'bg-gray-50 border-2 border-transparent text-gray-700 hover:bg-gray-100'
                }
                ${isProcessing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              <span>{lang.flag}</span>
              <span>{lang.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Video Info */}
      {video && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center">
              <Volume2 className="w-4 h-4 mr-1" />
              {(video.size / (1024 * 1024)).toFixed(1)} MB
            </div>
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              {Math.floor(video.duration / 60)}:{String(Math.floor(video.duration % 60)).padStart(2, '0')}
            </div>
            <div>
              {video.width}×{video.height}
            </div>
          </div>
        </div>
      )}

      {/* Generate Button and Status */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <button
          onClick={handleGenerateCaptions}
          disabled={!canGenerate}
          className={`
            w-full flex items-center justify-center space-x-2 py-3 px-6 rounded-lg 
            font-medium text-white transition-all duration-200
            ${canGenerate
              ? 'bg-blue-600 hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
              : 'bg-gray-400 cursor-not-allowed'
            }
          `}
        >
          {getStatusIcon()}
          <span>
            {generationStatus === 'idle' ? 'Generate Captions' : getStatusMessage()}
          </span>
        </button>

        {/* Progress Bar */}
        {isProcessing && (
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-sm text-gray-600">
              <span>{progress}% complete</span>
              {estimatedTime > 0 && (
                <span>~{Math.ceil(estimatedTime)}s remaining</span>
              )}
            </div>
          </div>
        )}

        {/* Error Message */}
        {generationStatus === 'error' && error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
              <span className="text-red-700 font-medium">Generation Failed</span>
            </div>
            <p className="mt-1 text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Success Message */}
        {generationStatus === 'completed' && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center">
              <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
              <span className="text-green-700 font-medium">Captions Generated!</span>
            </div>
            <p className="mt-1 text-sm text-green-600">
              Your video captions are ready for preview and styling.
            </p>
          </div>
        )}
      </div>

      {/* Generation Tips */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-medium text-yellow-900 mb-2">
          💡 Tips for better caption accuracy:
        </h4>
        <ul className="text-sm text-yellow-800 space-y-1">
          <li>• Select the correct language if known (auto-detect works well too)</li>
          <li>• Ensure clear audio with minimal background noise</li>
          <li>• Videos with multiple speakers may need manual review</li>
          <li>• Processing time varies based on video length and audio quality</li>
        </ul>
      </div>
    </div>
  );
};

export default CaptionGenerator;
