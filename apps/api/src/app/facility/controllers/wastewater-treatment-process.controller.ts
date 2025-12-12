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
import { WastewaterTreatmentProcessService } from '../services/wastewater-treatment-process.service';
import {
  CreateWastewaterTreatmentProcessDto,
  UpdateWastewaterTreatmentProcessDto,
} from '@green-track/shared/dtos';

@Controller('wastewater-treatment-processes')
export class WastewaterTreatmentProcessController {
  constructor(
    private readonly wastewaterTreatmentProcessService: WastewaterTreatmentProcessService
  ) {}

  @Post()
  create(@Body() dto: CreateWastewaterTreatmentProcessDto) {
    return this.wastewaterTreatmentProcessService.create(dto);
  }

  @Get('facility/:facilityId')
  findByFacility(@Param('facilityId', ParseIntPipe) facilityId: number) {
    return this.wastewaterTreatmentProcessService.findByFacility(
      BigInt(facilityId)
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.wastewaterTreatmentProcessService.findOne(BigInt(id));
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateWastewaterTreatmentProcessDto
  ) {
    return this.wastewaterTreatmentProcessService.update(BigInt(id), dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.wastewaterTreatmentProcessService.remove(BigInt(id));
  }
}
