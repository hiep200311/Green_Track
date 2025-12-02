import { Controller, Get, Param } from '@nestjs/common';
import { GhgReportOutputService } from '../services/ghg-report-output.service';

@Controller('ghg-reports')
export class GhgReportOutputController {
  constructor(private readonly outputService: GhgReportOutputService) {}

  /**
   * GET /ghg-reports/:id/output
   * Lấy kết quả kiểm kê khí nhà kính cho Output tab
   */
  @Get(':id/output')
  async getEmissionOutput(@Param('id') id: string) {
    const result = await this.outputService.getEmissionOutput(BigInt(id));
    
    // Convert BigInt to string for JSON serialization
    return JSON.parse(
      JSON.stringify(result, (key, value) =>
        typeof value === 'bigint' ? value.toString() : value
      )
    );
  }
}
