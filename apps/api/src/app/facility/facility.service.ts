import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFacilityDto, UpdateFacilityDto, FacilityResponseDto } from './dto/facility.dto';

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
      },
    });

    if (!facility) {
      throw new NotFoundException('Facility not found');
    }

    return this.mapToResponseDto(facility);
  }

  async update(id: string, dto: UpdateFacilityDto): Promise<FacilityResponseDto> {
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
        ...(dto.businessLicense !== undefined && { businessLicense: dto.businessLicense }),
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
    return {
      id: facility.id.toString(),
      companyId: facility.companyId.toString(),
      companyName: facility.company?.name,
      name: facility.name,
      capacity: facility.capacity,
      address: facility.address,
      businessLicense: facility.businessLicense,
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
      })),
    };
  }
}
