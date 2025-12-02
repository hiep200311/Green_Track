import { Module } from '@nestjs/common';
import { GhgReportController } from './ghg-report.controller';
import { GhgReportService } from './ghg-report.service';
import { GhgReportOutputController } from './controllers/ghg-report-output.controller';
import { GhgReportOutputService } from './services/ghg-report-output.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [GhgReportController, GhgReportOutputController],
  providers: [GhgReportService, GhgReportOutputService],
  exports: [GhgReportService, GhgReportOutputService],
})
export class GhgReportModule {}
