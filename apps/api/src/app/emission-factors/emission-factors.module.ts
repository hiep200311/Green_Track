import { Module } from '@nestjs/common';
import { FuelEmissionFactorsController, RefrigerantFactorsController } from './emission-factors.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [FuelEmissionFactorsController, RefrigerantFactorsController],
})
export class EmissionFactorsModule {}
