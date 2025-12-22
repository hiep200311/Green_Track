import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ReportUncertaintyItem } from '@prisma/client';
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
   * Dựa trên dữ liệu Scope1, Scope2, Scope3 đã có trong database
   */
  async calculateUncertaintyForReport(
    ghgReportId: bigint,
  ): Promise<CalculateUncertaintyResponseDto> {
    // 1. Xóa các uncertainty items cũ của báo cáo này (nếu có)
    await this.prisma.reportUncertaintyItem.deleteMany({
      where: { ghgReportId },
    });

    const items: CreateReportUncertaintyItemDto[] = [];

    // 2. Tính tổng emission CO2e của toàn bộ báo cáo
    const totalEmissionCo2e = await this.calculateTotalEmission(ghgReportId);

    if (totalEmissionCo2e === 0) {
      return {
        success: true,
        ghgReportId: ghgReportId.toString(),
        totalItems: 0,
        totalUScore: 0,
        uncertaintyLevel: 1,
        uncertaintyDescription: 'Rất tốt',
        items: [],
      };
    }

    // 3. Thu thập và aggregate dữ liệu từ Scope1 Stationary Combustion (group by fuelType)
    const stationaryCombustions =
      await this.prisma.scope1StationaryCombustion.findMany({
        where: { ghgReportId },
        include: { fuelEmissionFactor: true },
      });

    const stationaryByFuel = new Map<
      string,
      {
        totalEmission: number;
        fuelName: string;
        dataSource: string;
        fSourceCode: string;
        source: string;
      }
    >();

    for (const item of stationaryCombustions) {
      const fuelType = item.fuelEmissionFactor?.fuelType || 'Không xác định';
      const emission = Number(item.emissionCo2e || 0);

      if (!stationaryByFuel.has(fuelType)) {
        stationaryByFuel.set(fuelType, {
          totalEmission: 0,
          fuelName: fuelType,
          dataSource: item.dataSource || '',
          fSourceCode:
            item.fuelEmissionFactor?.fSourceCode || 'country_adjusted',
          source: item.fuelEmissionFactor?.source || '',
        });
      }

      const current = stationaryByFuel.get(fuelType) as {
        totalEmission: number;
        fuelName: string;
        dataSource: string;
        fSourceCode: string;
        source: string;
      };
      current.totalEmission += emission;
    }

    for (const [, data] of stationaryByFuel) {
      const sharePercentK = (data.totalEmission / totalEmissionCo2e) * 100;

      const mMethod = await this.getMMethodFromDataSource(data.dataSource);
      const fSource = await this.getFSourceFromCode(data.fSourceCode);

      if (mMethod && fSource) {
        const pScore = Math.sqrt(mMethod.mScore * fSource.fScore);
        // U = |P × K| với K là thập phân (chia 100)
        const kDecimal = sharePercentK / 100;
        const uScore = Math.abs(pScore * kDecimal);

        items.push({
          ghgReportId: ghgReportId.toString(),
          mMethodId: mMethod.id.toString(),
          fSourceId: fSource.id.toString(),
          fuelName: data.fuelName,
          emissionCategory: 'stationary-combustion',
          statisticalMethod: data.dataSource,
          emissionFactorSource: data.source,
          mScore: mMethod.mScore,
          fScore: fSource.fScore,
          pScore,
          sharePercentK,
          uScore,
        });
      }
    }

    // 4. Thu thập và aggregate dữ liệu từ Scope1 Mobile Combustion (group by fuelType)
    const mobileCombustions = await this.prisma.scope1MobileCombustion.findMany(
      {
        where: { ghgReportId },
        include: { fuelEmissionFactor: true },
      },
    );

    const mobileByFuel = new Map<
      string,
      {
        totalEmission: number;
        fuelName: string;
        dataSource: string;
        fSourceCode: string;
        source: string;
      }
    >();

    for (const item of mobileCombustions) {
      const fuelType = item.fuelEmissionFactor?.fuelType || 'Không xác định';
      const emission = Number(item.emissionCo2e || 0);

      if (!mobileByFuel.has(fuelType)) {
        mobileByFuel.set(fuelType, {
          totalEmission: 0,
          fuelName: fuelType,
          dataSource: item.dataSource || '',
          fSourceCode:
            item.fuelEmissionFactor?.fSourceCode || 'country_adjusted',
          source: item.fuelEmissionFactor?.source || '',
        });
      }

      const current = mobileByFuel.get(fuelType) as {
        totalEmission: number;
        fuelName: string;
        dataSource: string;
        fSourceCode: string;
        source: string;
      };
      current.totalEmission += emission;
    }

    for (const [, data] of mobileByFuel) {
      const sharePercentK = (data.totalEmission / totalEmissionCo2e) * 100;

      const mMethod = await this.getMMethodFromDataSource(data.dataSource);
      const fSource = await this.getFSourceFromCode(data.fSourceCode);

      if (mMethod && fSource) {
        const pScore = Math.sqrt(mMethod.mScore * fSource.fScore);
        // U = |P × K| với K là thập phân (chia 100)
        const kDecimal = sharePercentK / 100;
        const uScore = Math.abs(pScore * kDecimal);

        items.push({
          ghgReportId: ghgReportId.toString(),
          mMethodId: mMethod.id.toString(),
          fSourceId: fSource.id.toString(),
          fuelName: data.fuelName,
          emissionCategory: 'mobile-combustion',
          statisticalMethod: data.dataSource,
          emissionFactorSource: data.source,
          mScore: mMethod.mScore,
          fScore: fSource.fScore,
          pScore,
          sharePercentK,
          uScore,
        });
      }
    }

    // 5. Thu thập và aggregate dữ liệu từ Scope1 Refrigerant Leakage (group by refrigerantType)
    const refrigerantLeakages =
      await this.prisma.scope1RefrigerantLeakage.findMany({
        where: { ghgReportId },
        include: { refrigerantFactor: true },
      });

    const refrigerantByType = new Map<
      string,
      {
        totalEmission: number;
        refrigerantType: string;
        dataSource: string;
        fSourceCode: string;
        source: string;
      }
    >();

    for (const item of refrigerantLeakages) {
      const refrigerantType = item.refrigerantType;
      const emission = Number(item.emissionCo2e || 0);

      if (!refrigerantByType.has(refrigerantType)) {
        refrigerantByType.set(refrigerantType, {
          totalEmission: 0,
          refrigerantType: refrigerantType,
          dataSource: item.dataSource || '',
          fSourceCode:
            item.refrigerantFactor?.fSourceCode || 'country_adjusted',
          source: item.refrigerantFactor?.source || '',
        });
      }

      const current = refrigerantByType.get(refrigerantType) as {
        totalEmission: number;
        refrigerantType: string;
        dataSource: string;
        fSourceCode: string;
        source: string;
      };
      current.totalEmission += emission;
    }

    for (const [, data] of refrigerantByType) {
      const sharePercentK = (data.totalEmission / totalEmissionCo2e) * 100;

      const mMethod = await this.getMMethodFromDataSource(data.dataSource);
      const fSource = await this.getFSourceFromCode(data.fSourceCode);

      if (mMethod && fSource) {
        const pScore = Math.sqrt(mMethod.mScore * fSource.fScore);
        // U = |P × K| với K là thập phân (chia 100)
        const kDecimal = sharePercentK / 100;
        const uScore = Math.abs(pScore * kDecimal);

        items.push({
          ghgReportId: ghgReportId.toString(),
          mMethodId: mMethod.id.toString(),
          fSourceId: fSource.id.toString(),
          fuelName: data.refrigerantType,
          emissionCategory: 'refrigerant-leakage',
          statisticalMethod: data.dataSource,
          emissionFactorSource: data.source,
          mScore: mMethod.mScore,
          fScore: fSource.fScore,
          pScore,
          sharePercentK,
          uScore,
        });
      }
    }

    // 6. Thu thập và aggregate dữ liệu từ Domestic Wastewater (sum all months into 1 row)
    const wastewaterEmissions =
      await this.prisma.domesticWastewaterEmission.findMany({
        where: { ghgReportId },
        include: { wastewaterFactor: true },
      });

    if (wastewaterEmissions.length > 0) {
      const totalWastewaterEmission = wastewaterEmissions.reduce(
        (sum, item) => sum + Number(item.emissionCo2e || 0),
        0,
      );

      if (totalWastewaterEmission > 0) {
        const firstItem = wastewaterEmissions[0];
        const sharePercentK =
          (totalWastewaterEmission / totalEmissionCo2e) * 100;

        const mMethod = await this.getMMethodFromDataSource(
          firstItem.dataSource,
        );
        const fSource = await this.getFSourceFromCode(
          firstItem.wastewaterFactor?.fSourceCode || 'country_adjusted',
        );

        if (mMethod && fSource) {
          const pScore = Math.sqrt(mMethod.mScore * fSource.fScore);
          // U = |P × K| với K là thập phân (chia 100)
          const kDecimal = sharePercentK / 100;
          const uScore = Math.abs(pScore * kDecimal);

          items.push({
            ghgReportId: ghgReportId.toString(),
            mMethodId: mMethod.id.toString(),
            fSourceId: fSource.id.toString(),
            fuelName: 'Nước thải sinh hoạt',
            emissionCategory: 'wastewater',
            statisticalMethod: firstItem.dataSource || '',
            emissionFactorSource: firstItem.wastewaterFactor?.source || '',
            mScore: mMethod.mScore,
            fScore: fSource.fScore,
            pScore,
            sharePercentK,
            uScore,
          });
        }
      }
    }

    // 7. Thu thập và aggregate dữ liệu từ Scope2 Electricity (sum all months into 1 row)
    const electricityEmissions =
      await this.prisma.scope2ElectricityEmission.findMany({
        where: { ghgReportId },
        include: { electricityFactor: true },
      });

    if (electricityEmissions.length > 0) {
      const totalElectricityEmission = electricityEmissions.reduce(
        (sum, item) => sum + Number(item.emissionCo2e || 0),
        0,
      );

      if (totalElectricityEmission > 0) {
        const firstItem = electricityEmissions[0];
        const sharePercentK =
          (totalElectricityEmission / totalEmissionCo2e) * 100;

        const mMethod = await this.getMMethodFromDataSource(
          firstItem.dataSource,
        );
        const fSource = await this.getFSourceFromCode(
          firstItem.electricityFactor?.fSourceCode || 'country_adjusted',
        );

        if (mMethod && fSource) {
          const pScore = Math.sqrt(mMethod.mScore * fSource.fScore);
          // U = |P × K| với K là thập phân (chia 100)
          const kDecimal = sharePercentK / 100;
          const uScore = Math.abs(pScore * kDecimal);

          items.push({
            ghgReportId: ghgReportId.toString(),
            mMethodId: mMethod.id.toString(),
            fSourceId: fSource.id.toString(),
            fuelName: 'Điện lưới quốc gia',
            emissionCategory: 'electricity',
            statisticalMethod: firstItem.dataSource || '',
            emissionFactorSource: firstItem.electricityFactor?.source || '',
            mScore: mMethod.mScore,
            fScore: fSource.fScore,
            pScore,
            sharePercentK,
            uScore,
          });
        }
      }
    }

    // 8. Thu thập dữ liệu từ Scope3 Indirect Emissions (nếu có)
    const scope3Emissions = await this.prisma.scope3IndirectEmission.findMany({
      where: { ghgReportId },
    });

    for (const item of scope3Emissions) {
      const emission = Number(item.emissionValue || 0);
      if (emission > 0) {
        const sharePercentK = (emission / totalEmissionCo2e) * 100;

        // Scope 3 thường là ước lượng từ bên ngoài
        const mMethod = await this.prisma.uncertaintyMMethod.findFirst({
          where: { code: 'estimate' },
        });
        const fSource = await this.prisma.uncertaintyFSource.findFirst({
          where: { code: 'estimate' },
        });

        if (mMethod && fSource) {
          const pScore = Math.sqrt(mMethod.mScore * fSource.fScore);
          // U = |P × K| với K là thập phân (chia 100)
          const kDecimal = sharePercentK / 100;
          const uScore = Math.abs(pScore * kDecimal);

          items.push({
            ghgReportId: ghgReportId.toString(),
            mMethodId: mMethod.id.toString(),
            fSourceId: fSource.id.toString(),
            fuelName: item.itemName,
            emissionCategory: `scope3-${item.category.toLowerCase()}`,
            statisticalMethod: 'Ước lượng',
            emissionFactorSource: 'Tự ước lượng',
            mScore: mMethod.mScore,
            fScore: fSource.fScore,
            pScore,
            sharePercentK,
            uScore,
          });
        }
      }
    }

    // 9. Lưu tất cả uncertainty items vào database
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
        }),
      ),
    );

    // 10. Tính tổng U score
    const totalUScore = createdItems.reduce(
      (sum, item) => sum + Number(item.uScore),
      0,
    );

    // 11. Xác định uncertainty level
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
    ghgReportId: bigint,
  ): Promise<ReportUncertaintySummaryDto> {
    const items = await this.prisma.reportUncertaintyItem.findMany({
      where: { ghgReportId },
      orderBy: { uScore: 'desc' },
    });

    const totalUScore = items.reduce(
      (sum, item) => sum + Number(item.uScore),
      0,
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
   * Tính tổng emission CO2e của báo cáo (bao gồm Scope1, Scope2, Scope3)
   */
  private async calculateTotalEmission(ghgReportId: bigint): Promise<number> {
    const [
      stationaryTotal,
      mobileTotal,
      refrigerantTotal,
      wastewaterTotal,
      electricityTotal,
      scope3Total,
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
      this.prisma.scope3IndirectEmission.aggregate({
        where: { ghgReportId },
        _sum: { emissionValue: true },
      }),
    ]);

    return (
      Number(stationaryTotal._sum.emissionCo2e || 0) +
      Number(mobileTotal._sum.emissionCo2e || 0) +
      Number(refrigerantTotal._sum.emissionCo2e || 0) +
      Number(wastewaterTotal._sum.emissionCo2e || 0) +
      Number(electricityTotal._sum.emissionCo2e || 0) +
      Number(scope3Total._sum.emissionValue || 0)
    );
  }

  /**
   * Tính tỷ lệ % K của hạng mục
   * @deprecated - Không còn sử dụng, tính K trực tiếp trong calculateUncertaintyForReport
   */
  private calculateSharePercent(
    itemEmission: Decimal | null,
    totalEmission: number,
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

    if (
      lowerSource.includes('đo liên tục') ||
      lowerSource.includes('continuous')
    ) {
      return this.prisma.uncertaintyMMethod.findFirst({
        where: { code: 'continuous_meter' },
      });
    }

    if (
      lowerSource.includes('đếm') ||
      lowerSource.includes('meter') ||
      lowerSource.includes('test')
    ) {
      return this.prisma.uncertaintyMMethod.findFirst({
        where: { code: 'meter_reading' },
      });
    }

    if (
      lowerSource.includes('hóa đơn') ||
      lowerSource.includes('billing') ||
      lowerSource.includes('ghi chép')
    ) {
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
  private mapToDto(item: ReportUncertaintyItem): ReportUncertaintyItemDto {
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
