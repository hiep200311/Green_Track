import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { EmissionsService, FacilityEmissionSummary } from './emissions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('emissions')
@UseGuards(JwtAuthGuard)
export class EmissionsController {
  constructor(private readonly emissionsService: EmissionsService) {}

  /**
   * Get emission summary for a specific facility
   * GET /emissions/facility/:facilityId
   */
  @Get('facility/:facilityId')
  async getFacilitySummary(
    @Param('facilityId') facilityId: string
  ): Promise<FacilityEmissionSummary> {
    return this.emissionsService.getFacilityEmissionSummary(facilityId);
  }

  /**
   * Get emission summaries for all facilities of a company
   * GET /emissions/company/:companyId
   */
  @Get('company/:companyId')
  async getCompanySummaries(
    @Param('companyId') companyId: string
  ): Promise<FacilityEmissionSummary[]> {
    return this.emissionsService.getCompanyEmissionSummaries(companyId);
  }
}
