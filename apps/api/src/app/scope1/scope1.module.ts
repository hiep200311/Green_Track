import { Module } from '@nestjs/common';
import { Scope1Controller } from './scope1.controller';
import { RefrigerantLeakageController } from './controllers/refrigerant-leakage.controller';
import { WastewaterEmissionController } from './controllers/wastewater-emission.controller';
import { Scope1Service } from './services/scope1.service';
import { Scope1EmissionCalculationService } from './services/scope1-emission-calculation.service';
import { RefrigerantLeakageService } from './services/refrigerant-leakage.service';
import { WastewaterEmissionService } from './services/wastewater-emission.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [Scope1Controller, RefrigerantLeakageController, WastewaterEmissionController],
  providers: [Scope1Service, Scope1EmissionCalculationService, RefrigerantLeakageService, WastewaterEmissionService],
  exports: [Scope1Service, Scope1EmissionCalculationService],
})
export class Scope1Module {}
