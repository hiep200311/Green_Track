import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CompanyModule } from './company/company.module';
import { Scope1Module } from './scope1/scope1.module';
import { Scope2Module } from './scope2/scope2.module';
import { Scope3Module } from './scope3/scope3.module';
import { GhgReportModule } from './ghg-report/ghg-report.module';
import { FacilityModule } from './facility/facility.module';
import { UploadModule } from './upload/upload.module';
import { ReportModule } from './report/report.module';
import { UncertaintyModule } from './uncertainty/uncertainty.module';
import { EmissionFactorsModule } from './emission-factors/emission-factors.module';
import { EmissionsModule } from './emissions/emissions.module';
import { QueueModule } from './queue/queue.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { LocationModule } from './location/location.module';
import { allConfig } from '@green-track/shared/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [allConfig],
      envFilePath: ['.env.local', '.env'],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 60 seconds
        limit: 100, // 100 requests per ttl
      },
    ]),
    PrismaModule,
    AuthModule,
    CompanyModule,
    Scope1Module,
    Scope2Module,
    Scope3Module,
    GhgReportModule,
    FacilityModule,
    UploadModule,
    ReportModule,
    UncertaintyModule,
    EmissionFactorsModule,
    EmissionsModule,
    QueueModule,
    DashboardModule,
    LocationModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
