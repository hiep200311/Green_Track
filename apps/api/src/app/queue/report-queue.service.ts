import { Injectable, Inject, Logger } from '@nestjs/common';
import { Queue, Job } from 'bullmq';

export interface ReportJobData {
  reportId: number;
  googleEmail?: string;
  userId?: number;
  priority?: number;
}

export interface ReportJobResult {
  success: boolean;
  fileId?: string;
  googleDocsUrl?: string;
  editUrl?: string;
  error?: string;
}

@Injectable()
export class ReportQueueService {
  private readonly logger = new Logger(ReportQueueService.name);

  constructor(
    @Inject('REPORT_QUEUE')
    private readonly reportQueue: Queue<ReportJobData, ReportJobResult>
  ) {}

  /**
   * Add report generation job to queue
   */
  async addReportJob(data: ReportJobData): Promise<Job<ReportJobData, ReportJobResult>> {
    this.logger.log(`Adding report generation job for report ${data.reportId}`);
    
    const job = await this.reportQueue.add(
      'generate-report',
      data,
      {
        jobId: `report-${data.reportId}-${Date.now()}`,
        priority: data.priority || 1,
        removeOnComplete: true,
        removeOnFail: false,
      }
    );

    this.logger.log(`Job ${job.id} added to queue for report ${data.reportId}`);
    return job;
  }

  /**
   * Get job by ID
   */
  async getJob(jobId: string): Promise<Job<ReportJobData, ReportJobResult> | undefined> {
    return this.reportQueue.getJob(jobId);
  }

  /**
   * Get job status and result
   */
  async getJobStatus(jobId: string): Promise<{
    state: string;
    progress?: number;
    result?: ReportJobResult;
    failedReason?: string;
  }> {
    const job = await this.getJob(jobId);
    
    if (!job) {
      return { state: 'not_found' };
    }

    const state = await job.getState();
    const progress = job.progress as number;
    
    return {
      state,
      progress,
      result: job.returnvalue,
      failedReason: job.failedReason,
    };
  }

  /**
   * Get queue stats
   */
  async getQueueStats() {
    const [waiting, active, completed, failed] = await Promise.all([
      this.reportQueue.getWaitingCount(),
      this.reportQueue.getActiveCount(),
      this.reportQueue.getCompletedCount(),
      this.reportQueue.getFailedCount(),
    ]);

    return {
      waiting,
      active,
      completed,
      failed,
      total: waiting + active + completed + failed,
    };
  }

  /**
   * Retry failed job
   */
  async retryJob(jobId: string): Promise<void> {
    const job = await this.getJob(jobId);
    if (job) {
      await job.retry();
      this.logger.log(`Job ${jobId} retried`);
    }
  }

  /**
   * Remove job from queue
   */
  async removeJob(jobId: string): Promise<void> {
    const job = await this.getJob(jobId);
    if (job) {
      await job.remove();
      this.logger.log(`Job ${jobId} removed`);
    }
  }

  /**
   * Clean old jobs
   */
  async cleanQueue(age: number = 24 * 3600 * 1000) {
    await this.reportQueue.clean(age, 100, 'completed');
    await this.reportQueue.clean(7 * 24 * 3600 * 1000, 100, 'failed');
    this.logger.log('Queue cleaned');
  }
}
