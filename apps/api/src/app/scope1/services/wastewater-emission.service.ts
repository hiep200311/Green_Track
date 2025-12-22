import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Decimal } from '@prisma/client/runtime/library';
import { Scope1EmissionCalculationService } from './emission-calculation.service';
import {
  CreateWastewaterEmissionDto,
  WastewaterEmissionResponseDto,
} from '../dto/wastewater-emission.dto';

@Injectable()
export class WastewaterEmissionService {
  constructor(
    private prisma: PrismaService,
    private calculationService: Scope1EmissionCalculationService,
  ) {}

  async create(
    dto: CreateWastewaterEmissionDto,
  ): Promise<WastewaterEmissionResponseDto> {
    // 1. Validate GHG Report exists
    const ghgReport = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(dto.ghgReportId) },
    });

    if (!ghgReport) {
      throw new NotFoundException('GHG Report not found');
    }

    // 2. Lookup wastewater factor (domestic type)
    const wastewaterFactor = await this.prisma.wastewaterFactor.findFirst({
      where: {
        wastewaterType: 'domestic',
        isActive: true,
      },
    });

    if (!wastewaterFactor) {
      throw new BadRequestException('Wastewater factor not found');
    }

    // 3. Calculate emissions
    const { wastewaterVolume, emissionCo2e } =
      this.calculationService.calculateWastewaterEmission(
        dto.workingDays,
        dto.employeeCount,
        wastewaterFactor.waterPerEmpDay,
        wastewaterFactor.efCo2ePerM3,
      );

    // 4. Save to database
    const record = await this.prisma.domesticWastewaterEmission.create({
      data: {
        ghgReportId: BigInt(dto.ghgReportId),
        wastewaterFactorId: wastewaterFactor.id,
        month: dto.month,
        workingDays: dto.workingDays,
        employeeCount: dto.employeeCount,
        dataSource: dto.dataSource,
        // Snapshot factors
        waterPerEmpDay: wastewaterFactor.waterPerEmpDay,
        efCo2ePerM3: wastewaterFactor.efCo2ePerM3,
        // Calculated results
        wastewaterVolume,
        emissionCo2e,
      },
    });

    return this.mapToResponseDto(record);
  }

  async findByReport(
    ghgReportId: string,
  ): Promise<WastewaterEmissionResponseDto[]> {
    const records = await this.prisma.domesticWastewaterEmission.findMany({
      where: { ghgReportId: BigInt(ghgReportId) },
      orderBy: [{ month: 'asc' }, { createdAt: 'desc' }],
    });

    return records.map(this.mapToResponseDto);
  }

  async getWastewaterFactors() {
    return this.prisma.wastewaterFactor.findMany({
      where: { isActive: true },
      orderBy: { wastewaterType: 'asc' },
    });
  }

  private mapToResponseDto(record: {
    id: bigint;
    ghgReportId: bigint;
    month: number;
    workingDays: number;
    employeeCount: number;
    dataSource: string | null;
    waterPerEmpDay: Decimal | null;
    efCo2ePerM3: Decimal | null;
    wastewaterVolume: Decimal | null;
    emissionCo2e: Decimal | null;
    createdAt: Date;
    updatedAt: Date;
  }): WastewaterEmissionResponseDto {
    return {
      id: record.id.toString(),
      ghgReportId: record.ghgReportId.toString(),
      month: record.month,
      workingDays: record.workingDays,
      employeeCount: record.employeeCount,
      dataSource: record.dataSource,
      waterPerEmpDay: record.waterPerEmpDay?.toString(),
      efCo2ePerM3: record.efCo2ePerM3?.toString(),
      wastewaterVolume: record.wastewaterVolume?.toString(),
      emissionCo2e: record.emissionCo2e?.toString(),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  async deleteByReport(ghgReportId: bigint) {
    return this.prisma.domesticWastewaterEmission.deleteMany({
      where: { ghgReportId },
    });
  }
}
