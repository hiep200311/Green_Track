import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { ReportGeographicBoundaryService } from '../services/report-geographic-boundary.service';
import {
  CreateReportGeographicBoundaryDto,
  UpdateReportGeographicBoundaryDto,
} from '@green-track/shared/dtos';

@Controller('report-geographic-boundaries')
export class ReportGeographicBoundaryController {
  constructor(
    private readonly reportGeographicBoundaryService: ReportGeographicBoundaryService
  ) {}

  @Post()
  create(@Body() dto: CreateReportGeographicBoundaryDto) {
    return this.reportGeographicBoundaryService.create(dto);
  }

  @Get('report/:ghgReportId')
  findByReport(@Param('ghgReportId', ParseIntPipe) ghgReportId: number) {
    return this.reportGeographicBoundaryService.findByReport(
      BigInt(ghgReportId)
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.reportGeographicBoundaryService.findOne(BigInt(id));
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateReportGeographicBoundaryDto
  ) {
    return this.reportGeographicBoundaryService.update(BigInt(id), dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.reportGeographicBoundaryService.remove(BigInt(id));
  }
}
