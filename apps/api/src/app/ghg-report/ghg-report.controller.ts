import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { GhgReportService } from './ghg-report.service';
import { CreateGhgReportDto, UpdateGhgReportDto, GhgReportResponseDto } from './dto/ghg-report.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('ghg-reports')
@UseGuards(JwtAuthGuard)
export class GhgReportController {
  constructor(private readonly ghgReportService: GhgReportService) {}

  @Post()
  async create(@Body() dto: CreateGhgReportDto): Promise<GhgReportResponseDto> {
    return this.ghgReportService.create(dto);
  }

  @Get()
  async findAll(@Query('facilityId') facilityId?: string): Promise<GhgReportResponseDto[]> {
    return this.ghgReportService.findAll(facilityId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<GhgReportResponseDto> {
    return this.ghgReportService.findOne(id);
  }

  @Get(':id/full')
  async findOneFull(@Param('id') id: string): Promise<any> {
    return this.ghgReportService.findOneFull(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateGhgReportDto): Promise<GhgReportResponseDto> {
    return this.ghgReportService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    return this.ghgReportService.remove(id);
  }

  @Put(':id/recalculate-uncertainty')
  async recalculateUncertainty(@Param('id') id: string): Promise<any> {
    return this.ghgReportService.recalculateUncertainty(id);
  }
}
