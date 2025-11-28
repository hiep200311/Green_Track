import { Module } from '@nestjs/common';
import { GhgReportController } from './ghg-report.controller';
import { GhgReportService } from './ghg-report.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [GhgReportController],
  providers: [GhgReportService],
  exports: [GhgReportService],
})
export class GhgReportModule {}
