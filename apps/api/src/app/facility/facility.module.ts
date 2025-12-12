import { Module } from '@nestjs/common';
import { FacilityController } from './facility.controller';
import { FacilityService } from './facility.service';
import { PrismaModule } from '../prisma/prisma.module';
import { UploadModule } from '../upload/upload.module';
import { Scope1Module } from '../scope1/scope1.module';
import { Scope2Module } from '../scope2/scope2.module';
import { UncertaintyModule } from '../uncertainty/uncertainty.module';

// Additional Controllers
import { LegalRepresentativeController } from './controllers/legal-representative.controller';
import { EquipmentController } from './controllers/equipment.controller';
import { ProductionProcessController } from './controllers/production-process.controller';
import { WastewaterTreatmentProcessController } from './controllers/wastewater-treatment-process.controller';
import { FacilityBatchController } from './controllers/facility-batch.controller';

// Additional Services
import { LegalRepresentativeService } from './services/legal-representative.service';
import { EquipmentService } from './services/equipment.service';
import { ProductionProcessService } from './services/production-process.service';
import { WastewaterTreatmentProcessService } from './services/wastewater-treatment-process.service';
import { FacilityBatchService } from './services/facility-batch.service';

@Module({
  imports: [PrismaModule, UploadModule, Scope1Module, Scope2Module, UncertaintyModule],
  controllers: [
    FacilityController,
    LegalRepresentativeController,
    EquipmentController,
    ProductionProcessController,
    WastewaterTreatmentProcessController,
    FacilityBatchController,
  ],
  providers: [
    FacilityService,
    LegalRepresentativeService,
    EquipmentService,
    ProductionProcessService,
    WastewaterTreatmentProcessService,
    FacilityBatchService,
  ],
  exports: [
    FacilityService,
    LegalRepresentativeService,
    EquipmentService,
    ProductionProcessService,
    WastewaterTreatmentProcessService,
    FacilityBatchService,
  ],
})
export class FacilityModule {}
