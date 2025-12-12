import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Scope1EmissionCalculationService } from './emission-calculation.service';
import { Decimal } from '@prisma/client/runtime/library';
import {
  CreateRefrigerantLeakageDto,
  RefrigerantLeakageResponseDto,
} from '../dto/refrigerant-leakage.dto';

@Injectable()
export class RefrigerantLeakageService {
  constructor(
    private prisma: PrismaService,
    private calculationService: Scope1EmissionCalculationService
  ) {}

  async create(dto: CreateRefrigerantLeakageDto): Promise<RefrigerantLeakageResponseDto> {
    // 1. Validate GHG Report exists
    const ghgReport = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(dto.ghgReportId) },
    });

    if (!ghgReport) {
      throw new NotFoundException('GHG Report not found');
    }

    // 2. Lookup refrigerant factor by type
    const refrigerantFactor = await this.prisma.refrigerantFactor.findFirst({
      where: {
        refrigerantType: dto.refrigerantType,
        isActive: true,
      },
    });

    if (!refrigerantFactor) {
      throw new BadRequestException(`Refrigerant factor for type "${dto.refrigerantType}" not found`);
    }

    // 3. Calculate emission
    const emissionCo2e = this.calculationService.calculateRefrigerantLeakage(
      new Decimal(dto.rechargeAmount),
      refrigerantFactor.gwp,
      refrigerantFactor.hscd
    );

    // 4. Save to database
    const record = await this.prisma.scope1RefrigerantLeakage.create({
      data: {
        ghgReportId: BigInt(dto.ghgReportId),
        refrigerantFactorId: refrigerantFactor.id,
        month: dto.month,
        sourceName: dto.sourceName,
        refrigerantType: dto.refrigerantType,
        rechargeAmount: dto.rechargeAmount,
        equipmentCount: dto.equipmentCount,
        dataSource: dto.dataSource,
        // Snapshot factors
        gwp: refrigerantFactor.gwp,
        hscd: refrigerantFactor.hscd,
        // Calculated result
        emissionCo2e,
      },
    });

    return this.mapToResponseDto(record);
  }

  async findByReport(ghgReportId: string): Promise<RefrigerantLeakageResponseDto[]> {
    const records = await this.prisma.scope1RefrigerantLeakage.findMany({
      where: { ghgReportId: BigInt(ghgReportId) },
      orderBy: [{ month: 'asc' }, { createdAt: 'desc' }],
    });

    return records.map(this.mapToResponseDto);
  }

  async getRefrigerantFactors() {
    return this.prisma.refrigerantFactor.findMany({
      where: { isActive: true },
      orderBy: { refrigerantType: 'asc' },
    });
  }

  private mapToResponseDto(record: any): RefrigerantLeakageResponseDto {
    return {
      id: record.id.toString(),
      ghgReportId: record.ghgReportId.toString(),
      month: record.month,
      sourceName: record.sourceName,
      refrigerantType: record.refrigerantType,
      rechargeAmount: record.rechargeAmount.toString(),
      equipmentCount: record.equipmentCount,
      dataSource: record.dataSource,
      gwp: record.gwp?.toString(),
      hscd: record.hscd?.toString(),
      emissionCo2e: record.emissionCo2e?.toString(),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  async deleteByReport(ghgReportId: bigint) {
    return this.prisma.scope1RefrigerantLeakage.deleteMany({
      where: { ghgReportId },
    });
  }
}
