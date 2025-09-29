/**
 * Test API route for debugging export job store
 * Remove this in production
 */

import { NextResponse } from 'next/server';
import { getAllExportJobs, createExportJob, getExportJob } from '@/lib/exportJobStore';

export async function GET() {
  try {
    // Create a test job
    const testJobId = 'test-job-123';
    createExportJob(testJobId, {
      status: 'processing',
      progress: 50,
      message: 'Test job running...'
    });

    // Get all jobs
    const allJobs = getAllExportJobs();
    
    // Get specific job
    const testJob = getExportJob(testJobId);

    return NextResponse.json({
      success: true,
      totalJobs: allJobs.size,
      allJobIds: Array.from(allJobs.keys()),
      testJob,
      message: 'Export job store is working correctly'
    });

  } catch (error) {
    console.error('Test API error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
