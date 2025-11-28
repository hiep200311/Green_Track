import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ElectricityEmissionService } from '../services/electricity-emission.service';
import { CreateElectricityEmissionDto, ElectricityEmissionResponseDto } from '../dto/electricity-emission.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('emissions/electricity')
@UseGuards(JwtAuthGuard)
export class ElectricityEmissionController {
  constructor(private readonly service: ElectricityEmissionService) {}

  @Post()
  async create(@Body() dto: CreateElectricityEmissionDto): Promise<ElectricityEmissionResponseDto> {
    return this.service.create(dto);
  }

  @Get('report/:ghgReportId')
  async findByReport(@Param('ghgReportId') ghgReportId: string): Promise<ElectricityEmissionResponseDto[]> {
    return this.service.findByReport(ghgReportId);
  }

  @Get('factors')
  async getFactors() {
    return this.service.getElectricityFactors();
  }
}
