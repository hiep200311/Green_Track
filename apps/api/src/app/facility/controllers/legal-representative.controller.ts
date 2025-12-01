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
import { LegalRepresentativeService } from '../services/legal-representative.service';
import {
  CreateLegalRepresentativeDto,
  UpdateLegalRepresentativeDto,
} from '@green-track/shared/dtos';

@Controller('legal-representatives')
export class LegalRepresentativeController {
  constructor(
    private readonly legalRepresentativeService: LegalRepresentativeService
  ) {}

  @Post()
  create(@Body() dto: CreateLegalRepresentativeDto) {
    return this.legalRepresentativeService.create(dto);
  }

  @Get('facility/:facilityId')
  findAllByFacility(@Param('facilityId', ParseIntPipe) facilityId: number) {
    return this.legalRepresentativeService.findAllByFacility(BigInt(facilityId));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.legalRepresentativeService.findOne(BigInt(id));
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLegalRepresentativeDto
  ) {
    return this.legalRepresentativeService.update(BigInt(id), dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.legalRepresentativeService.remove(BigInt(id));
  }
}
