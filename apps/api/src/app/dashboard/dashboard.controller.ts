import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('monthly-emissions')
  async getMonthlyEmissions(@Req() req: any) {
    const companyId = req.user.companyId;
    return this.dashboardService.getMonthlyEmissions(companyId);
  }
}
