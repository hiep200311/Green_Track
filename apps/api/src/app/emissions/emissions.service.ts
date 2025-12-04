import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Decimal } from '@prisma/client/runtime/library';

export interface EmissionCategorySummary {
  categoryId: string;
  categoryName: string;
  totalEmissionCo2e: number;
  hasData: boolean;
  recordCount: number;
}

export interface ScopeSummary {
  scopeId: string;
  scopeName: string;
  categories: EmissionCategorySummary[];
  totalEmissionCo2e: number;
}

export interface FacilityEmissionSummary {
  facilityId: string;
  facilityName: string;
  latestReportYear?: number;
  latestReportId?: string;
  scopes: ScopeSummary[];
  totalEmissionCo2e: number;
}

@Injectable()
export class EmissionsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get emission summary for a specific facility
   * Only returns categories that have actual data
   */
  async getFacilityEmissionSummary(facilityId: string): Promise<FacilityEmissionSummary> {
    const facility = await this.prisma.facility.findUnique({
      where: { id: BigInt(facilityId) },
      include: {
        ghgReports: {
          orderBy: { reportYear: 'desc' },
          take: 1,
          include: {
            scope1StationaryCombustions: {
              select: { emissionCo2e: true },
            },
            scope1MobileCombustions: {
              select: { emissionCo2e: true },
            },
            scope1RefrigerantLeakages: {
              select: { emissionCo2e: true },
            },
            domesticWastewaterEmissions: {
              select: { emissionCo2e: true },
            },
            scope2ElectricityEmissions: {
              select: { emissionCo2e: true },
            },
            scope3IndirectEmissions: {
              select: { category: true, emissionValue: true },
            },
          },
        },
      },
    });

    if (!facility) {
      throw new Error('Facility not found');
    }

    const latestReport = facility.ghgReports[0];
    
    if (!latestReport) {
      return {
        facilityId: facility.id.toString(),
        facilityName: facility.name,
        scopes: [],
        totalEmissionCo2e: 0,
      };
    }

    // Calculate Scope 1 categories
    const scope1Categories: EmissionCategorySummary[] = [];
    
    // Stationary combustion
    const stationaryTotal = this.sumDecimals(
      latestReport.scope1StationaryCombustions.map(e => e.emissionCo2e)
    );
    if (stationaryTotal > 0) {
      scope1Categories.push({
        categoryId: 'stationary',
        categoryName: 'PHÁT THẢI TỪ QUÁ TRÌNH ĐỐT CỐ ĐỊNH',
        totalEmissionCo2e: stationaryTotal,
        hasData: true,
        recordCount: latestReport.scope1StationaryCombustions.length,
      });
    }

    // Mobile combustion
    const mobileTotal = this.sumDecimals(
      latestReport.scope1MobileCombustions.map(e => e.emissionCo2e)
    );
    if (mobileTotal > 0) {
      scope1Categories.push({
        categoryId: 'transport',
        categoryName: 'PHÁT THẢI TỪ QUÁ TRÌNH ĐỐT DI ĐỘNG',
        totalEmissionCo2e: mobileTotal,
        hasData: true,
        recordCount: latestReport.scope1MobileCombustions.length,
      });
    }

    // Refrigerant leakage
    const refrigerantTotal = this.sumDecimals(
      latestReport.scope1RefrigerantLeakages.map(e => e.emissionCo2e || new Decimal(0))
    );
    if (refrigerantTotal > 0) {
      scope1Categories.push({
        categoryId: 'refrigerant',
        categoryName: 'PHÁT THẢI RÒ RỈ MÔI CHẤT LẠNH',
        totalEmissionCo2e: refrigerantTotal,
        hasData: true,
        recordCount: latestReport.scope1RefrigerantLeakages.length,
      });
    }

    // Wastewater
    const wastewaterTotal = this.sumDecimals(
      latestReport.domesticWastewaterEmissions.map(e => e.emissionCo2e || new Decimal(0))
    );
    if (wastewaterTotal > 0) {
      scope1Categories.push({
        categoryId: 'wastewater',
        categoryName: 'PHÁT THẢI TỪ QUÁ TRÌNH XỬ LÝ NƯỚC THẢI',
        totalEmissionCo2e: wastewaterTotal,
        hasData: true,
        recordCount: latestReport.domesticWastewaterEmissions.length,
      });
    }

    // Calculate Scope 2 categories
    const scope2Categories: EmissionCategorySummary[] = [];
    const electricityTotal = this.sumDecimals(
      latestReport.scope2ElectricityEmissions.map(e => e.emissionCo2e || new Decimal(0))
    );
    if (electricityTotal > 0) {
      scope2Categories.push({
        categoryId: 'electricity',
        categoryName: 'ĐIỆN',
        totalEmissionCo2e: electricityTotal,
        hasData: true,
        recordCount: latestReport.scope2ElectricityEmissions.length,
      });
    }

    // Calculate Scope 3 categories
    const scope3Categories: EmissionCategorySummary[] = [];
    const scope3Total = this.sumDecimals(
      latestReport.scope3IndirectEmissions.map(e => e.emissionValue)
    );
    if (scope3Total > 0) {
      scope3Categories.push({
        categoryId: 'scope3_indirect',
        categoryName: 'PHÁT THẢI GIÁN TIẾP KHÁC',
        totalEmissionCo2e: scope3Total,
        hasData: true,
        recordCount: latestReport.scope3IndirectEmissions.length,
      });
    }

    // Build scope summaries
    const scopes: ScopeSummary[] = [];
    
    if (scope1Categories.length > 0) {
      const scope1Total = scope1Categories.reduce((sum, cat) => sum + cat.totalEmissionCo2e, 0);
      scopes.push({
        scopeId: 'scope-1',
        scopeName: 'SCOPE 1: PHÁT THẢI TRỰC TIẾP',
        categories: scope1Categories,
        totalEmissionCo2e: scope1Total,
      });
    }

    if (scope2Categories.length > 0) {
      scopes.push({
        scopeId: 'scope-2',
        scopeName: 'SCOPE 2: PHÁT THẢI GIÁN TIẾP',
        categories: scope2Categories,
        totalEmissionCo2e: electricityTotal,
      });
    }

    if (scope3Categories.length > 0) {
      scopes.push({
        scopeId: 'scope-3',
        scopeName: 'SCOPE 3: PHÁT THẢI GIÁN TIẾP KHÁC',
        categories: scope3Categories,
        totalEmissionCo2e: scope3Total,
      });
    }

    const totalEmissionCo2e = scopes.reduce((sum, scope) => sum + scope.totalEmissionCo2e, 0);

    return {
      facilityId: facility.id.toString(),
      facilityName: facility.name,
      latestReportYear: latestReport.reportYear,
      latestReportId: latestReport.id.toString(),
      scopes,
      totalEmissionCo2e,
    };
  }

  /**
   * Get emission summaries for all facilities of a company
   */
  async getCompanyEmissionSummaries(companyId: string): Promise<FacilityEmissionSummary[]> {
    const facilities = await this.prisma.facility.findMany({
      where: { companyId: BigInt(companyId) },
      select: { id: true },
    });

    const summaries = await Promise.all(
      facilities.map(f => this.getFacilityEmissionSummary(f.id.toString()))
    );

    return summaries;
  }

  /**
   * Helper to sum Decimal values
   */
  private sumDecimals(values: Decimal[]): number {
    return values.reduce((sum, val) => sum + Number(val), 0);
  }
}
