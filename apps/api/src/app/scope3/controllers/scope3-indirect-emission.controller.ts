import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { Scope3IndirectEmissionService } from '../services/scope3-indirect-emission.service';
import {
  CreateScope3IndirectEmissionDto,
  UpdateScope3IndirectEmissionDto,
  Scope3IndirectEmissionResponseDto,
  Scope3SummaryDto,
  SCOPE3_CATEGORY_LABELS,
} from '../dto/scope3-indirect-emission.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('scope3/indirect-emissions')
@UseGuards(JwtAuthGuard)
export class Scope3IndirectEmissionController {
  constructor(private readonly service: Scope3IndirectEmissionService) {}

  @Post()
  async create(@Body() dto: CreateScope3IndirectEmissionDto): Promise<Scope3IndirectEmissionResponseDto> {
    return this.service.create(dto);
  }

  @Post('batch')
  async createBatch(@Body() dtos: CreateScope3IndirectEmissionDto[]): Promise<Scope3IndirectEmissionResponseDto[]> {
    return this.service.createBatch(dtos);
  }

  @Get('categories')
  getCategories() {
    return Object.entries(SCOPE3_CATEGORY_LABELS).map(([value, label]) => ({
      value,
      label,
    }));
  }

  @Get('report/:ghgReportId')
  async findByReport(@Param('ghgReportId') ghgReportId: string): Promise<Scope3IndirectEmissionResponseDto[]> {
    return this.service.findByReport(ghgReportId);
  }

  @Get('report/:ghgReportId/summary')
  async getSummary(@Param('ghgReportId') ghgReportId: string): Promise<Scope3SummaryDto> {
    return this.service.getSummaryByReport(ghgReportId);
  }

  @Get(':id')
  async findById(@Param('id') id: string): Promise<Scope3IndirectEmissionResponseDto> {
    return this.service.findById(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateScope3IndirectEmissionDto
  ): Promise<Scope3IndirectEmissionResponseDto> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  async delete(@Param('id') id: string): Promise<{ message: string }> {
    await this.service.delete(id);
    return { message: 'Scope3 emission record deleted successfully' };
  }

  @Delete('report/:ghgReportId')
  async deleteByReport(@Param('ghgReportId') ghgReportId: string): Promise<{ message: string }> {
    await this.service.deleteByReport(ghgReportId);
    return { message: 'All Scope3 emissions for report deleted successfully' };
  }
}
