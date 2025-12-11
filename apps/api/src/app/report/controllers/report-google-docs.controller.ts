import { Controller, Post, Param, Body, UseGuards, Req, Delete, Get } from '@nestjs/common';
import { ReportGoogleDocsService } from '../services/report-google-docs.service';
import { GoogleDocsService } from '../services/google-docs.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportGoogleDocsController {
  constructor(
    private readonly reportGoogleDocsService: ReportGoogleDocsService,
    private readonly googleDocsService: GoogleDocsService
  ) {}

  /**
   * Generate Google Docs report (returns editable Google Doc, no PDF)
   * POST /api/v1/reports/:id/generate-google-docs
   * Body: { userEmail?: string }
   */
  @Post(':id/generate-google-docs')
  async generateGoogleDocsReport(
    @Param('id') id: string,
    @Body() body: { userEmail?: string },
    @Req() req: any
  ) {
    try {
      const reportId = parseInt(id, 10);
      // Get user email from request (JWT) or body
      const userEmail = body.userEmail || req.user?.email;

      const result = await this.reportGoogleDocsService.generateGoogleDocsReport(
        reportId,
        userEmail
      );

      return {
        success: true,
        message: 'Báo cáo Google Docs đã được tạo thành công',
        data: {
          fileId: result.fileId,
          googleDocsUrl: result.googleDocsUrl,
          editUrl: result.editUrl,
        },
      };
    } catch (error: any) {
      // Handle quota exceeded error
      if (error.message?.includes('quota has been exceeded') || error.message?.includes('storage quota')) {
        return {
          success: false,
          message: 'Google Drive đã hết dung lượng. Vui lòng liên hệ quản trị viên để dọn dẹp hoặc nâng cấp tài khoản.',
          error: 'QUOTA_EXCEEDED',
        };
      }

      // Handle other errors
      return {
        success: false,
        message: error.message || 'Có lỗi khi tạo báo cáo',
        error: 'GENERATION_FAILED',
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
