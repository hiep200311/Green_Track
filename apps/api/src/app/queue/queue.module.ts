import { Module, forwardRef } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { ReportQueueService } from './report-queue.service';
import { ReportWorkerService } from './report-worker.service';
import { ReportModule } from '../report/report.module';
import { PrismaModule } from '../prisma/prisma.module';
import redisConfig from '../../config/redis.config';

@Module({
  imports: [
    ConfigModule.forFeature(redisConfig),
    forwardRef(() => ReportModule),
    PrismaModule,
  ],
  providers: [
    {
      provide: 'REPORT_QUEUE',
      useFactory: (configService: ConfigService) => {
        return new Queue('report-generation', {
          connection: {
            host: configService.get('redis.host'),
            port: configService.get('redis.port'),
            password: configService.get('redis.password'),
          },
          defaultJobOptions: {
            attempts: 3,
            backoff: {
              type: 'exponential',
              delay: 2000,
            },
            removeOnComplete: {
              age: 24 * 3600, // Keep completed jobs for 24 hours
              count: 100, // Keep max 100 completed jobs
            },
            removeOnFail: {
              age: 7 * 24 * 3600, // Keep failed jobs for 7 days
            },
          },
        });
      },
      inject: [ConfigService],
    },
    ReportQueueService,
    ReportWorkerService,
  ],
  exports: ['REPORT_QUEUE', ReportQueueService],
})
export class QueueModule {}
