import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Worker, Job } from 'bullmq';
import { ReportGoogleDocsService } from '../report/services/report-google-docs.service';
import { PrismaService } from '../prisma/prisma.service';
import { ReportJobData, ReportJobResult } from './report-queue.service';

@Injectable()
export class ReportWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ReportWorkerService.name);
  private worker: Worker<ReportJobData, ReportJobResult>;

  constructor(
    private readonly configService: ConfigService,
    private readonly reportService: ReportGoogleDocsService,
    private readonly prisma: PrismaService
  ) {}

  onModuleInit() {
    this.logger.log('🔧 Initializing Report Worker...');
    
    // Create worker instance
    this.worker = new Worker<ReportJobData, ReportJobResult>(
      'report-generation',
      async (job: Job<ReportJobData, ReportJobResult>) => {
        return this.processReportJob(job);
      },
      {
        connection: {
          host: this.configService.get('redis.host'),
          port: this.configService.get('redis.port'),
          password: this.configService.get('redis.password'),
        },
        concurrency: 2, // Process max 2 reports concurrently
        limiter: {
          max: 10, // Max 10 jobs
          duration: 60000, // per 60 seconds
        },
      }
    );

    // Worker event listeners
    this.worker.on('ready', () => {
      this.logger.log('✅ Report Worker is ready');
    });

    this.worker.on('active', (job) => {
      this.logger.log(`🔄 Job ${job.id} started processing report ${job.data.reportId}`);
    });

    this.worker.on('completed', (job, result) => {
      this.logger.log(`✅ Job ${job.id} completed for report ${job.data.reportId}`);
      this.logger.log(`Google Docs URL: ${result.googleDocsUrl}`);
    });

    this.worker.on('failed', (job, err) => {
      this.logger.error(`❌ Job ${job?.id} failed for report ${job?.data.reportId}`);
      this.logger.error(err);
    });

    this.worker.on('error', (err) => {
      this.logger.error('❌ Worker error:', err);
    });
  }

  async onModuleDestroy() {
    this.logger.log('Shutting down Report Worker...');
    if (this.worker) {
      await this.worker.close();
    }
  }

  /**
   * Process report generation job
   */
  private async processReportJob(
    job: Job<ReportJobData, ReportJobResult>
  ): Promise<ReportJobResult> {
    const { reportId, googleEmail } = job.data;

    this.logger.log(`Processing report generation for report ${reportId}`);

    try {
      // Update job progress
      await job.updateProgress(5);

      // Update database status to PROCESSING
      await this.prisma.ghgReport.update({
        where: { id: BigInt(reportId) },
        data: { 
          reportStatus: 'PROCESSING',
          reportJobId: job.id,
        },
      });

      await job.updateProgress(10);

      // Generate report with SSE progress enabled
      const result = await this.reportService.generateGoogleDocsReport(
        reportId,
        googleEmail,
        true // Enable SSE progress
      );

      await job.updateProgress(95);

      // Update database with result
      await this.prisma.ghgReport.update({
        where: { id: BigInt(reportId) },
        data: {
          reportStatus: 'COMPLETED',
          googleDocsUrl: result.googleDocsUrl,
          reportCompletedAt: new Date(),
        },
      });

      await job.updateProgress(100);

      this.logger.log(`✅ Report ${reportId} generated successfully`);

      return {
        success: true,
        fileId: result.fileId,
        googleDocsUrl: result.googleDocsUrl,
        editUrl: result.editUrl,
      };

    } catch (error) {
      this.logger.error(`Failed to generate report ${reportId}:`, error);

      // Update database status to FAILED
      await this.prisma.ghgReport.update({
        where: { id: BigInt(reportId) },
        data: {
          reportStatus: 'FAILED',
          reportError: error.message || 'Unknown error',
          reportCompletedAt: new Date(),
        },
      }).catch((err) => {
        this.logger.error('Failed to update report status:', err);
      });

      return {
        success: false,
        error: error.message || 'Report generation failed',
      };
    }
  }
}
