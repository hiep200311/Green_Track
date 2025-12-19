import { Controller, Post, Param, Body, UseGuards, Req, Delete, Get, Sse, MessageEvent } from '@nestjs/common';
import { ReportGoogleDocsService } from '../services/report-google-docs.service';
import { GoogleDocsService } from '../services/google-docs.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { JwtAuthOrQueryGuard } from '../../auth/guards/jwt-auth-query.guard';
import { ReportProgressService } from '../services/report-progress.service';
import { ReportQueueService } from '../../queue/report-queue.service';
import { PrismaService } from '../../prisma/prisma.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportGoogleDocsController {
  constructor(
    private readonly reportGoogleDocsService: ReportGoogleDocsService,
    private readonly googleDocsService: GoogleDocsService,
    private readonly progressService: ReportProgressService,
    private readonly queueService: ReportQueueService,
    private readonly prisma: PrismaService
  ) {}

  /**
   * Generate Google Docs report (Queue-based with SSE progress)
   * POST /api/v1/reports/:id/generate-google-docs
   * Body: { userEmail?: string }
   * Returns immediately with job info, processing happens in background
   */
  @Post(':id/generate-google-docs')
  async generateGoogleDocsReport(
    @Param('id') id: string,
    @Body() body: { googleEmail?: string },
    @Req() req: any
  ) {
    try {
      const reportId = parseInt(id, 10);
      const googleEmail = body.googleEmail || req.user?.googleEmail;
      const userId = req.user?.id;

      // Check if report exists
      const report = await this.prisma.ghgReport.findUnique({
        where: { id: BigInt(reportId) },
      });

      if (!report) {
        return {
          success: false,
          message: 'Báo cáo không tồn tại',
          error: 'REPORT_NOT_FOUND',
        };
      }

      // Check if already has a completed URL
      if (report.googleDocsUrl && report.reportStatus === 'COMPLETED') {
        return {
          success: true,
          message: 'Báo cáo đã được tạo trước đó',
          data: {
            googleDocsUrl: report.googleDocsUrl,
            editUrl: report.googleDocsUrl,
            status: 'COMPLETED',
          },
        };
      }

      // Check if already processing
      if (report.reportStatus === 'PROCESSING') {
        return {
          success: true,
          message: 'Báo cáo đang được xử lý',
          data: {
            status: 'PROCESSING',
            jobId: report.reportJobId,
          },
        };
      }

      // Add job to queue
      const job = await this.queueService.addReportJob({
        reportId,
        googleEmail,
        userId,
        priority: 1,
      });

      // Update report status to PENDING
      await this.prisma.ghgReport.update({
        where: { id: BigInt(reportId) },
        data: {
          reportStatus: 'PENDING',
          reportJobId: job.id,
          reportError: null,
        },
      });

      return {
        success: true,
        message: 'Báo cáo đang được xử lý. Vui lòng đợi...',
        data: {
          status: 'PENDING',
          jobId: job.id,
          reportId,
        },
      };
    } catch (error: any) {
      // Handle quota exceeded error
      if (error.message?.includes('quota has been exceeded') || error.message?.includes('storage quota')) {
        return {
          success: false,
          message: 'Google Drive đã hết dung lượng. Vui lòng liên hệ quản trị viên.',
          error: 'QUOTA_EXCEEDED',
        };
      }

      // Handle other errors
      return {
        success: false,
        message: error.message || 'Có lỗi khi khởi tạo báo cáo',
        error: 'QUEUE_FAILED',
      };
    }
  }

  /**
   * Generate Google Docs report with SSE progress updates
   * GET /api/v1/reports/:id/generate-google-docs-stream
   * Query: ?token=xxx&userEmail=xxx
   * Returns Server-Sent Events stream with real-time progress
   */
  @Sse(':id/generate-google-docs-stream')
  @UseGuards(JwtAuthOrQueryGuard)
  generateGoogleDocsReportStream(
    @Param('id') id: string,
    @Req() req: any
  ): Observable<MessageEvent> {
    const reportId = parseInt(id, 10);
    const userEmail = req.query?.userEmail || req.user?.googleEmail || req.user?.email || req.user?.google_email;


    // Create progress stream
    const progressStream = this.progressService.createStream(reportId);

    // Start generation in background (don't await)
    this.reportGoogleDocsService
      .generateGoogleDocsReport(reportId, userEmail, true)
      .catch((error) => {
        // Error already emitted via progressService in the service
        console.error('Background generation failed:', error);
      });

    // Return SSE stream
    return progressStream.pipe(
      map((progress) => ({
        data: progress,
      }))
    );
  }

  /**
   * Get report job status
   * GET /api/v1/reports/:id/job-status
   * Returns job status and result
   */
  @Get(':id/job-status')
  async getJobStatus(@Param('id') id: string) {
    try {
      const reportId = parseInt(id, 10);
      
      // Get report from database
      const report = await this.prisma.ghgReport.findUnique({
        where: { id: BigInt(reportId) },
        select: {
          reportStatus: true,
          reportJobId: true,
          reportError: true,
          googleDocsUrl: true,
          reportCompletedAt: true,
        },
      });

      if (!report) {
        return {
          success: false,
          message: 'Báo cáo không tồn tại',
          error: 'REPORT_NOT_FOUND',
        };
      }

      // Get job status from queue if job ID exists
      let jobStatus = null;
      if (report.reportJobId) {
        jobStatus = await this.queueService.getJobStatus(report.reportJobId);
      }

      return {
        success: true,
        data: {
          reportId,
          status: report.reportStatus,
          jobId: report.reportJobId,
          error: report.reportError,
          googleDocsUrl: report.googleDocsUrl,
          completedAt: report.reportCompletedAt,
          jobProgress: jobStatus?.progress,
          jobState: jobStatus?.state,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Có lỗi khi lấy trạng thái job',
        error: 'STATUS_FAILED',
      };
    }
  }

  /**
   * Cleanup old files in Drive folder
   * POST /api/v1/reports/drive/cleanup
   * Body: { keepCount?: number }
   */
  @Post('drive/cleanup')
  async cleanupDrive(@Body() body: { keepCount?: number }) {
    try {
      const outputFolderId = process.env.GOOGLE_DRIVE_OUTPUT_FOLDER_ID;
      if (!outputFolderId) {
        throw new Error('GOOGLE_DRIVE_OUTPUT_FOLDER_ID not configured');
      }

      const keepCount = body.keepCount || 10;
      const deletedCount = await this.googleDocsService.cleanupOldFiles(
        outputFolderId,
        keepCount
      );

      return {
        success: true,
        message: `Đã xóa ${deletedCount} file cũ`,
        data: { deletedCount, kept: keepCount },
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Có lỗi khi dọn dẹp Drive',
        error: 'CLEANUP_FAILED',
      };
    }
  }

  /**
   * Delete all files in Drive folder
   * DELETE /api/v1/reports/drive/all
   */
  @Delete('drive/all')
  async deleteAllFiles() {
    try {
      const outputFolderId = process.env.GOOGLE_DRIVE_OUTPUT_FOLDER_ID;
      if (!outputFolderId) {
        throw new Error('GOOGLE_DRIVE_OUTPUT_FOLDER_ID not configured');
      }

      const deletedCount = await this.googleDocsService.deleteAllFilesInFolder(
        outputFolderId
      );

      return {
        success: true,
        message: `Đã xóa tất cả ${deletedCount} files`,
        data: { deletedCount },
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Có lỗi khi xóa files',
        error: 'DELETE_FAILED',
      };
    }
  }

  /**
   * List all files in Drive folder
   * GET /api/v1/reports/drive/files
   */
  @Get('drive/files')
  async listFiles() {
    try {
      const outputFolderId = process.env.GOOGLE_DRIVE_OUTPUT_FOLDER_ID;
      if (!outputFolderId) {
        throw new Error('GOOGLE_DRIVE_OUTPUT_FOLDER_ID not configured');
      }

      const files = await this.googleDocsService.listFilesInFolder(outputFolderId);

      return {
        success: true,
        message: `Tìm thấy ${files.length} files`,
        data: { files, count: files.length },
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Có lỗi khi list files',
        error: 'LIST_FAILED',
      };
    }
  }
}
