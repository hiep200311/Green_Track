import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateReportGeographicBoundaryDto,
  UpdateReportGeographicBoundaryDto,
} from '@green-track/shared/dtos';

@Injectable()
export class ReportGeographicBoundaryService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateReportGeographicBoundaryDto) {
    return this.prisma.reportGeographicBoundary.create({
      data: {
        ghgReportId: dto.ghgReportId,
        eastBoundary: dto.eastBoundary,
        westBoundary: dto.westBoundary,
        southBoundary: dto.southBoundary,
        northBoundary: dto.northBoundary,
      },
    });
  }

  async findByReport(ghgReportId: bigint) {
    return this.prisma.reportGeographicBoundary.findFirst({
      where: { ghgReportId },
    });
  }

  async findOne(id: bigint) {
    return this.prisma.reportGeographicBoundary.findUnique({
      where: { id },
    });
  }

  async update(id: bigint, dto: UpdateReportGeographicBoundaryDto) {
    return this.prisma.reportGeographicBoundary.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: bigint) {
    return this.prisma.reportGeographicBoundary.delete({
      where: { id },
    });
  }
}
