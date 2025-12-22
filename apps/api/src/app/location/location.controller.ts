import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { LocationService } from './location.service';

@Controller('locations')
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Get('provinces')
  getAllProvinces() {
    return this.locationService.findAllProvinces();
  }

  @Get('provinces/:code')
  getProvince(@Param('code') code: string) {
    const province = this.locationService.findOneProvince(Number(code));
    if (!province) {
      throw new NotFoundException(`Province with code ${code} not found`);
    }
    return province;
  }
}
