/**
 * VideoUploader Component - CaptionCraft Studio
 * Professional drag-and-drop interface for video file uploads
 */

'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, AlertCircle, CheckCircle2, FileVideo, Sparkles } from 'lucide-react';
import { validateVideoFile, extractVideoMetadata } from '@/lib/videoUtils';
import type { VideoUploaderProps } from '@/types';

const VideoUploader: React.FC<VideoUploaderProps> = ({
  onVideoUpload,
  isLoading = false,
  error
}) => {
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [dragActive, setDragActive] = useState<boolean>(false);

  /**
   * Handles file selection and validation
   */
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setUploadProgress(0);

    try {
      // Validate the video file
      const validation = validateVideoFile(file);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      // Extract video metadata
      setUploadProgress(50);
      const videoFile = await extractVideoMetadata(file);
      
      setUploadProgress(100);
      onVideoUpload(videoFile);
      
      // Reset progress after a brief delay
      setTimeout(() => setUploadProgress(0), 1000);
    } catch (err) {
      console.error('Video upload error:', err);
      setUploadProgress(0);
      // Error will be displayed via the error prop
    }
  }, [onVideoUpload]);

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragReject
  } = useDropzone({
    onDrop,
    accept: {
      'video/*': ['.mp4', '.avi', '.mov', '.webm']
    },
    multiple: false,
    disabled: isLoading,
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
  });

  const getDropzoneStyles = () => {
    let baseClasses = `
      relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 
      cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 
      focus:ring-offset-2 group
    `;

    if (isDragReject) {
      baseClasses += ' border-red-300 bg-red-50/50';
    } else if (isDragActive || dragActive) {
      baseClasses += ' border-indigo-400 bg-indigo-50/50 scale-[1.02]';
    } else if (error) {
      baseClasses += ' border-red-300 bg-red-50/50';
    } else {
      baseClasses += ' border-gray-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/30';
    }

    if (isLoading) {
      baseClasses += ' opacity-75 cursor-not-allowed';
    }

    return baseClasses;
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div
        {...getRootProps()}
        className={getDropzoneStyles()}
      >
        <input {...getInputProps()} />
        
        {/* Upload Icon and Animation */}
        <div className="mb-6">
          {error ? (
            <div className="relative">
              <AlertCircle className="mx-auto h-16 w-16 text-red-500" />
            </div>
          ) : uploadProgress === 100 ? (
            <div className="relative">
              <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" />
              <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-yellow-500 animate-pulse" />
            </div>
          ) : (
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-3xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>
              <div className="relative bg-gradient-to-r from-indigo-500 to-purple-500 rounded-3xl p-6 mx-auto w-fit">
                <FileVideo className="h-12 w-12 text-white" />
                <Upload className="absolute -top-2 -right-2 h-6 w-6 text-white bg-indigo-600 rounded-full p-1" />
              </div>
            </div>
          )}
        </div>

        {/* Upload Text */}
        <div className="space-y-3">
          {isLoading ? (
            <>
              <h3 className="text-2xl font-bold text-gray-900">
                Processing Your Video
              </h3>
              <p className="text-gray-600">
                Extracting metadata and preparing for AI caption generation...
              </p>
            </>
          ) : error ? (
            <>
              <h3 className="text-2xl font-bold text-red-700">
                Upload Failed
              </h3>
              <p className="text-red-600 max-w-md mx-auto">{error}</p>
            </>
          ) : uploadProgress === 100 ? (
            <>
              <h3 className="text-2xl font-bold text-emerald-700">
                Video Ready!
              </h3>
              <p className="text-emerald-600">
                Your video has been uploaded successfully and is ready for caption generation.
              </p>
            </>
          ) : isDragReject ? (
            <>
              <h3 className="text-2xl font-bold text-red-700">
                Invalid File Type
              </h3>
              <p className="text-red-600">
                Please upload MP4, AVI, MOV, or WebM files only
              </p>
            </>
          ) : isDragActive ? (
            <>
              <h3 className="text-2xl font-bold text-indigo-700">
                Drop Your Video Here
              </h3>
              <p className="text-indigo-600">
                Release to upload your video file for professional captioning
              </p>
            </>
          ) : (
            <>
              <h3 className="text-2xl font-bold text-gray-900">
                Upload Your Video
              </h3>
              <p className="text-gray-600 max-w-md mx-auto">
                Drag and drop your video file here, or{' '}
                <span className="text-indigo-600 font-semibold hover:text-indigo-700 transition-colors">
                  click to browse
                </span>
              </p>
            </>
          )}
        </div>

        {/* File Format Info */}
        {!error && !isLoading && uploadProgress === 0 && (
          <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm text-gray-500">
            <div className="flex items-center space-x-2 bg-gray-50 px-3 py-1 rounded-full">
              <span>📹</span>
              <span>MP4, AVI, MOV, WebM</span>
            </div>
            <div className="flex items-center space-x-2 bg-gray-50 px-3 py-1 rounded-full">
              <span>📊</span>
              <span>Max 100MB</span>
            </div>
            <div className="flex items-center space-x-2 bg-gray-50 px-3 py-1 rounded-full">
              <span>🎯</span>
              <span>Best Quality Audio</span>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {uploadProgress > 0 && uploadProgress < 100 && (
          <div className="mt-8">
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-500 to-purple-500 h-3 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="mt-3 text-sm font-medium text-gray-700">
              {uploadProgress}% uploaded
            </p>
          </div>
        )}
      </div>

      {/* Professional Tips */}
      <div className="mt-8 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-6">
        <h4 className="font-semibold text-indigo-900 mb-4 flex items-center">
          <Sparkles className="h-5 w-5 mr-2" />
          Pro Tips for Best Results
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-indigo-800">
          <div className="flex items-start space-x-2">
            <span className="text-indigo-500 mt-0.5">•</span>
            <span>Use videos with clear, crisp audio for maximum accuracy</span>
          </div>
          <div className="flex items-start space-x-2">
            <span className="text-indigo-500 mt-0.5">•</span>
            <span>MP4 format ensures the best compatibility and quality</span>
          </div>
          <div className="flex items-start space-x-2">
            <span className="text-indigo-500 mt-0.5">•</span>
            <span>Minimize background noise for better transcription</span>
          </div>
          <div className="flex items-start space-x-2">
            <span className="text-indigo-500 mt-0.5">•</span>
            <span>Steady speaking pace works best with AI processing</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoUploader;
