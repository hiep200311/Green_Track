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
import { FacilityService } from './facility.service';
import { CreateFacilityDto, UpdateFacilityDto, FacilityResponseDto } from './dto/facility.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('facilities')
@UseGuards(JwtAuthGuard)
export class FacilityController {
  constructor(private readonly facilityService: FacilityService) {}

  @Post()
  async create(@Body() dto: CreateFacilityDto): Promise<FacilityResponseDto> {
    return this.facilityService.create(dto);
  }

  @Post('with-details')
  async createWithDetails(@Body() dto: any): Promise<FacilityResponseDto> {
    return this.facilityService.createWithDetails(dto);
  }

  @Get()
  async findAll(@Query('companyId') companyId?: string): Promise<FacilityResponseDto[]> {
    return this.facilityService.findAll(companyId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<FacilityResponseDto> {
    return this.facilityService.findOne(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateFacilityDto): Promise<FacilityResponseDto> {
    return this.facilityService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    return this.facilityService.remove(id);
  }

  @Get(':id/enabled-categories')
  async getEnabledCategories(@Param('id') id: string) {
    return this.facilityService.getEnabledCategories(id);
  }
}
