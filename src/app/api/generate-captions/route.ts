/**
 * API Route: Generate Captions
 * Handles audio upload and Whisper API integration for caption generation
 */

import { NextRequest, NextResponse } from 'next/server';
import { 
  generateCaptionsFromAudio, 
  optimizeCaptionTiming, 
  filterLowQualityCaptions,
  processHinglishText,
  validateWhisperConfig 
} from '@/lib/whisperApi';
import type { GenerateCaptionsResponse } from '@/types';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    console.log('🎤 Caption generation API called');
    
    // Validate OpenAI configuration
    const configValidation = validateWhisperConfig();
    console.log('🔑 API key validation:', configValidation);
    
    if (!configValidation.isValid) {
      console.error('❌ OpenAI API key validation failed:', configValidation.error);
      return NextResponse.json({
        success: false,
        error: configValidation.error
      } as GenerateCaptionsResponse, { status: 400 });
    }

    // Parse multipart form data
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;
    const language = formData.get('language') as string || undefined;

    console.log('📁 Form data received:', {
      hasAudioFile: !!audioFile,
      audioFileName: audioFile?.name,
      audioFileSize: audioFile?.size,
      audioFileType: audioFile?.type,
      language: language
    });

    if (!audioFile) {
      console.error('❌ No audio file provided');
      return NextResponse.json({
        success: false,
        error: 'No audio file provided'
      } as GenerateCaptionsResponse, { status: 400 });
    }

    // Validate audio file
    if (!audioFile.type.startsWith('audio/')) {
      return NextResponse.json({
        success: false,
        error: 'Invalid file type. Please provide an audio file.'
      } as GenerateCaptionsResponse, { status: 400 });
    }

    // Check file size (max 25MB for Whisper API)
    const maxSize = 25 * 1024 * 1024; // 25MB
    if (audioFile.size > maxSize) {
      return NextResponse.json({
        success: false,
        error: 'Audio file too large. Maximum size is 25MB.'
      } as GenerateCaptionsResponse, { status: 400 });
    }

    console.log(`Processing audio file: ${audioFile.name}, size: ${audioFile.size} bytes`);

    // Convert File to Blob
    const audioBlob = new Blob([await audioFile.arrayBuffer()], {
      type: audioFile.type
    });

    // Generate captions using Whisper API
    console.log('Calling Whisper API for transcription...');
    let captions = await generateCaptionsFromAudio(audioBlob, {
      language: language === 'auto' ? undefined : language,
      response_format: 'verbose_json',
      temperature: 0,
      timestamp_granularities: ['word', 'segment']
    });

    console.log(`Generated ${captions.length} raw captions`);

    // Process Hinglish text if needed
    captions = captions.map(caption => ({
      ...caption,
      text: processHinglishText(caption.text)
    }));

    // Optimize caption timing
    captions = optimizeCaptionTiming(captions);

    // Filter low-quality captions
    captions = filterLowQualityCaptions(captions, 0.3, 0.8);

    console.log(`Processed to ${captions.length} final captions`);

    // Return successful response
    return NextResponse.json({
      success: true,
      captions,
    } as GenerateCaptionsResponse, { status: 200 });

  } catch (error) {
    console.error('Caption generation error:', error);
    
    // Handle specific error types
    let errorMessage = 'Failed to generate captions';
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        errorMessage = 'OpenAI API key is invalid or missing';
      } else if (error.message.includes('quota')) {
        errorMessage = 'OpenAI API quota exceeded. Please try again later.';
      } else if (error.message.includes('network')) {
        errorMessage = 'Network error. Please check your connection and try again.';
      } else {
        errorMessage = error.message;
      }
    }

    return NextResponse.json({
      success: false,
      error: errorMessage
    } as GenerateCaptionsResponse, { status: 500 });
  }
}

// Handle unsupported methods
export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST to generate captions.' },
    { status: 405 }
  );
}
