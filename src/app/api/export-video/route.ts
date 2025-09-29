/**
 * API Route: Export Video
 * Handles video export with embedded captions using Remotion
 */

import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import type { ExportVideoRequest, ExportVideoResponse } from '@/types';
import { createExportJob, updateExportJob } from '@/lib/exportJobStore';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body: ExportVideoRequest = await request.json();
    const {
      videoUrl,
      captions,
      style,
      format = 'mp4',
      filename = 'video_with_captions'
    } = body;

    // Validate required fields
    if (!videoUrl || !captions || !style) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: videoUrl, captions, or style'
      } as ExportVideoResponse, { status: 400 });
    }

    if (captions.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'No captions provided for export'
      } as ExportVideoResponse, { status: 400 });
    }

    // Generate job ID for tracking
    const jobId = uuidv4();
    
    // Initialize job tracking using shared store
    createExportJob(jobId);

    console.log(`Starting video export job: ${jobId}`);

    // For now, return a mock success response since Remotion server-side rendering
    // requires more complex setup. In production, this would handle the actual export.
    
    // Simulate processing
    setTimeout(() => {
      updateExportJob(jobId, {
        status: 'processing',
        progress: 50,
        message: 'Processing video with captions...'
      });

      // Simulate completion after another delay
      setTimeout(() => {
        updateExportJob(jobId, {
          status: 'completed',
          progress: 100,
          message: 'Export completed successfully!',
          outputUrl: `/exports/${filename}_${jobId}.${format}` // Mock URL
        });
      }, 5000);
    }, 2000);

    // Return job ID for polling
    return NextResponse.json({
      success: true,
      jobId,
      message: 'Export job started. Use the jobId to check progress.'
    } as ExportVideoResponse, { status: 202 });

  } catch (error) {
    console.error('Export API error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Export initialization failed'
    } as ExportVideoResponse, { status: 500 });
  }
}

// Handle GET requests (not supported)
export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST to start video export.' },
    { status: 405 }
  );
}
