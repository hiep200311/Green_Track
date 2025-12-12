import { Module, forwardRef } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { QueueModule } from '../queue/queue.module';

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
import { ReportProgressService } from './services/report-progress.service';

@Module({
  imports: [PrismaModule, forwardRef(() => QueueModule)],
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
    ReportProgressService,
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
