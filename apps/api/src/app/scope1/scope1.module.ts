import { Module } from '@nestjs/common';
import { Scope1Controller } from './scope1.controller';
import { Scope1Service } from './services/scope1.service';
import { EmissionCalculationService } from './services/emission-calculation.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [Scope1Controller],
  providers: [Scope1Service, EmissionCalculationService],
  exports: [Scope1Service],
})
export class Scope1Module {}
