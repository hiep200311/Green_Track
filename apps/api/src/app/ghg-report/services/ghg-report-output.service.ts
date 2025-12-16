import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface EmissionSourceDetail {
  sourceName: string; // Tên nhiên liệu: Dầu DO, Xăng, R23, Điện...
  category: string; // stationary-combustion, mobile-combustion, refrigerant-leakage, wastewater, electricity
  emissionCo2e: number;
  percentage: number;
}

export interface EmissionOutputDto {
  ghgReportId: string;
  facilityName: string;
  reportYear: number;
  
  // Scope 1 breakdown
  scope1Details: {
    stationaryCombustion: EmissionSourceDetail[];
    mobileCombustion: EmissionSourceDetail[];
    refrigerantLeakage: EmissionSourceDetail[];
    wastewater: EmissionSourceDetail[];
  };
  
  // Scope 2 breakdown
  scope2Details: {
    electricity: EmissionSourceDetail[];
  };
  
  // Scope 3 breakdown
  scope3Details: {
    indirectEmissions: EmissionSourceDetail[];
  };
  
  // Totals
  scope1Total: number;
  scope2Total: number;
  scope3Total: number;
  total: number;
  
  // Sub-totals
  stationaryTotal: number;
  mobileTotal: number;
  fugitiveTotal: number;
  wastewaterTotal: number;
  electricityTotal: number;
  
  // Percentages
  scope1Percentage: number;
  scope2Percentage: number;
  scope3Percentage: number;
}

@Injectable()
export class GhgReportOutputService {
  constructor(private prisma: PrismaService) {}

  async getEmissionOutput(ghgReportId: bigint): Promise<EmissionOutputDto> {
    // 1. Lấy thông tin report và facility
    const report = await this.prisma.ghgReport.findUnique({
      where: { id: ghgReportId },
      include: { facility: true },
    });

    if (!report) {
      throw new Error('GHG Report not found');
    }

    // 2. Lấy dữ liệu Scope1 Stationary Combustion
    const stationaryCombustions = await this.prisma.scope1StationaryCombustion.findMany({
      where: { ghgReportId },
      include: { fuelEmissionFactor: true },
    });

    // 3. Lấy dữ liệu Scope1 Mobile Combustion
    const mobileCombustions = await this.prisma.scope1MobileCombustion.findMany({
      where: { ghgReportId },
      include: { fuelEmissionFactor: true },
    });

    // 4. Lấy dữ liệu Scope1 Refrigerant Leakage
    const refrigerantLeakages = await this.prisma.scope1RefrigerantLeakage.findMany({
      where: { ghgReportId },
    });

    // 5. Lấy dữ liệu Domestic Wastewater
    const wastewaterEmissions = await this.prisma.domesticWastewaterEmission.findMany({
      where: { ghgReportId },
    });

    // 6. Lấy dữ liệu Scope2 Electricity
    const electricityEmissions = await this.prisma.scope2ElectricityEmission.findMany({
      where: { ghgReportId },
    });

    // 7. Lấy dữ liệu Scope3 Indirect Emissions
    const scope3IndirectEmissions = await this.prisma.scope3IndirectEmission.findMany({
      where: { ghgReportId },
    });

    // 8. Tính tổng emission
    const stationaryTotal = stationaryCombustions.reduce(
      (sum, item) => sum + Number(item.emissionCo2e || 0),
      0
    );
    const mobileTotal = mobileCombustions.reduce(
      (sum, item) => sum + Number(item.emissionCo2e || 0),
      0
    );
    const fugitiveTotal = refrigerantLeakages.reduce(
      (sum, item) => sum + Number(item.emissionCo2e || 0),
      0
    );
    const wastewaterTotal = wastewaterEmissions.reduce(
      (sum, item) => sum + Number(item.emissionCo2e || 0),
      0
    );
    const electricityTotal = electricityEmissions.reduce(
      (sum, item) => sum + Number(item.emissionCo2e || 0),
      0
    );
    const scope3Total = scope3IndirectEmissions.reduce(
      (sum, item) => sum + Number(item.emissionValue || 0),
      0
    );

    const scope1Total = stationaryTotal + mobileTotal + fugitiveTotal + wastewaterTotal;
    const scope2Total = electricityTotal;
    const total = scope1Total + scope2Total + scope3Total;

    // 9. Group và aggregate dữ liệu theo nhiên liệu
    const scope1Details = {
      stationaryCombustion: this.groupByFuel(stationaryCombustions, total, 'stationary-combustion'),
      mobileCombustion: this.groupByFuel(mobileCombustions, total, 'mobile-combustion'),
      refrigerantLeakage: this.groupByRefrigerant(refrigerantLeakages, total),
      wastewater: this.groupByWastewater(wastewaterEmissions, total),
    };

    const scope2Details = {
      electricity: this.groupByElectricity(electricityEmissions, total),
    };

    const scope3Details = {
      indirectEmissions: this.groupByScope3(scope3IndirectEmissions, total),
    };

    return {
      ghgReportId: ghgReportId.toString(),
      facilityName: report.facility.name,
      reportYear: report.reportYear,
      scope1Details,
      scope2Details,
      scope3Details,
      scope1Total,
      scope2Total,
      scope3Total,
      total,
      stationaryTotal,
      mobileTotal,
      fugitiveTotal,
      wastewaterTotal,
      electricityTotal,
      scope1Percentage: total > 0 ? (scope1Total / total) * 100 : 0,
      scope2Percentage: total > 0 ? (scope2Total / total) * 100 : 0,
      scope3Percentage: total > 0 ? (scope3Total / total) * 100 : 0,
    };
  }

