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
import { GhgEmissionScopeService } from '../services/ghg-emission-scope.service';
import type {
  CreateGhgEmissionScopeDto,
  UpdateGhgEmissionScopeDto,
} from '../services/ghg-emission-scope.service';

@Controller('ghg-emission-scopes')
export class GhgEmissionScopeController {
  constructor(
    private readonly ghgEmissionScopeService: GhgEmissionScopeService
  ) {}

  @Post()
  create(@Body() dto: CreateGhgEmissionScopeDto) {
    return this.ghgEmissionScopeService.create(dto);
  }

  @Post('batch')
  createMany(@Body() dtos: CreateGhgEmissionScopeDto[]) {
    return this.ghgEmissionScopeService.createMany(dtos);
  }

  @Post('bulk')
  createBulk(@Body() dtos: any[]) {
    return this.ghgEmissionScopeService.createMany(
      dtos.map(dto => ({
        ...dto,
        ghgReportId: BigInt(dto.ghgReportId),
      }))
    );
  }

  @Get('report/:ghgReportId')
  findAllByReport(@Param('ghgReportId', ParseIntPipe) ghgReportId: number) {
    return this.ghgEmissionScopeService.findAllByReport(BigInt(ghgReportId));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ghgEmissionScopeService.findOne(BigInt(id));
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateGhgEmissionScopeDto
  ) {
    return this.ghgEmissionScopeService.update(BigInt(id), dto);
  }

  @Delete('report/:ghgReportId')
  removeByReport(@Param('ghgReportId', ParseIntPipe) ghgReportId: number) {
    return this.ghgEmissionScopeService.removeByReport(BigInt(ghgReportId));
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.ghgEmissionScopeService.remove(BigInt(id));
  }
}
