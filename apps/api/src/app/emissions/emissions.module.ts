import { Module } from '@nestjs/common';
import { RefrigerantLeakageController } from './controllers/refrigerant-leakage.controller';
import { WastewaterEmissionController } from './controllers/wastewater-emission.controller';
import { ElectricityEmissionController } from './controllers/electricity-emission.controller';
import { RefrigerantLeakageService } from './services/refrigerant-leakage.service';
import { WastewaterEmissionService } from './services/wastewater-emission.service';
import { ElectricityEmissionService } from './services/electricity-emission.service';
import { EmissionCalculationService } from './services/emission-calculation.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [
    RefrigerantLeakageController,
    WastewaterEmissionController,
    ElectricityEmissionController,
  ],
  providers: [
    EmissionCalculationService,
    RefrigerantLeakageService,
    WastewaterEmissionService,
    ElectricityEmissionService,
  ],
  exports: [
    EmissionCalculationService,
    RefrigerantLeakageService,
    WastewaterEmissionService,
    ElectricityEmissionService,
  ],
})
export class EmissionsModule {}
