import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateStationaryCombustionDto } from '../dto/create-stationary-combustion.dto';
import { CreateMobileCombustionDto } from '../dto/create-mobile-combustion.dto';
import { CombustionResponseDto } from '../dto/combustion-response.dto';
import { Scope1EmissionCalculationService } from './emission-calculation.service';

@Injectable()
export class Scope1Service {
  constructor(
    private prisma: PrismaService,
    private calculationService: Scope1EmissionCalculationService
  ) {}

  /**
   * Tạo bản ghi Scope 1 - Stationary Combustion
   * FE gửi: ghgReportId, fuelEmissionFactorId, amount, unit, dataSource
   * BE trả về: tất cả các trường bao gồm hệ số và kết quả tính toán
   */
  async createStationaryCombustion(
    dto: CreateStationaryCombustionDto
  ): Promise<CombustionResponseDto> {
    // 1. Kiểm tra GHG Report có tồn tại không
    const ghgReport = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(dto.ghgReportId) },
    });

    if (!ghgReport) {
      throw new NotFoundException(`Không tìm thấy GHG Report với ID ${dto.ghgReportId}`);
    }

    // 2. Lấy hệ số phát thải từ DB
    const emissionFactor = await this.prisma.fuelEmissionFactor.findUnique({
      where: { 
        id: BigInt(dto.fuelEmissionFactorId),
      },
    });

    if (!emissionFactor) {
      throw new NotFoundException(
        `Không tìm thấy hệ số phát thải với ID ${dto.fuelEmissionFactorId}`
      );
    }

    // 3. Validate combustion type
    if (emissionFactor.combustionType !== 'stationary') {
      throw new BadRequestException(
        `Hệ số phát thải ID ${dto.fuelEmissionFactorId} không phải loại stationary`
      );
    }

    // 4. Validate unit
    if (emissionFactor.defaultUnit !== dto.unit) {
      throw new BadRequestException(
        `Đơn vị không khớp. Hệ số yêu cầu đơn vị "${emissionFactor.defaultUnit}", nhưng nhận được "${dto.unit}"`
      );
    }

    // 5. Validate emission factor is active
    if (!emissionFactor.isActive) {
      throw new BadRequestException(
        `Hệ số phát thải "${emissionFactor.fuelType}" hiện không khả dụng`
      );
    }

    // 6. Tính toán phát thải
    const calculation = this.calculationService.calculateEmissions(dto.amount, {
      density: Number(emissionFactor.density),
      nvc: Number(emissionFactor.nvc),
      efCo2: Number(emissionFactor.efCo2),
      efCh4: Number(emissionFactor.efCh4),
      efN2o: Number(emissionFactor.efN2o),
      gwpCh4: Number(emissionFactor.gwpCh4),
      gwpN2o: Number(emissionFactor.gwpN2o),
    });

    // 7. Lưu vào database (snapshot hệ số)
    const record = await this.prisma.scope1StationaryCombustion.create({
      data: {
        ghgReportId: BigInt(dto.ghgReportId),
        fuelEmissionFactorId: BigInt(dto.fuelEmissionFactorId),
        amount: dto.amount,
        unit: dto.unit,
        dataSource: dto.dataSource,
        density: calculation.density,
        nvc: calculation.nvc,
        efCo2: calculation.efCo2,
        efCh4: calculation.efCh4,
        efN2o: calculation.efN2o,
        gwpCh4: calculation.gwpCh4,
        gwpN2o: calculation.gwpN2o,
        mass: calculation.mass,
        energyConsumed: calculation.energyConsumed,
        emissionCo2: calculation.emissionCo2,
        emissionCh4: calculation.emissionCh4,
        emissionN2o: calculation.emissionN2o,
        emissionCo2e: calculation.emissionCo2e,
      },
      include: {
        fuelEmissionFactor: true,
      },
    });

    // 8. Trả về response đầy đủ
    return this.mapToResponseDto(record);
  }

  /**
   * Tạo bản ghi Scope 1 - Mobile Combustion
   */
  async createMobileCombustion(
    dto: CreateMobileCombustionDto
  ): Promise<CombustionResponseDto> {
    // 1. Kiểm tra GHG Report
    const ghgReport = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(dto.ghgReportId) },
    });

    if (!ghgReport) {
      throw new NotFoundException(`Không tìm thấy GHG Report với ID ${dto.ghgReportId}`);
    }

    // 2. Lấy hệ số phát thải từ DB
    const emissionFactor = await this.prisma.fuelEmissionFactor.findUnique({
      where: { id: BigInt(dto.fuelEmissionFactorId) },
    });

    if (!emissionFactor) {
      throw new NotFoundException(
        `Không tìm thấy hệ số phát thải với ID ${dto.fuelEmissionFactorId}`
      );
    }

    // 3. Validate combustion type
    if (emissionFactor.combustionType !== 'mobile') {
      throw new BadRequestException(
        `Hệ số phát thải ID ${dto.fuelEmissionFactorId} không phải loại mobile`
      );
    }

    // 4. Validate unit
    if (emissionFactor.defaultUnit !== dto.unit) {
      throw new BadRequestException(
        `Đơn vị không khớp. Hệ số yêu cầu đơn vị "${emissionFactor.defaultUnit}", nhưng nhận được "${dto.unit}"`
      );
    }

    // 5. Validate active
    if (!emissionFactor.isActive) {
      throw new BadRequestException(
        `Hệ số phát thải "${emissionFactor.fuelType}" hiện không khả dụng`
      );
    }

    // 6. Tính toán
    const calculation = this.calculationService.calculateEmissions(dto.amount, {
      density: Number(emissionFactor.density),
      nvc: Number(emissionFactor.nvc),
      efCo2: Number(emissionFactor.efCo2),
      efCh4: Number(emissionFactor.efCh4),
      efN2o: Number(emissionFactor.efN2o),
      gwpCh4: Number(emissionFactor.gwpCh4),
      gwpN2o: Number(emissionFactor.gwpN2o),
    });

    // 7. Lưu DB
    const record = await this.prisma.scope1MobileCombustion.create({
      data: {
        ghgReportId: BigInt(dto.ghgReportId),
        fuelEmissionFactorId: BigInt(dto.fuelEmissionFactorId),
        amount: dto.amount,
        unit: dto.unit,
        dataSource: dto.dataSource,
        density: calculation.density,
        nvc: calculation.nvc,
        efCo2: calculation.efCo2,
        efCh4: calculation.efCh4,
        efN2o: calculation.efN2o,
        gwpCh4: calculation.gwpCh4,
        gwpN2o: calculation.gwpN2o,
        mass: calculation.mass,
        energyConsumed: calculation.energyConsumed,
        emissionCo2: calculation.emissionCo2,
        emissionCh4: calculation.emissionCh4,
        emissionN2o: calculation.emissionN2o,
        emissionCo2e: calculation.emissionCo2e,
      },
      include: {
        fuelEmissionFactor: true,
      },
    });

    return this.mapToResponseDto(record);
  }

  /**
   * Lấy tất cả bản ghi Stationary Combustion của một GHG Report
   */
  async getStationaryCombustionsByReport(ghgReportId: number): Promise<CombustionResponseDto[]> {
    const records = await this.prisma.scope1StationaryCombustion.findMany({
      where: { ghgReportId: BigInt(ghgReportId) },
      include: { fuelEmissionFactor: true },
      orderBy: { createdAt: 'desc' },
    });

    return records.map(record => this.mapToResponseDto(record));
  }

  /**
   * Lấy tất cả bản ghi Mobile Combustion của một GHG Report
   */
  async getMobileCombustionsByReport(ghgReportId: number): Promise<CombustionResponseDto[]> {
    const records = await this.prisma.scope1MobileCombustion.findMany({
      where: { ghgReportId: BigInt(ghgReportId) },
      include: { fuelEmissionFactor: true },
      orderBy: { createdAt: 'desc' },
    });

    return records.map(record => this.mapToResponseDto(record));
  }

  /**
   * Lấy danh sách hệ số phát thải (cho FE dropdown)
   */
  async getEmissionFactors(combustionType?: 'stationary' | 'mobile') {
    return this.prisma.fuelEmissionFactor.findMany({
      where: {
        isActive: true,
        ...(combustionType && { combustionType }),
      },
      orderBy: { fuelType: 'asc' },
    });
  }

  /**
   * Map Prisma model sang Response DTO
   */
  private mapToResponseDto(record: any): CombustionResponseDto {
    return {
      id: Number(record.id),
      ghgReportId: Number(record.ghgReportId),
      fuelEmissionFactorId: Number(record.fuelEmissionFactorId),
      amount: Number(record.amount),
      unit: record.unit,
      dataSource: record.dataSource,
      density: Number(record.density),
      nvc: Number(record.nvc),
      efCo2: Number(record.efCo2),
      efCh4: Number(record.efCh4),
      efN2o: Number(record.efN2o),
      gwpCh4: Number(record.gwpCh4),
      gwpN2o: Number(record.gwpN2o),
      mass: Number(record.mass),
      energyConsumed: Number(record.energyConsumed),
      emissionCo2: Number(record.emissionCo2),
      emissionCh4: Number(record.emissionCh4),
      emissionN2o: Number(record.emissionN2o),
      emissionCo2e: Number(record.emissionCo2e),
      fuelType: record.fuelEmissionFactor?.fuelType,
      combustionType: record.fuelEmissionFactor?.combustionType,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  /**
   * Delete all Stationary Combustion records for a GHG Report
   */
  async deleteStationaryCombustionsByReport(ghgReportId: number) {
    return this.prisma.scope1StationaryCombustion.deleteMany({
      where: { ghgReportId: BigInt(ghgReportId) },
    });
  }

  /**
   * Delete all Mobile Combustion records for a GHG Report
   */
  async deleteMobileCombustionsByReport(ghgReportId: number) {
    return this.prisma.scope1MobileCombustion.deleteMany({
      where: { ghgReportId: BigInt(ghgReportId) },
    });
  }
}
