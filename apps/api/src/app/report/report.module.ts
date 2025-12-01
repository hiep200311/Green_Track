import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';

// Controllers
import { ReportGeographicBoundaryController } from './controllers/report-geographic-boundary.controller';
import { ReportConstructionItemController } from './controllers/report-construction-item.controller';
import { ReportScaleController } from './controllers/report-scale.controller';
import { GhgEmissionScopeController } from './controllers/ghg-emission-scope.controller';

// Services
import { ReportGeographicBoundaryService } from './services/report-geographic-boundary.service';
import { ReportConstructionItemService } from './services/report-construction-item.service';
import { ReportScaleService } from './services/report-scale.service';
import { GhgEmissionScopeService } from './services/ghg-emission-scope.service';

@Module({
  imports: [PrismaModule],
  controllers: [
    ReportGeographicBoundaryController,
    ReportConstructionItemController,
    ReportScaleController,
    GhgEmissionScopeController,
  ],
  providers: [
    ReportGeographicBoundaryService,
    ReportConstructionItemService,
    ReportScaleService,
    GhgEmissionScopeService,
  ],
  exports: [
    ReportGeographicBoundaryService,
    ReportConstructionItemService,
    ReportScaleService,
    GhgEmissionScopeService,
  ],
})
export class ReportModule {}
