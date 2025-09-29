/**
 * ExportButton Component
 * Handles video export with embedded captions using Remotion
 */

'use client';

import React, { useState, useCallback } from 'react';
import { 
  Download, 
  Loader2, 
  Film,
  Settings,
  FileVideo
} from 'lucide-react';
import type { ExportButtonProps } from '@/types';

interface ExportSettings {
  quality: 'high' | 'medium' | 'low';
  format: 'mp4';
  codec: 'h264';
  filename: string;
}

const ExportButton: React.FC<ExportButtonProps> = ({
  video,
  captions,
  captionStyle,
  onExportStart,
  onExportComplete,
  onExportError,
  isExporting = false
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [exportSettings, setExportSettings] = useState<ExportSettings>({
    quality: 'high',
    format: 'mp4',
    codec: 'h264',
    filename: video ? `${video.file.name.split('.')[0]}_with_captions` : 'video_with_captions'
  });
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState<string>('');

  /**
   * Quality settings for export
   */
  const qualitySettings = {
    high: {
      crf: 18,
      bitrate: '8000k',
      preset: 'slow',
      description: 'Best quality, larger file size'
    },
    medium: {
      crf: 23,
      bitrate: '4000k',
      preset: 'medium',
      description: 'Good quality, moderate file size'
    },
    low: {
      crf: 28,
      bitrate: '2000k',
      preset: 'fast',
      description: 'Lower quality, smaller file size'
    }
  };

  /**
   * Polls export progress from the server
   */
  const pollExportProgress = useCallback(async (jobId: string): Promise<void> => {
    const maxAttempts = 120; // 10 minutes max (5s intervals)
    let attempts = 0;

    const poll = async (): Promise<void> => {
      try {
        const response = await fetch(`/api/export-status/${jobId}`);
        const result = await response.json();

        if (result.status === 'completed') {
          setExportProgress(100);
          setExportStatus('Export completed!');
          onExportComplete(result.outputUrl);
          
          // Trigger download
          const link = document.createElement('a');
          link.href = result.outputUrl;
          link.download = `${exportSettings.filename}.${exportSettings.format}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          return;
        }

        if (result.status === 'error') {
          throw new Error(result.error || 'Export failed');
        }

        if (result.status === 'processing') {
          setExportProgress(Math.min(result.progress || 0, 90));
          setExportStatus(result.message || 'Processing...');
        }

        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 5000); // Poll every 5 seconds
        } else {
          throw new Error('Export timed out');
        }

      } catch (error) {
        console.error('Polling error:', error);
        onExportError(error instanceof Error ? error.message : 'Export polling failed');
        setExportProgress(0);
        setExportStatus('');
      }
    };

    await poll();
  }, [exportSettings.filename, exportSettings.format, onExportComplete, onExportError]);

  /**
   * Handles the video export process
   */
  const handleExport = useCallback(async () => {
    if (!video || captions.length === 0) {
      onExportError('No video or captions available for export');
      return;
    }

    try {
      onExportStart();
      setExportProgress(0);
      setExportStatus('Preparing export...');

      // Step 1: Prepare export configuration
      const exportConfig = {
        videoUrl: video.url,
        captions,
        style: captionStyle,
        quality: exportSettings.quality,
        format: exportSettings.format,
        codec: exportSettings.codec,
        filename: exportSettings.filename,
        videoWidth: video.width,
        videoHeight: video.height,
        videoDuration: video.duration,
        fps: 30
      };

      setExportProgress(10);
      setExportStatus('Initializing video processing...');

      // Step 2: Send export request to API
      const response = await fetch('/api/export-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(exportConfig)
      });

      if (!response.ok) {
        throw new Error(`Export API error: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Export failed');
      }

      setExportProgress(50);
      setExportStatus('Rendering video with captions...');

      // Step 3: Poll for export progress (if job ID provided)
      if (result.jobId) {
        await pollExportProgress(result.jobId);
      } else if (result.outputUrl) {
        // Direct download if URL provided
        setExportProgress(100);
        setExportStatus('Export completed!');
        onExportComplete(result.outputUrl);
        
        // Trigger download
        const link = document.createElement('a');
        link.href = result.outputUrl;
        link.download = `${exportSettings.filename}.${exportSettings.format}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

    } catch (error) {
      console.error('Export error:', error);
      onExportError(error instanceof Error ? error.message : 'Export failed');
      setExportProgress(0);
      setExportStatus('');
    }
  }, [
    video, 
    captions, 
    captionStyle, 
    exportSettings, 
    onExportStart, 
    onExportComplete, 
    onExportError,
    pollExportProgress
  ]);

  /**
   * Estimates export file size
   */
  const estimateFileSize = (): string => {
    if (!video) return '0 MB';
    
    const quality = qualitySettings[exportSettings.quality];
    const bitrateMbps = parseInt(quality.bitrate.replace('k', '')) / 1000;
    const durationMinutes = video.duration / 60;
    const estimatedSizeMB = bitrateMbps * durationMinutes * 7.5; // Rough estimation
    
    return `~${Math.round(estimatedSizeMB)} MB`;
  };

  /**
   * Estimates export time
   */
  const estimateExportTime = (): string => {
    if (!video) return '0 min';
    
    const baseTime = video.duration * 0.5; // 0.5x real-time for high quality
    const qualityMultiplier = {
      high: 1.2,
      medium: 1.0,
      low: 0.8
    };
    
    const estimatedSeconds = baseTime * qualityMultiplier[exportSettings.quality];
    const estimatedMinutes = Math.ceil(estimatedSeconds / 60);
    
    return `~${estimatedMinutes} min`;
  };

  const canExport = video && captions.length > 0 && !isExporting;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {/* Export Settings */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Film className="w-5 h-5 mr-2" />
            Export Settings
          </h3>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center text-sm text-gray-600 hover:text-gray-800"
          >
            <Settings className="w-4 h-4 mr-1" />
            {showSettings ? 'Hide' : 'Show'} Settings
          </button>
        </div>

        {showSettings && (
          <div className="space-y-4 mb-6">
            {/* Quality Setting */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Export Quality
              </label>
              <div className="grid grid-cols-3 gap-3">
                {Object.entries(qualitySettings).map(([key, setting]) => (
                  <button
                    key={key}
                    onClick={() => setExportSettings(prev => ({ ...prev, quality: key as 'high' | 'medium' | 'low' }))}
                    className={`
                      p-3 text-sm rounded-lg border-2 transition-colors
                      ${exportSettings.quality === key
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                      }
                    `}
                  >
                    <div className="font-medium capitalize">{key}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {setting.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Filename Setting */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Export Filename
              </label>
              <input
                type="text"
                value={exportSettings.filename}
                onChange={(e) => setExportSettings(prev => ({ ...prev, filename: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter filename (without extension)"
              />
            </div>
          </div>
        )}

        {/* Export Info */}
        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Estimated file size:</span>
            <span className="font-medium">{estimateFileSize()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Estimated export time:</span>
            <span className="font-medium">{estimateExportTime()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Caption style:</span>
            <span className="font-medium capitalize">{captionStyle}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Captions count:</span>
            <span className="font-medium">{captions.length}</span>
          </div>
        </div>
      </div>

      {/* Export Button */}
      <button
        onClick={handleExport}
        disabled={!canExport}
        className={`
          w-full flex items-center justify-center space-x-3 py-4 px-6 rounded-lg 
          font-semibold text-white transition-all duration-200
          ${canExport
            ? 'bg-green-600 hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2'
            : 'bg-gray-400 cursor-not-allowed'
          }
        `}
      >
        {isExporting ? (
          <>
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>Exporting Video...</span>
          </>
        ) : (
          <>
            <Download className="w-6 h-6" />
            <span>Export Video with Captions</span>
          </>
        )}
      </button>

      {/* Export Progress */}
      {isExporting && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-blue-900 font-medium">Exporting...</span>
            <span className="text-blue-700 text-sm">{exportProgress}%</span>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2 mb-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${exportProgress}%` }}
            />
          </div>
          {exportStatus && (
            <p className="text-sm text-blue-800">{exportStatus}</p>
          )}
        </div>
      )}

      {/* Export Instructions */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-medium text-yellow-900 mb-2 flex items-center">
          <FileVideo className="w-4 h-4 mr-1" />
          Export Notes:
        </h4>
        <ul className="text-sm text-yellow-800 space-y-1">
          <li>• Video will be exported with embedded captions in {captionStyle} style</li>
          <li>• Original video quality and audio will be preserved</li>
          <li>• Export time depends on video length and quality settings</li>
          <li>• You can continue using the app while export runs in background</li>
        </ul>
      </div>
    </div>
  );
};

export default ExportButton;
