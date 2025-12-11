import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BoundaryMethod } from '@prisma/client';
import {
  CreateReportScaleDto,
  UpdateReportScaleDto,
  ProductOutputInput,
  CarbonSinkInput,
} from '@green-track/shared/dtos';

@Injectable()
export class ReportScaleService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateReportScaleDto) {
    return this.prisma.reportScale.create({
      data: {
        ghgReportId: dto.ghgReportId,
        facilityAreaM2: dto.facilityAreaM2,
        boundaryMethod: dto.boundaryMethod,
        projectLocation: dto.projectLocation,
        emissionBoundaryDesc: dto.emissionBoundaryDesc,
        laborCount: dto.laborCount,
        work_hours_per_shift: dto.workHoursPerShift,
        shifts_per_day: dto.shiftsPerDay,
        working_days_per_month: dto.workingDaysPerMonth,
        orgChartImageUrl: dto.orgChartImageUrl,
        designCapacity: dto.designCapacity,
        initialCharterCapital: dto.initialCharterCapital,
      },
      include: {
        productOutputs: { orderBy: { sortOrder: 'asc' } },
        carbonSinks: true,
      },
    });
  }

  async findByReport(ghgReportId: bigint) {
    return this.prisma.reportScale.findUnique({
      where: { ghgReportId },
      include: {
        productOutputs: { orderBy: { sortOrder: 'asc' } },
        carbonSinks: true,
      },
    });
  }

  async findOne(id: bigint) {
    return this.prisma.reportScale.findUnique({
      where: { id },
      include: {
        productOutputs: { orderBy: { sortOrder: 'asc' } },
        carbonSinks: true,
      },
    });
  }

  async update(id: bigint, dto: UpdateReportScaleDto) {
    return this.prisma.reportScale.update({
      where: { id },
      data: {
        facilityAreaM2: dto.facilityAreaM2,
        boundaryMethod: dto.boundaryMethod,
        projectLocation: dto.projectLocation,
        emissionBoundaryDesc: dto.emissionBoundaryDesc,
        laborCount: dto.laborCount,
        work_hours_per_shift: dto.workHoursPerShift,
        shifts_per_day: dto.shiftsPerDay,
        working_days_per_month: dto.workingDaysPerMonth,
        orgChartImageUrl: dto.orgChartImageUrl,
        designCapacity: dto.designCapacity,
        initialCharterCapital: dto.initialCharterCapital,
      },
      include: {
        productOutputs: { orderBy: { sortOrder: 'asc' } },
        carbonSinks: true,
      },
    });
  }

  async updateByReport(ghgReportId: bigint, dto: UpdateReportScaleDto) {
    // Upsert: update if exists, create if not
    const existing = await this.prisma.reportScale.findUnique({
      where: { ghgReportId },
    });

    // Cast boundaryMethod string to enum
    const boundaryMethodEnum = dto.boundaryMethod as BoundaryMethod | undefined;

    if (existing) {
      return this.prisma.reportScale.update({
        where: { ghgReportId },
        data: {
          facilityAreaM2: dto.facilityAreaM2,
          boundaryMethod: boundaryMethodEnum,
          projectLocation: dto.projectLocation,
          emissionBoundaryDesc: dto.emissionBoundaryDesc,
          laborCount: dto.laborCount,
          work_hours_per_shift: dto.workHoursPerShift,
          shifts_per_day: dto.shiftsPerDay,
          working_days_per_month: dto.workingDaysPerMonth,
          orgChartImageUrl: dto.orgChartImageUrl,
          designCapacity: dto.designCapacity,
          initialCharterCapital: dto.initialCharterCapital,
        },
      });
    } else {
      return this.prisma.reportScale.create({
        data: {
          ghgReportId,
          facilityAreaM2: dto.facilityAreaM2,
          boundaryMethod: boundaryMethodEnum,
          projectLocation: dto.projectLocation,
          emissionBoundaryDesc: dto.emissionBoundaryDesc,
          laborCount: dto.laborCount,
          work_hours_per_shift: dto.workHoursPerShift,
          shifts_per_day: dto.shiftsPerDay,
          working_days_per_month: dto.workingDaysPerMonth,
          orgChartImageUrl: dto.orgChartImageUrl,
          designCapacity: dto.designCapacity,
          initialCharterCapital: dto.initialCharterCapital,
        },
      });
    }
  }

  async remove(id: bigint) {
    return this.prisma.reportScale.delete({
      where: { id },
    });
  }

  // ==========================================
  // PRODUCT OUTPUTS (Sản phẩm/Sản lượng)
  // ==========================================

  async syncProductOutputs(reportScaleId: bigint, inputs: ProductOutputInput[]) {
    // Get existing product outputs
    const existing = await this.prisma.scaleProductOutput.findMany({
      where: { reportScaleId },
    });
    const existingIds = existing.map(e => Number(e.id));

    // Determine which to create, update, delete
    const inputIds = inputs.filter(i => i.id).map(i => i.id!);
    const toDelete = existingIds.filter(id => !inputIds.includes(id));

    // Delete removed items
    if (toDelete.length > 0) {
      await this.prisma.scaleProductOutput.deleteMany({
        where: { id: { in: toDelete.map(id => BigInt(id)) } },
      });
    }

    // Upsert items
    for (const input of inputs) {
      if (input.id) {
        // Update existing
        await this.prisma.scaleProductOutput.update({
          where: { id: BigInt(input.id) },
          data: {
            sortOrder: input.sortOrder,
            productName: input.productName,
            unit: input.unit,
            outputAmount: input.outputAmount,
          },
        });
      } else {
        // Create new
        await this.prisma.scaleProductOutput.create({
          data: {
            reportScaleId,
            sortOrder: input.sortOrder,
            productName: input.productName,
            unit: input.unit,
            outputAmount: input.outputAmount,
          },
        });
      }
    }

    // Return updated list
    return this.prisma.scaleProductOutput.findMany({
      where: { reportScaleId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async getProductOutputs(reportScaleId: bigint) {
    return this.prisma.scaleProductOutput.findMany({
      where: { reportScaleId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  // ==========================================
  // CARBON SINKS (Bể hấp thụ KNK)
  // ==========================================

  async syncCarbonSinks(reportScaleId: bigint, inputs: CarbonSinkInput[]) {
    // Get existing carbon sinks
    const existing = await this.prisma.scaleCarbonSink.findMany({
      where: { reportScaleId },
    });
    const existingIds = existing.map(e => Number(e.id));

    // Determine which to create, update, delete
    const inputIds = inputs.filter(i => i.id).map(i => i.id!);
    const toDelete = existingIds.filter(id => !inputIds.includes(id));

    // Delete removed items
    if (toDelete.length > 0) {
      await this.prisma.scaleCarbonSink.deleteMany({
        where: { id: { in: toDelete.map(id => BigInt(id)) } },
      });
    }

    // Upsert items with calculation
    for (const input of inputs) {
      const absorptionFactor = input.absorptionFactor ?? 2.0;
      const absorptionTCo2 = input.areaHa * absorptionFactor;
      const isDisplayed = input.isDisplayed ?? true;

      if (input.id) {
        // Update existing
        await this.prisma.scaleCarbonSink.update({
          where: { id: BigInt(input.id) },
          data: {
            areaHa: input.areaHa,
            absorptionFactor,
            absorptionTCo2,
            isDisplayed,
          },
        });
      } else {
        // Create new
        await this.prisma.scaleCarbonSink.create({
          data: {
            reportScaleId,
            areaHa: input.areaHa,
            absorptionFactor,
            absorptionTCo2,
            isDisplayed,
          },
        });
      }
    }

    // Return updated list
    return this.prisma.scaleCarbonSink.findMany({
      where: { reportScaleId },
    });
  }

  async getCarbonSinks(reportScaleId: bigint) {
    return this.prisma.scaleCarbonSink.findMany({
      where: { reportScaleId },
    });
  }
}
