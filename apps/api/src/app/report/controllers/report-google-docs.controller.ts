import { Controller, Post, Param, Body, UseGuards, Req } from '@nestjs/common';
import { ReportGoogleDocsService } from '../services/report-google-docs.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportGoogleDocsController {
  constructor(private readonly reportGoogleDocsService: ReportGoogleDocsService) {}

  /**
   * Generate Google Docs report
   * POST /api/v1/reports/:id/generate-google-docs
   */
  @Post(':id/generate-google-docs')
  async generateGoogleDocsReport(
    @Param('id') id: string,
    @Body() body: { shareWithEmail?: string },
    @Req() req: any
  ) {
    const reportId = parseInt(id, 10);
    const userEmail = body.shareWithEmail || req.user?.email;

    const result = await this.reportGoogleDocsService.generateGoogleDocsReport(
      reportId,
      userEmail
    );

    return {
      success: true,
      message: 'Báo cáo Google Docs đã được tạo thành công',
      data: {
        documentId: result.docId,
        documentUrl: result.url,
      },
    };
  }
}
