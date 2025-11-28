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

  get refrigerantFactor() {
    return this.prisma.refrigerantFactor;
  }

  get scope1RefrigerantLeakage() {
    return this.prisma.scope1RefrigerantLeakage;
  }

  get wastewaterFactor() {
    return this.prisma.wastewaterFactor;
  }

  get domesticWastewaterEmission() {
    return this.prisma.domesticWastewaterEmission;
  }

  get electricityEmissionFactor() {
    return this.prisma.electricityEmissionFactor;
  }

  get scope2ElectricityEmission() {
    return this.prisma.scope2ElectricityEmission;
  }

}
