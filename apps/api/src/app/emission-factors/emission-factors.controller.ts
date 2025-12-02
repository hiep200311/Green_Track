import { Controller, Get, Query } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('fuel-emission-factors')
export class FuelEmissionFactorsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async getFuelFactors(@Query('combustionType') combustionType?: string) {
    const where = combustionType ? { combustionType } : {};
    
    const factors = await this.prisma.fuelEmissionFactor.findMany({
      where,
      select: {
        id: true,
        fuelType: true,
        combustionType: true,
        defaultUnit: true,
      },
    });

    // Convert BigInt to string for JSON serialization
    return factors.map(factor => ({
      ...factor,
      id: factor.id.toString(),
    }));
  }
}

@Controller('refrigerant-factors')
export class RefrigerantFactorsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async getRefrigerantFactors() {
    const factors = await this.prisma.refrigerantFactor.findMany({
      select: {
        id: true,
        refrigerantType: true,
        gwp: true,
      },
    });

    // Convert BigInt to string for JSON serialization
    return factors.map(factor => ({
      ...factor,
      id: factor.id.toString(),
      gwp: factor.gwp.toString(),
    }));
  }
}
