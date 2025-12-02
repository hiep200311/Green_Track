import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { FacilityBatchService, CompleteFacilityDto } from '../services/facility-batch.service';

@Controller('facilities')
export class FacilityBatchController {
  constructor(private readonly batchService: FacilityBatchService) {}

  @Post('complete')
  @HttpCode(HttpStatus.CREATED)
  async createCompleteFacility(@Body() dto: CompleteFacilityDto) {
    const result = await this.batchService.createCompleteFacilityWithUncertainty(dto);
    
    // Convert BigInt to string for JSON serialization
    return JSON.parse(
      JSON.stringify(result, (key, value) =>
        typeof value === 'bigint' ? value.toString() : value
      )
    );
  }
}
