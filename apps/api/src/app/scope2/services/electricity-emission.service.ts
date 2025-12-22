import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Scope2EmissionCalculationService } from './scope2-emission-calculation.service';
import { Decimal } from '@prisma/client/runtime/library';
import {
  CreateElectricityEmissionDto,
  ElectricityEmissionResponseDto,
} from '../dto/electricity-emission.dto';

@Injectable()
export class ElectricityEmissionService {
  constructor(
    private prisma: PrismaService,
    private calculationService: Scope2EmissionCalculationService,
  ) {}

  async create(
    dto: CreateElectricityEmissionDto,
  ): Promise<ElectricityEmissionResponseDto> {
    // 1. Validate GHG Report exists
    const ghgReport = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(dto.ghgReportId) },
    });

    if (!ghgReport) {
      throw new NotFoundException('GHG Report not found');
    }

    // 2. Lookup electricity factor (latest active factor for VN)
    const electricityFactor =
      await this.prisma.electricityEmissionFactor.findFirst({
        where: {
          country: 'VN',
          isActive: true,
        },
        orderBy: {
          year: 'desc',
        },
      });

    if (!electricityFactor) {
      throw new BadRequestException('Electricity emission factor not found');
    }

    // 3. Calculate emission
    const emissionCo2e = this.calculationService.calculateElectricityEmission(
      new Decimal(dto.electricityAmount),
      electricityFactor.efCo2PerKwh,
      electricityFactor.unitType || 'kgCO2/kWh',
    );

    // 4. Save to database
    const record = await this.prisma.scope2ElectricityEmission.create({
      data: {
        ghgReportId: BigInt(dto.ghgReportId),
        electricityFactorId: electricityFactor.id,
        month: dto.month,
        electricityAmount: dto.electricityAmount,
        unit: dto.unit,
        dataSource: dto.dataSource,
        // Snapshot factor
        efCo2PerKwh: electricityFactor.efCo2PerKwh,
        // Calculated result
        emissionCo2e,
      },
    });

    return this.mapToResponseDto(record);
  }

  async findByReport(
    ghgReportId: string,
  ): Promise<ElectricityEmissionResponseDto[]> {
    const records = await this.prisma.scope2ElectricityEmission.findMany({
      where: { ghgReportId: BigInt(ghgReportId) },
      orderBy: [{ month: 'asc' }, { createdAt: 'desc' }],
    });

    return records.map(this.mapToResponseDto);
  }

  async getElectricityFactors() {
    return this.prisma.electricityEmissionFactor.findMany({
      where: { isActive: true },
      orderBy: [{ country: 'asc' }, { year: 'desc' }],
    });
  }

  private mapToResponseDto(record: {
    id: bigint;
    ghgReportId: bigint;
    month: number;
    electricityAmount: Decimal;
    unit: string;
    dataSource: string | null;
    efCo2PerKwh: Decimal | null;
    emissionCo2e: Decimal | null;
    createdAt: Date;
    updatedAt: Date;
  }): ElectricityEmissionResponseDto {
    return {
      id: record.id.toString(),
      ghgReportId: record.ghgReportId.toString(),
      month: record.month,
      electricityAmount: record.electricityAmount.toString(),
      unit: record.unit,
      dataSource: record.dataSource,
      efCo2PerKwh: record.efCo2PerKwh?.toString(),
      emissionCo2e: record.emissionCo2e?.toString(),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  async deleteByReport(ghgReportId: bigint) {
    return this.prisma.scope2ElectricityEmission.deleteMany({
      where: { ghgReportId },
    });
  }
}
