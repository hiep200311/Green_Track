import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateReportScaleDto,
  UpdateReportScaleDto,
} from '@green-track/shared/dtos';

@Injectable()
export class ReportScaleService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateReportScaleDto) {
    return this.prisma.reportScale.create({
      data: {
        ghgReportId: dto.ghgReportId,
        facilityAreaM2: dto.facilityAreaM2,
        boundaryMethod: dto.boundaryMethod,
        projectLocation: dto.projectLocation,
        emissionBoundaryDesc: dto.emissionBoundaryDesc,
        laborCount: dto.laborCount,
        designCapacity: dto.designCapacity,
        initialCharterCapital: dto.initialCharterCapital,
      },
    });
  }

  async findByReport(ghgReportId: bigint) {
    return this.prisma.reportScale.findUnique({
      where: { ghgReportId },
    });
  }

  async findOne(id: bigint) {
    return this.prisma.reportScale.findUnique({
      where: { id },
    });
  }

  async update(id: bigint, dto: UpdateReportScaleDto) {
    return this.prisma.reportScale.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: bigint) {
    return this.prisma.reportScale.delete({
      where: { id },
    });
  }
}
