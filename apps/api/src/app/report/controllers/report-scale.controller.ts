import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { ReportScaleService } from '../services/report-scale.service';
import {
  CreateReportScaleDto,
  UpdateReportScaleDto,
} from '@green-track/shared/dtos';

@Controller('report-scale')
export class ReportScaleController {
  constructor(private readonly reportScaleService: ReportScaleService) {}

  @Post()
  create(@Body() dto: CreateReportScaleDto) {
    return this.reportScaleService.create(dto);
  }

  @Get('report/:ghgReportId')
  findByReport(@Param('ghgReportId', ParseIntPipe) ghgReportId: number) {
    return this.reportScaleService.findByReport(BigInt(ghgReportId));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.reportScaleService.findOne(BigInt(id));
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateReportScaleDto
  ) {
    return this.reportScaleService.update(BigInt(id), dto);
  }

  @Put('report/:ghgReportId')
  updateByReport(
    @Param('ghgReportId', ParseIntPipe) ghgReportId: number,
    @Body() dto: UpdateReportScaleDto
  ) {
    return this.reportScaleService.updateByReport(BigInt(ghgReportId), dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.reportScaleService.remove(BigInt(id));
  }
}