  // Helper: Group stationary/mobile combustion by fuel type
  private groupByFuel(
    items: any[],
    total: number,
    category: string
  ): EmissionSourceDetail[] {
    const grouped = new Map<string, number>();

    items.forEach((item) => {
      const fuelName = item.fuelEmissionFactor?.fuelType || item.fuelType || 'Unknown';
      const emission = Number(item.emissionCo2e || 0);
      grouped.set(fuelName, (grouped.get(fuelName) || 0) + emission);
    });

    return Array.from(grouped.entries()).map(([sourceName, emissionCo2e]) => ({
      sourceName,
      category,
      emissionCo2e,
      percentage: total > 0 ? (emissionCo2e / total) * 100 : 0,
    }));
  }

  // Helper: Group refrigerant by type
  private groupByRefrigerant(
    items: any[],
    total: number
  ): EmissionSourceDetail[] {
    const grouped = new Map<string, number>();

    items.forEach((item) => {
      const refrigerantType = item.refrigerantType || 'Unknown';
      const emission = Number(item.emissionCo2e || 0);
      grouped.set(refrigerantType, (grouped.get(refrigerantType) || 0) + emission);
    });

    return Array.from(grouped.entries()).map(([sourceName, emissionCo2e]) => ({
      sourceName,
      category: 'refrigerant-leakage',
      emissionCo2e,
      percentage: total > 0 ? (emissionCo2e / total) * 100 : 0,
    }));
  }

  // Helper: Group wastewater
  private groupByWastewater(
    items: any[],
    total: number
  ): EmissionSourceDetail[] {
    if (items.length === 0) return [];

    const totalEmission = items.reduce(
      (sum, item) => sum + Number(item.emissionCo2e || 0),
      0
    );

    return [
      {
        sourceName: 'Nước thải sinh hoạt',
        category: 'wastewater',
        emissionCo2e: totalEmission,
        percentage: total > 0 ? (totalEmission / total) * 100 : 0,
      },
    ];
  }

  // Helper: Group electricity
  private groupByElectricity(
    items: any[],
    total: number
  ): EmissionSourceDetail[] {
    if (items.length === 0) return [];

    const totalEmission = items.reduce(
      (sum, item) => sum + Number(item.emissionCo2e || 0),
      0
    );

    return [
      {
        sourceName: 'Điện lưới quốc gia',
        category: 'electricity',
        emissionCo2e: totalEmission,
        percentage: total > 0 ? (totalEmission / total) * 100 : 0,
      },
    ];
  }

  // Helper: Group scope3 indirect emissions
  private groupByScope3(
    items: any[],
    total: number
  ): EmissionSourceDetail[] {
    const grouped = new Map<string, number>();

    items.forEach((item) => {
      const category = item.category || 'Unknown';
      const emission = Number(item.emissionCo2e || 0);
      grouped.set(category, (grouped.get(category) || 0) + emission);
    });

    return Array.from(grouped.entries()).map(([sourceName, emissionCo2e]) => ({
      sourceName,
      category: 'scope3-indirect',
      emissionCo2e,
      percentage: total > 0 ? (emissionCo2e / total) * 100 : 0,
    }));
  }
}
