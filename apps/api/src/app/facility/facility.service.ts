import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateFacilityDto,
  UpdateFacilityDto,
  FacilityResponseDto,
} from './dto/facility.dto';

@Injectable()
export class FacilityService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateFacilityDto): Promise<FacilityResponseDto> {
    const company = await this.prisma.company.findUnique({
      where: { id: BigInt(dto.companyId) },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    const facility = await this.prisma.facility.create({
      data: {
        companyId: BigInt(dto.companyId),
        name: dto.name,
        capacity: dto.capacity,
        address: dto.address,
        provinceCode: dto.provinceCode,
        districtCode: dto.districtCode,
        businessLicense: dto.businessLicense,
      },
      include: {
        company: {
          select: {
            name: true,
          },
        },
      },
    });

    return this.mapToResponseDto(facility);
  }

  async createWithDetails(dto: any): Promise<FacilityResponseDto> {
    const company = await this.prisma.company.findUnique({
      where: { id: BigInt(dto.companyId) },
    });

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    const facility = await this.prisma.facility.create({
      data: {
        companyId: BigInt(dto.companyId),
        name: dto.name,
        capacity: dto.capacity,
        address: dto.address,
        provinceCode: dto.provinceCode,
        districtCode: dto.districtCode,
        businessLicense: dto.businessLicense,
        legalRepresentatives: dto.legalRepresentatives
          ? {
              create: dto.legalRepresentatives.map((rep: any) => ({
                fullName: rep.fullName,
                dateOfBirth: rep.dateOfBirth
                  ? new Date(rep.dateOfBirth)
                  : undefined,
                nationality: rep.nationality,
                positionTitle: rep.positionTitle,
                phone: rep.phone,
                email: rep.email,
              })),
            }
          : undefined,
      },
      include: {
        company: {
          select: {
            name: true,
          },
        },
        legalRepresentatives: true,
      },
    });

    return this.mapToResponseDto(facility);
  }

  async findAll(companyId?: string): Promise<FacilityResponseDto[]> {
    const facilities = await this.prisma.facility.findMany({
      where: companyId ? { companyId: BigInt(companyId) } : undefined,
      include: {
        company: {
          select: {
            name: true,
          },
        },
        ghgReports: {
          select: {
            id: true,
            reportYear: true,
            periodStart: true,
            periodEnd: true,
            scope1StationaryCombustions: {
              select: {
                emissionCo2e: true,
              },
            },
            scope1MobileCombustions: {
              select: {
                emissionCo2e: true,
              },
            },
            scope1RefrigerantLeakages: {
              select: {
                emissionCo2e: true,
              },
            },
            domesticWastewaterEmissions: {
              select: {
                emissionCo2e: true,
              },
            },
            scope2ElectricityEmissions: {
              select: {
                emissionCo2e: true,
              },
            },
            scope3IndirectEmissions: {
              select: {
                emissionValue: true,
              },
            },
          },
          orderBy: {
            reportYear: 'desc',
          },
        },
        legalRepresentatives: {
          select: {
            id: true,
            fullName: true,
          },
          take: 1,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return facilities.map(this.mapToResponseDto);
  }

  async findOne(id: string): Promise<FacilityResponseDto> {
    const facility = await this.prisma.facility.findUnique({
      where: { id: BigInt(id) },
      include: {
        company: {
          select: {
            name: true,
          },
        },
        ghgReports: {
          select: {
            id: true,
            reportYear: true,
            periodStart: true,
            periodEnd: true,
          },
          orderBy: {
            reportYear: 'desc',
          },
        },
        legalRepresentatives: {
          orderBy: {
            createdAt: 'desc',
          },
        },
        equipments: {
          orderBy: {
            createdAt: 'desc',
          },
        },
        productionProcesses: {
          orderBy: {
            createdAt: 'desc',
          },
        },
        wastewaterTreatmentProcesses: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!facility) {
      throw new NotFoundException('Facility not found');
    }

    return this.mapToResponseDto(facility);
  }

  async update(
    id: string,
    dto: UpdateFacilityDto,
  ): Promise<FacilityResponseDto> {
    const existing = await this.prisma.facility.findUnique({
      where: { id: BigInt(id) },
    });

    if (!existing) {
      throw new NotFoundException('Facility not found');
    }

    const facility = await this.prisma.facility.update({
      where: { id: BigInt(id) },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.capacity !== undefined && { capacity: dto.capacity }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.provinceCode !== undefined && {
          provinceCode: dto.provinceCode,
        }),
        ...(dto.districtCode !== undefined && {
          districtCode: dto.districtCode,
        }),
        ...(dto.businessLicense !== undefined && {
          businessLicense: dto.businessLicense,
        }),
      },
      include: {
        company: {
          select: {
            name: true,
          },
        },
      },
    });

    return this.mapToResponseDto(facility);
  }

  async remove(id: string): Promise<void> {
    const existing = await this.prisma.facility.findUnique({
      where: { id: BigInt(id) },
    });

    if (!existing) {
      throw new NotFoundException('Facility not found');
    }

    await this.prisma.facility.delete({
      where: { id: BigInt(id) },
    });
  }

  private mapToResponseDto(facility: any): FacilityResponseDto {
    // Calculate total CO2e from all reports
    let totalCo2e = 0;
    if (facility.ghgReports) {
      facility.ghgReports.forEach((report: any) => {
        // Sum Scope 1 Stationary Combustion
        if (report.scope1StationaryCombustions) {
          report.scope1StationaryCombustions.forEach((item: any) => {
            if (item.emissionCo2e) {
              totalCo2e += parseFloat(item.emissionCo2e.toString());
            }
          });
        }
        // Sum Scope 1 Mobile Combustion
        if (report.scope1MobileCombustions) {
          report.scope1MobileCombustions.forEach((item: any) => {
            if (item.emissionCo2e) {
              totalCo2e += parseFloat(item.emissionCo2e.toString());
            }
          });
        }
        // Sum Scope 1 Refrigerant Leakage
        if (report.scope1RefrigerantLeakages) {
          report.scope1RefrigerantLeakages.forEach((item: any) => {
            if (item.emissionCo2e) {
              totalCo2e += parseFloat(item.emissionCo2e.toString());
            }
          });
        }
        // Sum Domestic Wastewater
        if (report.domesticWastewaterEmissions) {
          report.domesticWastewaterEmissions.forEach((item: any) => {
            if (item.emissionCo2e) {
              totalCo2e += parseFloat(item.emissionCo2e.toString());
            }
          });
        }
        // Sum Scope 2 Electricity
        if (report.scope2ElectricityEmissions) {
          report.scope2ElectricityEmissions.forEach((item: any) => {
            if (item.emissionCo2e) {
              totalCo2e += parseFloat(item.emissionCo2e.toString());
            }
          });
        }
        // Sum Scope 3 Indirect Emissions
        if (report.scope3IndirectEmissions) {
          report.scope3IndirectEmissions.forEach((item: any) => {
            if (item.emissionValue) {
              totalCo2e += parseFloat(item.emissionValue.toString());
            }
          });
        }
      });
    }

    return {
      id: facility.id.toString(),
      companyId: facility.companyId.toString(),
      companyName: facility.company?.name,
      name: facility.name,
      capacity: facility.capacity,
      address: facility.address,
      provinceCode: facility.provinceCode,
      districtCode: facility.districtCode,
      businessLicense: facility.businessLicense,
      totalCo2e: totalCo2e,
      createdAt: facility.createdAt,
      updatedAt: facility.updatedAt,
      ghgReports: facility.ghgReports?.map((report: any) => ({
        id: report.id.toString(),
        reportYear: report.reportYear,
        periodStart: report.periodStart,
        periodEnd: report.periodEnd,
      })),
      legalRepresentatives: facility.legalRepresentatives?.map((rep: any) => ({
        id: rep.id?.toString(),
        fullName: rep.fullName,
        dateOfBirth: rep.dateOfBirth,
        nationality: rep.nationality,
        positionTitle: rep.positionTitle,
        contactAddress: rep.contactAddress,
      })),
      equipments: facility.equipments?.map((eq: any) => ({
        id: eq.id?.toString(),
        equipmentName: eq.equipmentName,
        brand: eq.brand,
        capacity: eq.capacity,
        fuelType: eq.fuelType,
        quantity: eq.quantity,
        notes: eq.notes,
      })),
      productionProcesses: facility.productionProcesses?.map((p: any) => ({
        id: p.id?.toString(),
        processImageUrl: p.processImageUrl,
        description: p.description,
      })),
      wastewaterTreatmentProcesses: facility.wastewaterTreatmentProcesses?.map(
        (p: any) => ({
          id: p.id?.toString(),
          treatmentType: p.treatmentType,
          hasTreatment: p.hasTreatment,
          processImageUrl: p.processImageUrl,
          description: p.description,
        }),
      ),
    };
  }

  async getEnabledCategories(facilityId: string) {
    const facility = await this.prisma.facility.findUnique({
      where: { id: BigInt(facilityId) },
      select: { companyId: true },
    });

    if (!facility) {
      throw new NotFoundException('Facility not found');
    }

    const categories = await this.prisma.companyEmissionCategory.findMany({
      where: {
        companyId: facility.companyId,
        isEnabled: true,
      },
      select: {
        categoryCode: true,
        scope: true,
      },
      orderBy: [{ scope: 'asc' }, { categoryCode: 'asc' }],
    });

    return {
      facilityId: facility.companyId.toString(),
      enabledCategories: categories.map((cat) => cat.categoryCode),
    };
  }
}
