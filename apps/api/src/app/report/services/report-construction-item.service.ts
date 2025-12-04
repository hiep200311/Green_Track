import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateReportConstructionItemDto,
  UpdateReportConstructionItemDto,
} from '@green-track/shared/dtos';

@Injectable()
export class ReportConstructionItemService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateReportConstructionItemDto) {
    return this.prisma.reportConstructionItem.create({
      data: {
        ghgReportId: dto.ghgReportId,
        sortOrder: dto.sortOrder,
        itemName: dto.itemName,
        areaM2: dto.areaM2,
        notes: dto.notes,
      },
    });
  }

  async findAllByReport(ghgReportId: bigint) {
    return this.prisma.reportConstructionItem.findMany({
      where: { ghgReportId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findOne(id: bigint) {
    return this.prisma.reportConstructionItem.findUnique({
      where: { id },
    });
  }

  async update(id: bigint, dto: UpdateReportConstructionItemDto) {
    return this.prisma.reportConstructionItem.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: bigint) {
    return this.prisma.reportConstructionItem.delete({
      where: { id },
    });
  }
}
