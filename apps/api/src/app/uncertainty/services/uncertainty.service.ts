import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateReportUncertaintyItemDto,
  ReportUncertaintyItemDto,
  ReportUncertaintySummaryDto,
  CalculateUncertaintyResponseDto,
} from '@green-track/shared/dtos';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class UncertaintyService {
  constructor(private prisma: PrismaService) {}

  /**
   * Tính toán độ không chắc chắn cho 1 báo cáo GHG
   * Dựa trên dữ liệu Scope1 và Scope2 đã có trong database
   */
  async calculateUncertaintyForReport(
    ghgReportId: bigint
  ): Promise<CalculateUncertaintyResponseDto> {
    // 1. Xóa các uncertainty items cũ của báo cáo này (nếu có)
    await this.prisma.reportUncertaintyItem.deleteMany({
      where: { ghgReportId },
    });

    const items: CreateReportUncertaintyItemDto[] = [];

    // 2. Tính tổng emission CO2e của toàn bộ báo cáo
    const totalEmissionCo2e = await this.calculateTotalEmission(ghgReportId);

    // 3. Thu thập dữ liệu từ Scope1 Stationary Combustion
    const stationaryCombustions =
      await this.prisma.scope1StationaryCombustion.findMany({
        where: { ghgReportId },
        include: { fuelEmissionFactor: true },
      });

    for (const item of stationaryCombustions) {
      const sharePercentK = this.calculateSharePercent(
        item.emissionCo2e,
        totalEmissionCo2e
      );

      // Lấy M score từ data_source
      const mMethod = await this.getMMethodFromDataSource(item.dataSource);
      const fSource = await this.getFSourceFromCode(
        item.fuelEmissionFactor?.fSourceCode || 'country_adjusted'
      );

      if (mMethod && fSource) {
        const pScore = Math.sqrt(mMethod.mScore * fSource.fScore);
        const uScore = Math.abs(pScore * sharePercentK);

        items.push({
          ghgReportId: ghgReportId.toString(),
          mMethodId: mMethod.id.toString(),
          fSourceId: fSource.id.toString(),
          fuelName: item.fuelEmissionFactor.fuelType,
          emissionCategory: item.fuelEmissionFactor.combustionType === 'stationary' 
            ? 'stationary-combustion' 
            : 'mobile-combustion',
          statisticalMethod: item.dataSource || '',
          emissionFactorSource: item.fuelEmissionFactor?.source || '',
          mScore: mMethod.mScore,
          fScore: fSource.fScore,
          pScore,
          sharePercentK,
          uScore,
        });
      }
    }

    // 4. Thu thập dữ liệu từ Scope1 Mobile Combustion
    const mobileCombustions =
      await this.prisma.scope1MobileCombustion.findMany({
        where: { ghgReportId },
        include: { fuelEmissionFactor: true },
      });

    for (const item of mobileCombustions) {
      const sharePercentK = this.calculateSharePercent(
        item.emissionCo2e,
        totalEmissionCo2e
      );

      const mMethod = await this.getMMethodFromDataSource(item.dataSource);
      const fSource = await this.getFSourceFromCode(
        item.fuelEmissionFactor?.fSourceCode || 'country_adjusted'
      );

      if (mMethod && fSource) {
        const pScore = Math.sqrt(mMethod.mScore * fSource.fScore);
        const uScore = Math.abs(pScore * sharePercentK);

        items.push({
          ghgReportId: ghgReportId.toString(),
          mMethodId: mMethod.id.toString(),
          fSourceId: fSource.id.toString(),
          fuelName: item.fuelEmissionFactor.fuelType,
          emissionCategory: item.fuelEmissionFactor.combustionType === 'stationary' 
            ? 'stationary-combustion' 
            : 'mobile-combustion',
          statisticalMethod: item.dataSource || '',
          emissionFactorSource: item.fuelEmissionFactor?.source || '',
          mScore: mMethod.mScore,
          fScore: fSource.fScore,
          pScore,
          sharePercentK,
          uScore,
        });
      }
    }

    // 5. Thu thập dữ liệu từ Scope1 Refrigerant Leakage
    const refrigerantLeakages =
      await this.prisma.scope1RefrigerantLeakage.findMany({
        where: { ghgReportId },
        include: { refrigerantFactor: true },
      });

    for (const item of refrigerantLeakages) {
      const sharePercentK = this.calculateSharePercent(
        item.emissionCo2e,
        totalEmissionCo2e
      );

      const mMethod = await this.getMMethodFromDataSource(item.dataSource);
      const fSource = await this.getFSourceFromCode(
        item.refrigerantFactor?.fSourceCode || 'country_adjusted'
      );

      if (mMethod && fSource) {
        const pScore = Math.sqrt(mMethod.mScore * fSource.fScore);
        const uScore = Math.abs(pScore * sharePercentK);

        items.push({
          ghgReportId: ghgReportId.toString(),
          mMethodId: mMethod.id.toString(),
          fSourceId: fSource.id.toString(),
          fuelName: item.refrigerantType,
          emissionCategory: 'refrigerant-leakage',
          statisticalMethod: item.dataSource || '',
          emissionFactorSource: item.refrigerantFactor?.source || '',
          mScore: mMethod.mScore,
          fScore: fSource.fScore,
          pScore,
          sharePercentK,
          uScore,
        });
      }
    }

    // 6. Thu thập dữ liệu từ Domestic Wastewater
    const wastewaterEmissions =
      await this.prisma.domesticWastewaterEmission.findMany({
        where: { ghgReportId },
        include: { wastewaterFactor: true },
      });

    for (const item of wastewaterEmissions) {
      const sharePercentK = this.calculateSharePercent(
        item.emissionCo2e,
        totalEmissionCo2e
      );

      const mMethod = await this.getMMethodFromDataSource(item.dataSource);
      const fSource = await this.getFSourceFromCode(
        item.wastewaterFactor?.fSourceCode || 'country_adjusted'
      );

      if (mMethod && fSource) {
        const pScore = Math.sqrt(mMethod.mScore * fSource.fScore);
        const uScore = Math.abs(pScore * sharePercentK);

        items.push({
          ghgReportId: ghgReportId.toString(),
          mMethodId: mMethod.id.toString(),
          fSourceId: fSource.id.toString(),
          fuelName: 'Nước thải sinh hoạt',
          emissionCategory: 'wastewater',
          statisticalMethod: item.dataSource || '',
          emissionFactorSource: item.wastewaterFactor?.source || '',
          mScore: mMethod.mScore,
          fScore: fSource.fScore,
          pScore,
          sharePercentK,
          uScore,
        });
      }
    }

    // 7. Thu thập dữ liệu từ Scope2 Electricity
    const electricityEmissions =
      await this.prisma.scope2ElectricityEmission.findMany({
        where: { ghgReportId },
        include: { electricityFactor: true },
      });

    for (const item of electricityEmissions) {
      const sharePercentK = this.calculateSharePercent(
        item.emissionCo2e,
        totalEmissionCo2e
      );

      const mMethod = await this.getMMethodFromDataSource(item.dataSource);
      const fSource = await this.getFSourceFromCode(
        item.electricityFactor?.fSourceCode || 'country_adjusted'
      );

      if (mMethod && fSource) {
        const pScore = Math.sqrt(mMethod.mScore * fSource.fScore);
        const uScore = Math.abs(pScore * sharePercentK);

        items.push({
          ghgReportId: ghgReportId.toString(),
          mMethodId: mMethod.id.toString(),
          fSourceId: fSource.id.toString(),
          fuelName: 'Điện',
          emissionCategory: 'electricity',
          statisticalMethod: item.dataSource || '',
          emissionFactorSource: item.electricityFactor?.source || '',
          mScore: mMethod.mScore,
          fScore: fSource.fScore,
          pScore,
          sharePercentK,
          uScore,
        });
      }
    }

    // 8. Lưu tất cả uncertainty items vào database
    const createdItems = await Promise.all(
      items.map((item) =>
        this.prisma.reportUncertaintyItem.create({
          data: {
            ghgReportId: BigInt(item.ghgReportId),
            mMethodId: BigInt(item.mMethodId),
            fSourceId: BigInt(item.fSourceId),
            fuelName: item.fuelName,
            emissionCategory: item.emissionCategory,
            statisticalMethod: item.statisticalMethod,
            emissionFactorSource: item.emissionFactorSource,
            mScore: item.mScore,
            fScore: item.fScore,
            pScore: item.pScore,
            sharePercentK: item.sharePercentK,
            uScore: item.uScore,
          },
        })
      )
    );

    // 9. Tính tổng U score
    const totalUScore = createdItems.reduce(
      (sum, item) => sum + Number(item.uScore),
      0
    );

    // 10. Xác định uncertainty level
    const level = await this.determineUncertaintyLevel(totalUScore);

    return {
      success: true,
      ghgReportId: ghgReportId.toString(),
      totalItems: createdItems.length,
      totalUScore,
      uncertaintyLevel: level.level,
      uncertaintyDescription: level.descriptionVi,
      items: createdItems.map((item) => this.mapToDto(item)),
    };
  }

  /**
   * Lấy tổng hợp uncertainty cho 1 báo cáo
   */
  async getUncertaintySummary(
    ghgReportId: bigint
  ): Promise<ReportUncertaintySummaryDto> {
    const items = await this.prisma.reportUncertaintyItem.findMany({
      where: { ghgReportId },
      orderBy: { uScore: 'desc' },
    });

    const totalUScore = items.reduce(
      (sum, item) => sum + Number(item.uScore),
      0
    );
    const level = await this.determineUncertaintyLevel(totalUScore);

    return {
      ghgReportId: ghgReportId.toString(),
      totalItems: items.length,
      totalUScore,
      uncertaintyLevel: level.level,
      uncertaintyDescription: level.descriptionVi,
      items: items.map((item) => this.mapToDto(item)),
    };
  }

  // ==========================================
  // HELPER METHODS
  // ==========================================

  /**
   * Tính tổng emission CO2e của báo cáo
   */
  private async calculateTotalEmission(ghgReportId: bigint): Promise<number> {
    const [
      stationaryTotal,
      mobileTotal,
      refrigerantTotal,
      wastewaterTotal,
      electricityTotal,
    ] = await Promise.all([
      this.prisma.scope1StationaryCombustion.aggregate({
        where: { ghgReportId },
        _sum: { emissionCo2e: true },
      }),
      this.prisma.scope1MobileCombustion.aggregate({
        where: { ghgReportId },
        _sum: { emissionCo2e: true },
      }),
      this.prisma.scope1RefrigerantLeakage.aggregate({
        where: { ghgReportId },
        _sum: { emissionCo2e: true },
      }),
      this.prisma.domesticWastewaterEmission.aggregate({
        where: { ghgReportId },
        _sum: { emissionCo2e: true },
      }),
      this.prisma.scope2ElectricityEmission.aggregate({
        where: { ghgReportId },
        _sum: { emissionCo2e: true },
      }),
    ]);

    return (
      Number(stationaryTotal._sum.emissionCo2e || 0) +
      Number(mobileTotal._sum.emissionCo2e || 0) +
      Number(refrigerantTotal._sum.emissionCo2e || 0) +
      Number(wastewaterTotal._sum.emissionCo2e || 0) +
      Number(electricityTotal._sum.emissionCo2e || 0)
    );
  }

  /**
   * Tính tỷ lệ % K của hạng mục
   */
  private calculateSharePercent(
    itemEmission: Decimal | null,
    totalEmission: number
  ): number {
    if (!itemEmission || totalEmission === 0) return 0;
    return (Number(itemEmission) / totalEmission) * 100;
  }

  /**
   * Map data_source sang M method
   */
  private async getMMethodFromDataSource(dataSource: string | null) {
    if (!dataSource) return null;

    const lowerSource = dataSource.toLowerCase();

    if (lowerSource.includes('đo liên tục') || lowerSource.includes('continuous')) {
      return this.prisma.uncertaintyMMethod.findFirst({
        where: { code: 'continuous_meter' },
      });
    }

    if (lowerSource.includes('đếm') || lowerSource.includes('meter') || lowerSource.includes('test')) {
      return this.prisma.uncertaintyMMethod.findFirst({
        where: { code: 'meter_reading' },
      });
    }

    if (lowerSource.includes('hóa đơn') || lowerSource.includes('billing') || lowerSource.includes('ghi chép')) {
      return this.prisma.uncertaintyMMethod.findFirst({
        where: { code: 'billing' },
      });
    }

    // Mặc định: ước lượng
    return this.prisma.uncertaintyMMethod.findFirst({
      where: { code: 'estimate' },
    });
  }

  /**
   * Lấy F source từ code
   */
  private async getFSourceFromCode(code: string) {
    return this.prisma.uncertaintyFSource.findFirst({
      where: { code },
    });
  }

  /**
   * Xác định mức độ uncertainty dựa trên total U score
   */
  private async determineUncertaintyLevel(totalUScore: number) {
    const levels = await this.prisma.uncertaintyLevel.findMany({
      orderBy: { level: 'asc' },
    });

    for (const level of levels) {
      const min = Number(level.uMin);
      const max = level.uMax ? Number(level.uMax) : Infinity;

      if (totalUScore >= min && totalUScore < max) {
        return level;
      }
    }

    // Fallback: level 4 (worst)
    return levels[levels.length - 1];
  }

  /**
   * Map Prisma entity to DTO
   */
  private mapToDto(item: any): ReportUncertaintyItemDto {
    return {
      id: item.id.toString(),
      ghgReportId: item.ghgReportId.toString(),
      mMethodId: item.mMethodId.toString(),
      fSourceId: item.fSourceId.toString(),
      fuelName: item.fuelName,
      emissionCategory: item.emissionCategory,
      statisticalMethod: item.statisticalMethod,
      emissionFactorSource: item.emissionFactorSource,
      mScore: item.mScore,
      fScore: item.fScore,
      pScore: Number(item.pScore),
      sharePercentK: Number(item.sharePercentK),
      uScore: Number(item.uScore),
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    };
  }

  // ==========================================
  // CRUD FOR M METHODS, F SOURCES, LEVELS
  // ==========================================

  async getAllMMethods() {
    return this.prisma.uncertaintyMMethod.findMany({
      orderBy: { mScore: 'asc' },
    });
  }

  async getAllFSources() {
    return this.prisma.uncertaintyFSource.findMany({
      orderBy: { fScore: 'asc' },
    });
  }

  async getAllUncertaintyLevels() {
    return this.prisma.uncertaintyLevel.findMany({
      orderBy: { level: 'asc' },
    });
  }
}
