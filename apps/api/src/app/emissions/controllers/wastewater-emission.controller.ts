import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { WastewaterEmissionService } from '../services/wastewater-emission.service';
import { CreateWastewaterEmissionDto, WastewaterEmissionResponseDto } from '../dto/wastewater-emission.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('emissions/wastewater')
@UseGuards(JwtAuthGuard)
export class WastewaterEmissionController {
  constructor(private readonly service: WastewaterEmissionService) {}

  @Post()
  async create(@Body() dto: CreateWastewaterEmissionDto): Promise<WastewaterEmissionResponseDto> {
    return this.service.create(dto);
  }

  @Get('report/:ghgReportId')
  async findByReport(@Param('ghgReportId') ghgReportId: string): Promise<WastewaterEmissionResponseDto[]> {
    return this.service.findByReport(ghgReportId);
  }

  @Get('factors')
  async getFactors() {
    return this.service.getWastewaterFactors();
  }
}
