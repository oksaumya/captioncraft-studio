/**
 * Shared Export Job Store
 * Manages video export job status across API routes
 * In production, this would be replaced with Redis or a database
 */

export interface ExportJob {
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  message: string;
  outputUrl?: string;
  error?: string;
  startTime: Date;
}

// Shared in-memory store for export jobs
const exportJobs = new Map<string, ExportJob>();

/**
 * Creates a new export job
 */
export const createExportJob = (jobId: string, initialData: Partial<ExportJob> = {}): void => {
  const job: ExportJob = {
    status: 'pending',
    progress: 0,
    message: 'Export job created',
    startTime: new Date(),
    ...initialData,
  };
  
  exportJobs.set(jobId, job);
  console.log(`Created export job: ${jobId}`);
};

/**
 * Updates an existing export job
 */
export const updateExportJob = (jobId: string, update: Partial<ExportJob>): boolean => {
  const job = exportJobs.get(jobId);
  if (!job) {
    console.warn(`Job not found for update: ${jobId}`);
    return false;
  }
  
  const updatedJob = { ...job, ...update };
  exportJobs.set(jobId, updatedJob);
  console.log(`Updated export job ${jobId}:`, update);
  return true;
};

/**
 * Gets an export job by ID
 */
export const getExportJob = (jobId: string): ExportJob | null => {
  const job = exportJobs.get(jobId);
  if (!job) {
    console.warn(`Job not found: ${jobId}`);
    return null;
  }
  return job;
};

/**
 * Deletes an export job (cleanup)
 */
export const deleteExportJob = (jobId: string): boolean => {
  const deleted = exportJobs.delete(jobId);
  if (deleted) {
    console.log(`Deleted export job: ${jobId}`);
  }
  return deleted;
};

/**
 * Gets all export jobs (for debugging)
 */
export const getAllExportJobs = (): Map<string, ExportJob> => {
  return new Map(exportJobs);
};

/**
 * Cleans up old completed jobs (older than 1 hour)
 */
export const cleanupOldJobs = (): void => {
  const oneHourAgo = Date.now() - (60 * 60 * 1000);
  
  for (const [jobId, job] of exportJobs.entries()) {
    if (job.status === 'completed' || job.status === 'error') {
      if (job.startTime.getTime() < oneHourAgo) {
        exportJobs.delete(jobId);
        console.log(`Cleaned up old job: ${jobId}`);
      }
    }
  }
};
