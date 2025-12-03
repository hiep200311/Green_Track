import { Module } from '@nestjs/common';
import { Scope3IndirectEmissionController } from './controllers/scope3-indirect-emission.controller';
import { Scope3IndirectEmissionService } from './services/scope3-indirect-emission.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [Scope3IndirectEmissionController],
  providers: [Scope3IndirectEmissionService],
  exports: [Scope3IndirectEmissionService],
})
export class Scope3Module {}
