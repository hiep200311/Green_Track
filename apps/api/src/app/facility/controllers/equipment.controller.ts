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
import { EquipmentService } from '../services/equipment.service';
import {
  CreateEquipmentDto,
  UpdateEquipmentDto,
} from '@green-track/shared/dtos';

@Controller('equipments')
export class EquipmentController {
  constructor(private readonly equipmentService: EquipmentService) {}

  @Post()
  create(@Body() dto: CreateEquipmentDto) {
    return this.equipmentService.create(dto);
  }

  @Get('facility/:facilityId')
  findAllByFacility(@Param('facilityId', ParseIntPipe) facilityId: number) {
    return this.equipmentService.findAllByFacility(BigInt(facilityId));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equipmentService.findOne(BigInt(id));
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEquipmentDto
  ) {
    return this.equipmentService.update(BigInt(id), dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.equipmentService.remove(BigInt(id));
  }
}
