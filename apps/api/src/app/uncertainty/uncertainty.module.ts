import { Module } from '@nestjs/common';
import { UncertaintyService } from './services/uncertainty.service';
import { UncertaintyController } from './controllers/uncertainty.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [UncertaintyController],
  providers: [UncertaintyService],
  exports: [UncertaintyService],
})
export class UncertaintyModule {}
