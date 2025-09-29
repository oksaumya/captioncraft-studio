/**
 * Main Application Page
 * Video captioning application with upload, generation, preview, and export
 */

'use client';

import React, { useState, useCallback } from 'react';
import { 
  VideoIcon, 
  Wand2, 
  Palette, 
  Play, 
  Download,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Zap,
  Globe,
  Star
} from 'lucide-react';

// Components
import Header from '@/components/Header';
import VideoUploader from '@/components/VideoUploader';
import CaptionGenerator from '@/components/CaptionGenerator';
import StyleSelector from '@/components/StyleSelector';
import VideoPreview from '@/components/VideoPreview';
import ExportButton from '@/components/ExportButton';

// Types
import type { 
  VideoFile, 
  Caption, 
  CaptionStyle, 
  AppState
} from '@/types';

export default function Home() {
  // Application state
  const [appState, setAppState] = useState<AppState>({
    video: null,
    captions: [],
    selectedStyle: 'youtube',
    isProcessing: false,
    isExporting: false,
    error: null,
    processingJobs: []
  });

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState<number>(0);

  /**
   * Step configuration for the workflow
   */
  const steps = [
    {
      id: 1,
      title: 'Upload Video',
      description: 'Choose your MP4 video file',
      icon: VideoIcon,
      completed: !!appState.video
    },
    {
      id: 2,
      title: 'Generate Captions',
      description: 'Auto-generate captions with AI',
      icon: Wand2,
      completed: appState.captions.length > 0
    },
    {
      id: 3,
      title: 'Select Style',
      description: 'Choose caption appearance',
      icon: Palette,
      completed: appState.captions.length > 0 && currentStep > 3
    },
    {
      id: 4,
      title: 'Preview & Export',
      description: 'Review and download final video',
      icon: Play,
      completed: false
    }
  ];

  /**
   * Handles video upload
   */
  const handleVideoUpload = useCallback((video: VideoFile) => {
    setAppState(prev => ({
      ...prev,
      video,
      error: null,
      captions: [] // Reset captions when new video is uploaded
    }));
    setCurrentStep(2); // Move to caption generation step
  }, []);

  /**
   * Handles caption generation completion
   */
  const handleCaptionsGenerated = useCallback((captions: Caption[]) => {
    setAppState(prev => ({
      ...prev,
      captions,
      error: null,
      isProcessing: false
    }));
    setCurrentStep(3); // Move to style selection step
  }, []);

  /**
   * Handles caption style change
   */
  const handleStyleChange = useCallback((style: CaptionStyle) => {
    setAppState(prev => ({
      ...prev,
      selectedStyle: style
    }));
    setCurrentStep(4); // Move to preview step
  }, []);

  /**
   * Handles export process start
   */
  const handleExportStart = useCallback(() => {
    setAppState(prev => ({
      ...prev,
      isExporting: true,
      error: null
    }));
  }, []);

  /**
   * Handles export completion
   */
  const handleExportComplete = useCallback((outputPath: string) => {
    setAppState(prev => ({
      ...prev,
      isExporting: false
    }));
    console.log('Export completed:', outputPath);
  }, []);

  /**
   * Handles export error
   */
  const handleExportError = useCallback((error: string) => {
    setAppState(prev => ({
      ...prev,
      isExporting: false,
      error
    }));
  }, []);

  /**
   * Handles time change in video preview
   */
  const handleTimeChange = useCallback((time: number) => {
    setCurrentTime(time);
  }, []);

  /**
   * Resets the application to start over
   */
  const handleReset = useCallback(() => {
    setAppState({
      video: null,
      captions: [],
      selectedStyle: 'youtube',
      isProcessing: false,
      isExporting: false,
      error: null,
      processingJobs: []
    });
    setCurrentStep(1);
    setCurrentTime(0);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <Header 
        onReset={handleReset}
        showReset={!!appState.video}
      />

      {/* Hero Section */}
      {currentStep === 1 && (
        <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-purple-50">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="text-center space-y-8">
              {/* Hero Text */}
              <div className="space-y-4 animate-fade-in">
                <div className="inline-flex items-center space-x-2 bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full text-sm font-medium">
                  <Sparkles className="h-4 w-4" />
                  <span>AI-Powered Caption Generation</span>
                </div>
                <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
                  <span className="bg-gradient-to-r from-gray-900 via-indigo-900 to-purple-900 bg-clip-text text-transparent">
                    Professional
                  </span>
                  <br />
                  <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    Video Captions
                  </span>
                </h1>
                <p className="max-w-3xl mx-auto text-xl text-gray-600 leading-relaxed">
                  Transform your videos with studio-quality captions powered by AI. 
                  Support for Hinglish, multiple professional styles, and instant export.
                </p>
              </div>

              {/* Features Highlight */}
              <div className="flex flex-wrap justify-center gap-4 animate-slide-up">
                <div className="flex items-center space-x-2 bg-white/70 backdrop-blur-sm px-4 py-2 rounded-full border border-gray-200 shadow-sm">
                  <Zap className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm font-medium text-gray-700">Lightning Fast</span>
                </div>
                <div className="flex items-center space-x-2 bg-white/70 backdrop-blur-sm px-4 py-2 rounded-full border border-gray-200 shadow-sm">
                  <Globe className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium text-gray-700">Hinglish Support</span>
                </div>
                <div className="flex items-center space-x-2 bg-white/70 backdrop-blur-sm px-4 py-2 rounded-full border border-gray-200 shadow-sm">
                  <Star className="h-4 w-4 text-purple-500" />
                  <span className="text-sm font-medium text-gray-700">Studio Quality</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Progress Steps */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-12">
          <div className="flex items-center justify-between bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            {steps.map((step, index) => {
              const isActive = step.id === currentStep;
              const isCompleted = step.completed;
              const Icon = step.icon;

              return (
                <React.Fragment key={step.id}>
                  <div className="flex flex-col items-center space-y-3 flex-1">
                    <div
                      className={`
                        relative w-14 h-14 rounded-2xl flex items-center justify-center border-2 transition-all duration-300
                        ${isCompleted
                          ? 'bg-gradient-to-r from-green-500 to-emerald-500 border-green-500 text-white shadow-lg'
                          : isActive
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-500 border-indigo-500 text-white shadow-lg'
                          : 'bg-gray-50 border-gray-200 text-gray-400'
                        }
                      `}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-7 h-7" />
                      ) : (
                        <Icon className="w-7 h-7" />
                      )}
                      {isActive && (
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 opacity-20 animate-pulse"></div>
                      )}
                    </div>
                    <div className="text-center">
                      <div
                        className={`text-sm font-semibold ${
                          isActive ? 'text-indigo-700' : isCompleted ? 'text-green-700' : 'text-gray-500'
                        }`}
                      >
                        {step.title}
                      </div>
                      <div className="text-xs text-gray-500 max-w-20 sm:max-w-none">
                        {step.description}
                      </div>
                    </div>
                  </div>
                  
                  {index < steps.length - 1 && (
                    <div className="flex-shrink-0 mx-4">
                      <ArrowRight
                        className={`w-5 h-5 ${
                          step.completed ? 'text-green-500' : 'text-gray-300'
                        }`}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Error Display */}
        {appState.error && (
          <div className="mb-8 bg-red-50 border border-red-200 rounded-xl p-6 animate-fade-in">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-red-500 mr-3" />
              <span className="text-red-700 font-semibold">Error</span>
            </div>
            <p className="mt-2 text-sm text-red-600">{appState.error}</p>
          </div>
        )}

        {/* Main Content */}
        <div className="space-y-12">
          {/* Step 1: Video Upload */}
          {currentStep === 1 && (
            <section className="animate-fade-in">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Upload Your Video
                </h2>
                <p className="text-gray-600 max-w-2xl mx-auto">
                  Start by uploading your video file. We support MP4, AVI, MOV, and WebM formats up to 100MB.
                </p>
              </div>
              <VideoUploader
                onVideoUpload={handleVideoUpload}
                isLoading={appState.isProcessing}
                error={appState.error || undefined}
              />
            </section>
          )}

          {/* Step 2: Caption Generation */}
          {currentStep === 2 && appState.video && (
            <section className="animate-fade-in">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Generate AI Captions
                </h2>
                <p className="text-gray-600 max-w-2xl mx-auto">
                  Our AI will transcribe your video with precision timing and support for multiple languages including Hinglish.
                </p>
              </div>
              <CaptionGenerator
                video={appState.video}
                onCaptionsGenerated={handleCaptionsGenerated}
                isLoading={appState.isProcessing}
                error={appState.error || undefined}
              />
            </section>
          )}

          {/* Step 3: Style Selection */}
          {currentStep === 3 && appState.captions.length > 0 && (
            <section className="animate-fade-in">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Choose Caption Style
                </h2>
                <p className="text-gray-600 max-w-2xl mx-auto">
                  Select from our professional caption styles to match your content and audience.
                </p>
              </div>
              <StyleSelector
                selectedStyle={appState.selectedStyle}
                onStyleChange={handleStyleChange}
              />
            </section>
          )}

          {/* Step 4: Preview and Export */}
          {currentStep === 4 && appState.video && appState.captions.length > 0 && (
            <section className="space-y-12 animate-fade-in">
              {/* Video Preview */}
              <div>
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">
                    Preview Your Video
                  </h2>
                  <p className="text-gray-600 max-w-2xl mx-auto">
                    Review your video with captions and make sure everything looks perfect before exporting.
                  </p>
                </div>
                <VideoPreview
                  video={appState.video}
                  captions={appState.captions}
                  captionStyle={appState.selectedStyle}
                  currentTime={currentTime}
                  onTimeChange={handleTimeChange}
                />
              </div>

              {/* Export Section */}
              <div className="border-t border-gray-200 pt-12">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">
                    Export Final Video
                  </h2>
                  <p className="text-gray-600 max-w-2xl mx-auto">
                    Download your professional video with embedded captions ready for sharing.
                  </p>
                </div>
                <ExportButton
                  video={appState.video}
                  captions={appState.captions}
                  captionStyle={appState.selectedStyle}
                  onExportStart={handleExportStart}
                  onExportComplete={handleExportComplete}
                  onExportError={handleExportError}
                  isExporting={appState.isExporting}
                />
              </div>
            </section>
          )}
        </div>

        {/* Features Section - Show only on step 1 */}
        {currentStep === 1 && (
          <section id="features" className="mt-24 animate-slide-up">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Why Choose CaptionCraft Studio?
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Professional-grade features designed for content creators who demand excellence.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
                <div className="bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl p-4 w-16 h-16 mx-auto mb-6">
                  <Wand2 className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3 text-center">AI-Powered Precision</h3>
                <p className="text-gray-600 text-center leading-relaxed">
                  Advanced OpenAI Whisper technology delivers industry-leading transcription accuracy with perfect timing synchronization.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-4 w-16 h-16 mx-auto mb-6">
                  <Palette className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3 text-center">Professional Styles</h3>
                <p className="text-gray-600 text-center leading-relaxed">
                  Choose from YouTube, News ticker, and Karaoke styles. Each optimized for different content types and audiences.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
                <div className="bg-gradient-to-r from-orange-500 to-pink-500 rounded-2xl p-4 w-16 h-16 mx-auto mb-6">
                  <Globe className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3 text-center">Hinglish Excellence</h3>
                <p className="text-gray-600 text-center leading-relaxed">
                  Native support for Hindi-English mixed content with proper typography using professional Noto Sans fonts.
                </p>
              </div>
            </div>

            {/* How it Works */}
            <div id="how-it-works" className="bg-gradient-to-br from-gray-50 to-indigo-50 rounded-3xl p-8 md:p-12">
              <div className="text-center mb-12">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  How It Works
                </h3>
                <p className="text-gray-600 max-w-2xl mx-auto">
                  Transform your videos in just four simple steps with our streamlined workflow.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {[
                  { icon: VideoIcon, title: "Upload", desc: "Drag & drop your video file" },
                  { icon: Wand2, title: "Generate", desc: "AI creates accurate captions" },
                  { icon: Palette, title: "Style", desc: "Choose your preferred look" },
                  { icon: Download, title: "Export", desc: "Download professional video" }
                ].map((step, index) => (
                  <div key={index} className="text-center">
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-4">
                      <step.icon className="w-12 h-12 text-indigo-600 mx-auto" />
                    </div>
                    <h4 className="font-semibold text-gray-900 mb-2">{step.title}</h4>
                    <p className="text-sm text-gray-600">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
