import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface CreateGhgEmissionScopeDto {
  ghgReportId: bigint;
  scope: string;
  category: string;
  sourceName?: string;
  activityOrEquipment?: string;
  ghgEmitted: string;
  notes?: string;
}

export interface UpdateGhgEmissionScopeDto {
  scope?: string;
  category?: string;
  sourceName?: string;
  activityOrEquipment?: string;
  ghgEmitted?: string;
  notes?: string;
}

@Injectable()
export class GhgEmissionScopeService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateGhgEmissionScopeDto) {
    return this.prisma.ghgEmissionScope.create({
      data: {
        ghgReportId: dto.ghgReportId,
        scope: dto.scope,
        category: dto.category,
        sourceName: dto.sourceName,
        activityOrEquipment: dto.activityOrEquipment,
        ghgEmitted: dto.ghgEmitted,
        notes: dto.notes,
      },
    });
  }

  async createMany(dtos: CreateGhgEmissionScopeDto[]) {
    return this.prisma.ghgEmissionScope.createMany({
      data: dtos.map(dto => ({
        ghgReportId: dto.ghgReportId,
        scope: dto.scope,
        category: dto.category,
        sourceName: dto.sourceName,
        activityOrEquipment: dto.activityOrEquipment,
        ghgEmitted: dto.ghgEmitted,
        notes: dto.notes,
      })),
    });
  }

  async findAllByReport(ghgReportId: bigint) {
    return this.prisma.ghgEmissionScope.findMany({
      where: { ghgReportId },
      orderBy: [
        { scope: 'asc' },
        { category: 'asc' },
      ],
    });
  }

  async findOne(id: bigint) {
    return this.prisma.ghgEmissionScope.findUnique({
      where: { id },
    });
  }

  async update(id: bigint, dto: UpdateGhgEmissionScopeDto) {
    return this.prisma.ghgEmissionScope.update({
      where: { id },
      data: dto,
    });
  }

  async removeByReport(ghgReportId: bigint) {
    return this.prisma.ghgEmissionScope.deleteMany({
      where: { ghgReportId },
    });
  }

  async remove(id: bigint) {
    return this.prisma.ghgEmissionScope.delete({
      where: { id },
    });
  }
}
