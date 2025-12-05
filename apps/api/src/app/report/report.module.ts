import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';

// Controllers
import { ReportGeographicBoundaryController } from './controllers/report-geographic-boundary.controller';
import { ReportConstructionItemController } from './controllers/report-construction-item.controller';
import { ReportScaleController } from './controllers/report-scale.controller';
import { GhgEmissionScopeController } from './controllers/ghg-emission-scope.controller';
import { ReportGoogleDocsController } from './controllers/report-google-docs.controller';

// Services
import { ReportGeographicBoundaryService } from './services/report-geographic-boundary.service';
import { ReportConstructionItemService } from './services/report-construction-item.service';
import { ReportScaleService } from './services/report-scale.service';
import { GhgEmissionScopeService } from './services/ghg-emission-scope.service';
import { ReportGeneratorService } from './services/report-generator.service';
import { GoogleDocsService } from './services/google-docs.service';
import { ReportGoogleDocsService } from './services/report-google-docs.service';

@Module({
  imports: [PrismaModule],
  controllers: [
    ReportGeographicBoundaryController,
    ReportConstructionItemController,
    ReportScaleController,
    GhgEmissionScopeController,
    ReportGoogleDocsController,
  ],
  providers: [
    ReportGeographicBoundaryService,
    ReportConstructionItemService,
    ReportScaleService,
    GhgEmissionScopeService,
    ReportGeneratorService,
    GoogleDocsService,
    ReportGoogleDocsService,
  ],
  exports: [
    ReportGeographicBoundaryService,
    ReportConstructionItemService,
    ReportScaleService,
    GhgEmissionScopeService,
    ReportGeneratorService,
    GoogleDocsService,
    ReportGoogleDocsService,
  ],
})
export class ReportModule {}
