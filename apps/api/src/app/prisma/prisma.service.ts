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

  // Expose transaction method
  get $transaction() {
    return this.prisma.$transaction.bind(this.prisma);
  }

  get user() {
    return this.prisma.user;
  }

  get company() {
    return this.prisma.company;
  }

  get companyEmissionCategory() {
    return this.prisma.companyEmissionCategory;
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

  get scope3IndirectEmission() {
    return this.prisma.scope3IndirectEmission;
  }

  get ghgEmissionScope() {
    return this.prisma.ghgEmissionScope;
  }

  get legalRepresentative() {
    return this.prisma.legalRepresentative;
  }

  get equipment() {
    return this.prisma.equipment;
  }

  get productionProcess() {
    return this.prisma.productionProcess;
  }

  get wastewaterTreatmentProcess() {
    return this.prisma.wastewaterTreatmentProcess;
  }

  get reportGeographicBoundary() {
    return this.prisma.reportGeographicBoundary;
  }

  get reportConstructionItem() {
    return this.prisma.reportConstructionItem;
  }

  get reportScale() {
    return this.prisma.reportScale;
  }

  get scaleProductOutput() {
    return this.prisma.scaleProductOutput;
  }

  get scaleCarbonSink() {
    return this.prisma.scaleCarbonSink;
  }

  get uncertaintyMMethod() {
    return this.prisma.uncertaintyMMethod;
  }

  get uncertaintyFSource() {
    return this.prisma.uncertaintyFSource;
  }

  get uncertaintyLevel() {
    return this.prisma.uncertaintyLevel;
  }

  get reportUncertaintyItem() {
    return this.prisma.reportUncertaintyItem;
  }

}
