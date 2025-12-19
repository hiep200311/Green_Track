import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Decimal } from '@prisma/client/runtime/library';
import {
  CreateScope3IndirectEmissionDto,
  UpdateScope3IndirectEmissionDto,
  Scope3IndirectEmissionResponseDto,
  Scope3SummaryDto,
  SCOPE3_CATEGORY_LABELS,
  Scope3CategoryEnum,
} from '../dto/scope3-indirect-emission.dto';

@Injectable()
export class Scope3IndirectEmissionService {
  constructor(private prisma: PrismaService) {}

  async create(
    dto: CreateScope3IndirectEmissionDto,
  ): Promise<Scope3IndirectEmissionResponseDto> {
    // 1. Validate GHG Report exists
    const ghgReport = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(dto.ghgReportId) },
    });

    if (!ghgReport) {
      throw new NotFoundException('GHG Report not found');
    }

    // 2. Save to database
    const record = await this.prisma.scope3IndirectEmission.create({
      data: {
        ghgReportId: BigInt(dto.ghgReportId),
        category: dto.category,
        itemName: dto.itemName,
        emissionValue: new Decimal(dto.emissionValue),
        unit: dto.unit || 'tCO2e',
        dataSource: dto.dataSource,
      },
    });

    return this.mapToResponseDto(record);
  }

  async createBatch(
    dtos: CreateScope3IndirectEmissionDto[],
  ): Promise<Scope3IndirectEmissionResponseDto[]> {
    if (!dtos.length) return [];

    // Validate all GHG Reports exist
    const ghgReportId = dtos[0].ghgReportId;
    const ghgReport = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(ghgReportId) },
    });

    if (!ghgReport) {
      throw new NotFoundException('GHG Report not found');
    }

    // Create all records
    const records = await this.prisma.$transaction(
      dtos.map((dto) =>
        this.prisma.scope3IndirectEmission.create({
          data: {
            ghgReportId: BigInt(dto.ghgReportId),
            category: dto.category,
            itemName: dto.itemName,
            emissionValue: new Decimal(dto.emissionValue),
            unit: dto.unit || 'tCO2e',
            dataSource: dto.dataSource,
          },
        }),
      ),
    );

    return records.map(this.mapToResponseDto.bind(this));
  }

  async update(
    id: string,
    dto: UpdateScope3IndirectEmissionDto,
  ): Promise<Scope3IndirectEmissionResponseDto> {
    const existing = await this.prisma.scope3IndirectEmission.findUnique({
      where: { id: BigInt(id) },
    });

    if (!existing) {
      throw new NotFoundException('Scope3 emission record not found');
    }

    const updateData: Partial<typeof existing> = {};
    if (dto.category !== undefined) updateData.category = dto.category;
    if (dto.itemName !== undefined) updateData.itemName = dto.itemName;
    if (dto.emissionValue !== undefined)
      updateData.emissionValue = new Decimal(dto.emissionValue);
    if (dto.unit !== undefined) updateData.unit = dto.unit;
    if (dto.dataSource !== undefined) updateData.dataSource = dto.dataSource;

    const record = await this.prisma.scope3IndirectEmission.update({
      where: { id: BigInt(id) },
      data: updateData,
    });

    return this.mapToResponseDto(record);
  }

  async delete(id: string): Promise<void> {
    const existing = await this.prisma.scope3IndirectEmission.findUnique({
      where: { id: BigInt(id) },
    });

    if (!existing) {
      throw new NotFoundException('Scope3 emission record not found');
    }

    await this.prisma.scope3IndirectEmission.delete({
      where: { id: BigInt(id) },
    });
  }

  async deleteByReport(ghgReportId: string): Promise<void> {
    await this.prisma.scope3IndirectEmission.deleteMany({
      where: { ghgReportId: BigInt(ghgReportId) },
    });
  }

  async findById(id: string): Promise<Scope3IndirectEmissionResponseDto> {
    const record = await this.prisma.scope3IndirectEmission.findUnique({
      where: { id: BigInt(id) },
    });

    if (!record) {
      throw new NotFoundException('Scope3 emission record not found');
    }

    return this.mapToResponseDto(record);
  }

  async findByReport(
    ghgReportId: string,
  ): Promise<Scope3IndirectEmissionResponseDto[]> {
    const records = await this.prisma.scope3IndirectEmission.findMany({
      where: { ghgReportId: BigInt(ghgReportId) },
      orderBy: [{ category: 'asc' }, { createdAt: 'desc' }],
    });

    return records.map(this.mapToResponseDto.bind(this));
  }

  async getSummaryByReport(ghgReportId: string): Promise<Scope3SummaryDto> {
    const records = await this.prisma.scope3IndirectEmission.findMany({
      where: { ghgReportId: BigInt(ghgReportId) },
    });

    // Group by category
    const categoryMap = new Map<string, { total: Decimal; count: number }>();
    let totalEmission = new Decimal(0);

    for (const record of records) {
      const cat = record.category;
      if (!categoryMap.has(cat)) {
        categoryMap.set(cat, { total: new Decimal(0), count: 0 });
      }
      const group = categoryMap.get(cat);
      if (group) {
        group.total = group.total.add(record.emissionValue);
        group.count += 1;
      }
      totalEmission = totalEmission.add(record.emissionValue);
    }

    const byCategory = Array.from(categoryMap.entries()).map(
      ([category, data]) => ({
        category,
        categoryLabel:
          SCOPE3_CATEGORY_LABELS[category as Scope3CategoryEnum] || category,
        totalEmission: data.total.toString(),
        itemCount: data.count,
      }),
    );

    return {
      totalEmission: totalEmission.toString(),
      byCategory,
    };
  }

  private mapToResponseDto(record: {
    id: bigint;
    ghgReportId: bigint;
    category: string;
    itemName: string;
    emissionValue: Decimal;
    unit: string;
    dataSource: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): Scope3IndirectEmissionResponseDto {
    return {
      id: record.id.toString(),
      ghgReportId: record.ghgReportId.toString(),
      category: record.category,
      categoryLabel:
        SCOPE3_CATEGORY_LABELS[record.category as Scope3CategoryEnum] ||
        record.category,
      itemName: record.itemName,
      emissionValue: record.emissionValue.toString(),
      unit: record.unit,
      dataSource: record.dataSource,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
