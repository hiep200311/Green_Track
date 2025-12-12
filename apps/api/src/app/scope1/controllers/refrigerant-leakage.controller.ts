import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { RefrigerantLeakageService } from '../services/refrigerant-leakage.service';
import { CreateRefrigerantLeakageDto, RefrigerantLeakageResponseDto } from '../dto/refrigerant-leakage.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('scope1/refrigerant-leakage')
@UseGuards(JwtAuthGuard)
export class RefrigerantLeakageController {
  constructor(private readonly service: RefrigerantLeakageService) {}

  @Post()
  async create(@Body() dto: CreateRefrigerantLeakageDto): Promise<RefrigerantLeakageResponseDto> {
    return this.service.create(dto);
  }

  @Get('report/:ghgReportId')
  async findByReport(@Param('ghgReportId') ghgReportId: string): Promise<RefrigerantLeakageResponseDto[]> {
    return this.service.findByReport(ghgReportId);
  }

  @Get('factors')
  async getFactors() {
    return this.service.getRefrigerantFactors();
  }

  @Delete('report/:ghgReportId')
  async deleteByReport(@Param('ghgReportId') ghgReportId: string) {
    return this.service.deleteByReport(BigInt(ghgReportId));
  }
}
