import { 
  Controller, 
  Post, 
  Get, 
  Delete,
  Body, 
  Param, 
  ParseIntPipe,
  Query,
  HttpCode,
  HttpStatus
} from '@nestjs/common';
import { Scope1Service } from './services/scope1.service';
import { CreateStationaryCombustionDto } from './dto/create-stationary-combustion.dto';
import { CreateMobileCombustionDto } from './dto/create-mobile-combustion.dto';
import { CombustionResponseDto } from './dto/combustion-response.dto';

@Controller('scope1')
export class Scope1Controller {
  constructor(private readonly scope1Service: Scope1Service) {}

  /**
   * POST /scope1/stationary
   * Tạo bản ghi phát thải từ đốt cháy cố định
   * 
   * Request Body:
   * {
   *   "ghgReportId": 1,
   *   "fuelEmissionFactorId": 2,
   *   "amount": 1000,
   *   "unit": "Lít",
   *   "dataSource": "Hóa đơn mua bán"
   * }
   */
  @Post('stationary')
  @HttpCode(HttpStatus.CREATED)
  async createStationaryCombustion(
    @Body() dto: CreateStationaryCombustionDto
  ): Promise<CombustionResponseDto> {
    return this.scope1Service.createStationaryCombustion(dto);
  }

  /**
   * POST /scope1/mobile
   * Tạo bản ghi phát thải từ đốt cháy di động
   */
  @Post('mobile')
  @HttpCode(HttpStatus.CREATED)
  async createMobileCombustion(
    @Body() dto: CreateMobileCombustionDto
  ): Promise<CombustionResponseDto> {
    return this.scope1Service.createMobileCombustion(dto);
  }

  /**
   * GET /scope1/stationary/report/:ghgReportId
   * Lấy tất cả bản ghi stationary combustion của một GHG Report
   */
  @Get('stationary/report/:ghgReportId')
  async getStationaryCombustionsByReport(
    @Param('ghgReportId', ParseIntPipe) ghgReportId: number
  ): Promise<CombustionResponseDto[]> {
    return this.scope1Service.getStationaryCombustionsByReport(ghgReportId);
  }

  /**
   * GET /scope1/mobile/report/:ghgReportId
   * Lấy tất cả bản ghi mobile combustion của một GHG Report
   */
  @Get('mobile/report/:ghgReportId')
  async getMobileCombustionsByReport(
    @Param('ghgReportId', ParseIntPipe) ghgReportId: number
  ): Promise<CombustionResponseDto[]> {
    return this.scope1Service.getMobileCombustionsByReport(ghgReportId);
  }

  /**
   * GET /scope1/emission-factors
   * Lấy danh sách hệ số phát thải (cho dropdown)
   * Query: ?combustionType=stationary hoặc mobile
   */
  @Get('emission-factors')
  async getEmissionFactors(
    @Query('combustionType') combustionType?: 'stationary' | 'mobile'
  ) {
    return this.scope1Service.getEmissionFactors(combustionType);
  }

  /**
   * DELETE /scope1/stationary/report/:ghgReportId
   * Xóa tất cả bản ghi stationary combustion của một GHG Report
   */
  @Delete('stationary/report/:ghgReportId')
  async deleteStationaryCombustionsByReport(
    @Param('ghgReportId', ParseIntPipe) ghgReportId: number
  ) {
    return this.scope1Service.deleteStationaryCombustionsByReport(ghgReportId);
  }

  /**
   * DELETE /scope1/mobile/report/:ghgReportId
   * Xóa tất cả bản ghi mobile combustion của một GHG Report
   */
  @Delete('mobile/report/:ghgReportId')
  async deleteMobileCombustionsByReport(
    @Param('ghgReportId', ParseIntPipe) ghgReportId: number
  ) {
    return this.scope1Service.deleteMobileCombustionsByReport(ghgReportId);
  }
}
