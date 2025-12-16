import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface MonthlyEmissionData {
  month: number;
  year: number;
  wastewaterEmission: number;
  electricityEmission: number;
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getMonthlyEmissions(companyId: bigint): Promise<{
    wastewaterMonthly: number[];
    electricityMonthly: number[];
  }> {
    // Get all facilities for this company
    const facilities = await this.prisma.facility.findMany({
      where: { companyId },
      include: {
        ghgReports: {
          include: {
            domesticWastewaterEmissions: true,
            scope2ElectricityEmissions: true,
          },
        },
      },
    });

    // Initialize 12-month arrays with zeros
    const wastewaterMonthly = Array(12).fill(0);
    const electricityMonthly = Array(12).fill(0);

    // Process each facility's reports
    facilities.forEach((facility) => {
      facility.ghgReports.forEach((report) => {
        // Sum wastewater emissions
        report.domesticWastewaterEmissions.forEach((emission) => {
          const monthIndex = emission.month; // Use month field directly (0-11)
          const totalCo2e = Number(emission.emissionCo2e || 0);
          wastewaterMonthly[monthIndex] += totalCo2e;
        });

        // Sum electricity emissions
        report.scope2ElectricityEmissions.forEach((emission) => {
          const monthIndex = emission.month; // Use month field directly (0-11)
          const totalCo2e = Number(emission.emissionCo2e || 0);
          electricityMonthly[monthIndex] += totalCo2e;
        });
      });
    });

    // Round to 2 decimal places
    const roundedWastewater = wastewaterMonthly.map((val) =>
      Math.round(val * 100) / 100,
    );
    const roundedElectricity = electricityMonthly.map((val) =>
      Math.round(val * 100) / 100,
    );

    return {
      wastewaterMonthly: roundedWastewater,
      electricityMonthly: roundedElectricity,
    };
  }
}
