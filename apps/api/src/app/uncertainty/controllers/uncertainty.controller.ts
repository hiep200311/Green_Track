import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { UncertaintyService } from '../services/uncertainty.service';
import { CalculateUncertaintyRequestDto } from '@green-track/shared/dtos';

@Controller('uncertainty')
export class UncertaintyController {
  constructor(private readonly uncertaintyService: UncertaintyService) {}

  /**
   * GET /uncertainty/m-methods
   * Lấy danh sách phương pháp thống kê (M)
   */
  @Get('m-methods')
  async getAllMMethods() {
    return this.uncertaintyService.getAllMMethods();
  }

  /**
   * GET /uncertainty/f-sources
   * Lấy danh sách loại hệ số phát thải (F)
   */
  @Get('f-sources')
  async getAllFSources() {
    return this.uncertaintyService.getAllFSources();
  }

  /**
   * GET /uncertainty/levels
   * Lấy danh sách mức độ không chắc chắn
   */
  @Get('levels')
  async getAllLevels() {
    return this.uncertaintyService.getAllUncertaintyLevels();
  }

  /**
   * POST /uncertainty/calculate
   * Tính toán độ không chắc chắn cho 1 báo cáo
   */
  @Post('calculate')
  async calculateUncertainty(@Body() dto: CalculateUncertaintyRequestDto) {
    return this.uncertaintyService.calculateUncertaintyForReport(
      BigInt(dto.ghgReportId)
    );
  }

  /**
   * GET /uncertainty/report/:ghgReportId
   * Lấy tổng hợp uncertainty của 1 báo cáo
   */
  @Get('report/:ghgReportId')
  async getReportUncertainty(@Param('ghgReportId') ghgReportId: string) {
    return this.uncertaintyService.getUncertaintySummary(BigInt(ghgReportId));
  }
}
