/**
 * API Route: Export Status
 * Returns the status of a video export job
 */

import { NextRequest, NextResponse } from 'next/server';
import { getExportJob } from '@/lib/exportJobStore';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
): Promise<NextResponse> {
  try {
    const { jobId } = await params;

    if (!jobId) {
      return NextResponse.json(
        { error: 'Job ID is required' },
        { status: 400 }
      );
    }

    // Get job status from shared store
    const job = getExportJob(jobId);

    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    // Calculate elapsed time
    const elapsedTime = Date.now() - job.startTime.getTime();
    const elapsedSeconds = Math.floor(elapsedTime / 1000);

    return NextResponse.json({
      jobId,
      status: job.status,
      progress: job.progress,
      message: job.message,
      outputUrl: job.outputUrl,
      error: job.error,
      elapsedTime: elapsedSeconds,
      startTime: job.startTime.toISOString(),
    });

  } catch (error) {
    console.error('Export status API error:', error);
    return NextResponse.json(
      { error: 'Failed to get export status' },
      { status: 500 }
    );
  }
}
