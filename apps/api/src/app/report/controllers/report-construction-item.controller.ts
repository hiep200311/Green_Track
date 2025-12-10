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
import { ReportConstructionItemService } from '../services/report-construction-item.service';
import {
  CreateReportConstructionItemDto,
  UpdateReportConstructionItemDto,
} from '@green-track/shared/dtos';

@Controller('report-construction-items')
export class ReportConstructionItemController {
  constructor(
    private readonly reportConstructionItemService: ReportConstructionItemService
  ) {}

  @Post()
  create(@Body() dto: CreateReportConstructionItemDto) {
    return this.reportConstructionItemService.create(dto);
  }

  @Post('bulk')
  createBulk(@Body() body: { ghgReportId: string; items: any[] }) {
    return this.reportConstructionItemService.createBulk(
      BigInt(body.ghgReportId),
      body.items
    );
  }

  @Get('report/:ghgReportId')
  findAllByReport(@Param('ghgReportId', ParseIntPipe) ghgReportId: number) {
    return this.reportConstructionItemService.findAllByReport(
      BigInt(ghgReportId)
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.reportConstructionItemService.findOne(BigInt(id));
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateReportConstructionItemDto
  ) {
    return this.reportConstructionItemService.update(BigInt(id), dto);
  }

  @Delete('report/:ghgReportId')
  removeByReport(@Param('ghgReportId', ParseIntPipe) ghgReportId: number) {
    return this.reportConstructionItemService.removeByReport(BigInt(ghgReportId));
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.reportConstructionItemService.remove(BigInt(id));
  }
}
