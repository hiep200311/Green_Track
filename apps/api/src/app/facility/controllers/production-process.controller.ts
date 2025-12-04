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
import { ProductionProcessService } from '../services/production-process.service';
import {
  CreateProductionProcessDto,
  UpdateProductionProcessDto,
} from '@green-track/shared/dtos';

@Controller('production-processes')
export class ProductionProcessController {
  constructor(
    private readonly productionProcessService: ProductionProcessService
  ) {}

  @Post()
  create(@Body() dto: CreateProductionProcessDto) {
    return this.productionProcessService.create(dto);
  }

  @Get('facility/:facilityId')
  findByFacility(@Param('facilityId', ParseIntPipe) facilityId: number) {
    return this.productionProcessService.findByFacility(BigInt(facilityId));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productionProcessService.findOne(BigInt(id));
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductionProcessDto
  ) {
    return this.productionProcessService.update(BigInt(id), dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productionProcessService.remove(BigInt(id));
  }
}
