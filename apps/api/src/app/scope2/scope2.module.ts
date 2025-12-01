import { Module } from '@nestjs/common';
import { ElectricityEmissionController } from './controllers/electricity-emission.controller';
import { ElectricityEmissionService } from './services/electricity-emission.service';
import { Scope2EmissionCalculationService } from './services/scope2-emission-calculation.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ElectricityEmissionController],
  providers: [Scope2EmissionCalculationService, ElectricityEmissionService],
  exports: [Scope2EmissionCalculationService, ElectricityEmissionService],
})
export class Scope2Module {}
