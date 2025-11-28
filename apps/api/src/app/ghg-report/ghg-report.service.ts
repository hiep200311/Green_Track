import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGhgReportDto, UpdateGhgReportDto, GhgReportResponseDto } from './dto/ghg-report.dto';

@Injectable()
export class GhgReportService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create new GHG Report
   */
  async create(dto: CreateGhgReportDto): Promise<GhgReportResponseDto> {
    // Validate facility exists
    const facility = await this.prisma.facility.findUnique({
      where: { id: BigInt(dto.facilityId) },
    });

    if (!facility) {
      throw new NotFoundException('Facility not found');
    }

    // Validate dates
    const periodStart = new Date(dto.periodStart);
    const periodEnd = new Date(dto.periodEnd);

    if (periodStart >= periodEnd) {
      throw new BadRequestException('Period start must be before period end');
    }

    const report = await this.prisma.ghgReport.create({
      data: {
        facilityId: BigInt(dto.facilityId),
        reportYear: dto.reportYear,
        periodStart,
        periodEnd,
        controlMethod: dto.controlMethod,
        description: dto.description,
      },
      include: {
        facility: {
          select: {
            name: true,
          },
        },
      },
    });

    return this.mapToResponseDto(report);
  }

  /**
   * Get all GHG Reports (with optional facility filter)
   */
  async findAll(facilityId?: string): Promise<GhgReportResponseDto[]> {
    const reports = await this.prisma.ghgReport.findMany({
      where: facilityId ? { facilityId: BigInt(facilityId) } : undefined,
      include: {
        facility: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        reportYear: 'desc',
      },
    });

    return reports.map(this.mapToResponseDto);
  }

  /**
   * Get GHG Report by ID
   */
  async findOne(id: string): Promise<GhgReportResponseDto> {
    const report = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(id) },
      include: {
        facility: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('GHG Report not found');
    }

    return this.mapToResponseDto(report);
  }

  /**
   * Update GHG Report
   */
  async update(id: string, dto: UpdateGhgReportDto): Promise<GhgReportResponseDto> {
    const existing = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(id) },
    });

    if (!existing) {
      throw new NotFoundException('GHG Report not found');
    }

    // Validate dates if provided
    if (dto.periodStart || dto.periodEnd) {
      const periodStart = dto.periodStart ? new Date(dto.periodStart) : existing.periodStart;
      const periodEnd = dto.periodEnd ? new Date(dto.periodEnd) : existing.periodEnd;

      if (periodStart >= periodEnd) {
        throw new BadRequestException('Period start must be before period end');
      }
    }

    const report = await this.prisma.ghgReport.update({
      where: { id: BigInt(id) },
      data: {
        ...(dto.reportYear && { reportYear: dto.reportYear }),
        ...(dto.periodStart && { periodStart: new Date(dto.periodStart) }),
        ...(dto.periodEnd && { periodEnd: new Date(dto.periodEnd) }),
        ...(dto.controlMethod && { controlMethod: dto.controlMethod }),
        ...(dto.description !== undefined && { description: dto.description }),
      },
      include: {
        facility: {
          select: {
            name: true,
          },
        },
      },
    });

    return this.mapToResponseDto(report);
  }

  /**
   * Delete GHG Report
   */
  async remove(id: string): Promise<void> {
    const existing = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(id) },
    });

    if (!existing) {
      throw new NotFoundException('GHG Report not found');
    }

    await this.prisma.ghgReport.delete({
      where: { id: BigInt(id) },
    });
  }

  /**
   * Map Prisma model to Response DTO
   */
  private mapToResponseDto(report: any): GhgReportResponseDto {
    return {
      id: report.id.toString(),
      facilityId: report.facilityId.toString(),
      facilityName: report.facility?.name,
      reportYear: report.reportYear,
      periodStart: report.periodStart.toISOString().split('T')[0],
      periodEnd: report.periodEnd.toISOString().split('T')[0],
      controlMethod: report.controlMethod,
      description: report.description,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
    };
  }
}
