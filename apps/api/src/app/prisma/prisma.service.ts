import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private prisma: PrismaClient = new PrismaClient();

  async onModuleInit() {
    await this.prisma.$connect();
  }

  async onModuleDestroy() {
    await this.prisma.$disconnect();
  }

  get user() {
    return this.prisma.user;
  }

  get company() {
    return this.prisma.company;
  }

  get facility() {
    return this.prisma.facility;
  }

  get ghgReport() {
    return this.prisma.ghgReport;
  }

  get fuelEmissionFactor() {
    return this.prisma.fuelEmissionFactor;
  }

  get scope1StationaryCombustion() {
    return this.prisma.scope1StationaryCombustion;
  }

  get scope1MobileCombustion() {
    return this.prisma.scope1MobileCombustion;
  }

}
