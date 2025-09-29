/**
 * Test endpoint to verify OpenAI API connectivity
 */

import { NextRequest, NextResponse } from 'next/server';
import { validateWhisperConfig } from '@/lib/whisperApi';
import OpenAI from 'openai';

export async function GET(): Promise<NextResponse> {
  try {
    console.log('🧪 Testing OpenAI API connection...');
    
    // Test 1: Check API key validation
    const configValidation = validateWhisperConfig();
    if (!configValidation.isValid) {
      return NextResponse.json({
        success: false,
        error: 'API Key Validation Failed',
        details: configValidation.error
      }, { status: 400 });
    }

    // Test 2: Try to initialize OpenAI client
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    // Test 3: Try a simple API call (list models)
    try {
      const models = await openai.models.list();
      const whisperModels = models.data.filter(model => 
        model.id.includes('whisper')
      );

      return NextResponse.json({
        success: true,
        message: 'OpenAI API connection successful',
        details: {
          totalModels: models.data.length,
          whisperModels: whisperModels.map(m => m.id),
          apiKeyValid: true
        }
      });
    } catch (apiError) {
      console.error('❌ OpenAI API call failed:', apiError);
      
      return NextResponse.json({
        success: false,
        error: 'OpenAI API Call Failed',
        details: apiError instanceof Error ? apiError.message : 'Unknown API error'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('❌ Test endpoint error:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Test Failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
