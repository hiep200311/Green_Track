import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UncertaintyService } from '../uncertainty/services/uncertainty.service';
import { CreateGhgReportDto, UpdateGhgReportDto, GhgReportResponseDto } from './dto/ghg-report.dto';

@Injectable()
export class GhgReportService {
  constructor(
    private prisma: PrismaService,
    private uncertaintyService: UncertaintyService,
  ) {}

  /**
   * Create new GHG Report
   */
  async create(dto: CreateGhgReportDto): Promise<GhgReportResponseDto> {
    // Validate facility exists
    const facility = await this.prisma.facility.findUnique({
      where: { id: BigInt(dto.facilityId) },
    });

    if (!facility) {
      throw new NotFoundException('Facility not found');
    }

    // Validate dates
    const periodStart = new Date(dto.periodStart);
    const periodEnd = new Date(dto.periodEnd);

    if (periodStart >= periodEnd) {
      throw new BadRequestException('Period start must be before period end');
    }

    const report = await this.prisma.ghgReport.create({
      data: {
        facilityId: BigInt(dto.facilityId),
        reportYear: dto.reportYear,
        periodStart,
        periodEnd,
        controlMethod: dto.controlMethod,
        description: dto.description,
      },
      include: {
        facility: {
          select: {
            name: true,
          },
        },
      },
    });

    return this.mapToResponseDto(report);
  }

  /**
   * Get all GHG Reports (with optional facility filter)
   */
  async findAll(facilityId?: string): Promise<GhgReportResponseDto[]> {
    const reports = await this.prisma.ghgReport.findMany({
      where: facilityId ? { facilityId: BigInt(facilityId) } : undefined,
      include: {
        facility: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        reportYear: 'desc',
      },
    });

    return reports.map(this.mapToResponseDto);
  }

  /**
   * Get GHG Report by ID
   */
  async findOne(id: string): Promise<GhgReportResponseDto> {
    const report = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(id) },
      include: {
        facility: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('GHG Report not found');
    }

    return this.mapToResponseDto(report);
  }

  /**
   * Get FULL GHG Report with ALL related data for editing
   */
  async findOneFull(id: string): Promise<any> {
    const report = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(id) },
      include: {
        facility: {
          include: {
            legalRepresentatives: {
              orderBy: { createdAt: 'desc' },
            },
            equipments: {
              orderBy: { createdAt: 'desc' },
            },
            productionProcesses: {
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
            wastewaterTreatmentProcesses: {
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
          },
        },
        scope1StationaryCombustions: {
          include: {
            fuelEmissionFactor: true,
          },
          orderBy: { createdAt: 'asc' },
        },
        scope1MobileCombustions: {
          include: {
            fuelEmissionFactor: true,
          },
          orderBy: { createdAt: 'asc' },
        },
        scope1RefrigerantLeakages: {
          include: {
            refrigerantFactor: true,
          },
          orderBy: { month: 'asc' },
        },
        domesticWastewaterEmissions: {
          include: {
            wastewaterFactor: true,
          },
          orderBy: { month: 'asc' },
        },
        scope2ElectricityEmissions: {
          include: {
            electricityFactor: true,
          },
          orderBy: { month: 'asc' },
        },
        reportGeographicBoundaries: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        reportConstructionItems: {
          orderBy: { sortOrder: 'asc' },
        },
        reportScales: {
          include: {
            productOutputs: {
              orderBy: { sortOrder: 'asc' },
            },
            carbonSinks: {
              orderBy: { createdAt: 'asc' },
            },
          },
        },
        ghgEmissionScopes: {
          orderBy: { createdAt: 'asc' },
        },
        scope3IndirectEmissions: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!report) {
      throw new NotFoundException('GHG Report not found');
    }

    // Convert BigInt to string for JSON serialization
    try {
      return this.serializeFullReport(report);
    } catch (error) {
      console.error('❌ Serialization error for report:', report.id, error);
      console.error('Report data:', JSON.stringify(report, (key, value) => 
        typeof value === 'bigint' ? value.toString() : value, 2));
      throw error;
    }
  }

  private serializeFullReport(report: any): any {
    // Helper functions
    const safeToString = (val: any, fieldName: string) => {
      if (val === null || val === undefined) return null;
      try {
        return val.toString();
      } catch (e) {
        console.error(`❌ Error converting ${fieldName}:`, val, e);
        return null;
      }
    };

    const safeParseFloat = (val: any, fieldName: string) => {
      if (val === null || val === undefined) return null;
      try {
        return parseFloat(val.toString());
      } catch (e) {
        console.error(`❌ Error parsing ${fieldName}:`, val, e);
        return null;
      }
    };

    try {
      return {
        id: safeToString(report.id, 'report.id'),
        facilityId: safeToString(report.facilityId, 'report.facilityId'),
        reportYear: report.reportYear,
        periodStart: report.periodStart,
        periodEnd: report.periodEnd,
        controlMethod: report.controlMethod,
        description: report.description,
        createdAt: report.createdAt,
        updatedAt: report.updatedAt,
        
        facility: {
          id: safeToString(report.facility?.id, 'facility.id'),
          companyId: safeToString(report.facility?.companyId, 'facility.companyId'),
          name: report.facility?.name,
          capacity: report.facility?.capacity,
          address: report.facility?.address,
          businessLicense: report.facility?.businessLicense,
          legalRepresentatives: report.facility?.legalRepresentatives?.map((rep: any) => ({
            id: safeToString(rep.id, 'legalRep.id'),
            fullName: rep.fullName,
            dateOfBirth: rep.dateOfBirth,
            nationality: rep.nationality,
            positionTitle: rep.positionTitle,
            contactAddress: rep.contactAddress,
          })),
          equipments: report.facility?.equipments?.map((eq: any) => ({
            id: safeToString(eq.id, 'equipment.id'),
            equipmentName: eq.equipmentName,
            brand: eq.brand,
            capacity: eq.capacity,
            fuelType: eq.fuelType,
            quantity: eq.quantity,
            notes: eq.notes,
          })),
          productionProcess: report.facility?.productionProcesses?.[0] ? {
            id: safeToString(report.facility.productionProcesses[0].id, 'productionProcess.id'),
            processImageUrl: report.facility.productionProcesses[0].processImageUrl,
            description: report.facility.productionProcesses[0].description,
          } : null,
          wastewaterTreatmentProcess: report.facility?.wastewaterTreatmentProcesses?.[0] ? {
            id: safeToString(report.facility.wastewaterTreatmentProcesses[0].id, 'wastewaterProcess.id'),
            hasTreatment: report.facility.wastewaterTreatmentProcesses[0].hasTreatment,
            processImageUrl: report.facility.wastewaterTreatmentProcesses[0].processImageUrl,
            description: report.facility.wastewaterTreatmentProcesses[0].description,
          } : null,
        },
      
        scope1StationaryCombustions: report.scope1StationaryCombustions?.map((item: any) => ({
          id: safeToString(item.id, 'scope1Stationary.id'),
          fuelType: item.fuelEmissionFactor?.fuelType,
          amount: safeParseFloat(item.amount, 'scope1Stationary.amount'),
          unit: item.unit,
          dataSource: item.dataSource,
          emissionCo2e: safeParseFloat(item.emissionCo2e, 'scope1Stationary.emissionCo2e'),
        })),
      
        scope1MobileCombustions: report.scope1MobileCombustions?.map((item: any) => ({
          id: safeToString(item.id, 'scope1Mobile.id'),
          fuelType: item.fuelEmissionFactor?.fuelType,
          amount: safeParseFloat(item.amount, 'scope1Mobile.amount'),
          unit: item.unit,
          dataSource: item.dataSource,
          emissionCo2e: safeParseFloat(item.emissionCo2e, 'scope1Mobile.emissionCo2e'),
        })),
      
        scope1RefrigerantLeakages: report.scope1RefrigerantLeakages?.map((item: any) => ({
          id: safeToString(item.id, 'scope1Refrigerant.id'),
          month: item.month,
          sourceName: item.sourceName,
          refrigerantType: item.refrigerantType,
          rechargeAmount: safeParseFloat(item.rechargeAmount, 'scope1Refrigerant.rechargeAmount'),
          equipmentCount: item.equipmentCount,
          dataSource: item.dataSource,
          emissionCo2e: safeParseFloat(item.emissionCo2e, 'scope1Refrigerant.emissionCo2e'),
        })),
      
        domesticWastewaterEmissions: report.domesticWastewaterEmissions?.map((item: any) => ({
          id: safeToString(item.id, 'wastewater.id'),
          month: item.month,
          workingDays: item.workingDays,
          employeeCount: item.employeeCount,
          dataSource: item.dataSource,
          emissionCo2e: safeParseFloat(item.emissionCo2e, 'wastewater.emissionCo2e'),
        })),
      
        scope2ElectricityEmissions: report.scope2ElectricityEmissions?.map((item: any) => ({
          id: safeToString(item.id, 'scope2Electricity.id'),
          month: item.month,
          electricityAmount: safeParseFloat(item.electricityAmount, 'scope2Electricity.electricityAmount'),
          unit: item.unit,
          dataSource: item.dataSource,
          emissionCo2e: safeParseFloat(item.emissionCo2e, 'scope2Electricity.emissionCo2e'),
        })),
      
        reportGeographicBoundary: report.reportGeographicBoundaries?.[0] ? {
          id: safeToString(report.reportGeographicBoundaries[0].id, 'geoBoundary.id'),
          eastBoundary: report.reportGeographicBoundaries[0].eastBoundary,
          westBoundary: report.reportGeographicBoundaries[0].westBoundary,
          southBoundary: report.reportGeographicBoundaries[0].southBoundary,
          northBoundary: report.reportGeographicBoundaries[0].northBoundary,
        } : null,
      
        reportConstructionItems: report.reportConstructionItems?.map((item: any) => ({
          id: safeToString(item.id, 'constructionItem.id'),
          sortOrder: item.sortOrder || 0,
          itemName: item.itemName || '',
          areaM2: safeParseFloat(item.areaM2, 'constructionItem.areaM2'),
          notes: item.notes || null,
        })),
      
        reportScale: report.reportScales?.[0] ? {
          id: safeToString(report.reportScales[0].id, 'reportScale.id'),
          facilityAreaM2: safeParseFloat(report.reportScales[0].facilityAreaM2, 'reportScale.facilityAreaM2'),
          boundaryMethod: report.reportScales[0].boundaryMethod || null,
          projectLocation: report.reportScales[0].projectLocation || null,
          emissionBoundaryDesc: report.reportScales[0].emissionBoundaryDesc || null,
          laborCount: report.reportScales[0].laborCount || null,
          workHoursPerShift: report.reportScales[0].work_hours_per_shift || null,
          shiftsPerDay: report.reportScales[0].shifts_per_day || null,
          workingDaysPerMonth: report.reportScales[0].working_days_per_month || null,
          orgChartImageUrl: report.reportScales[0].orgChartImageUrl || null,
          designCapacity: report.reportScales[0].designCapacity || null,
          initialCharterCapital: safeParseFloat(report.reportScales[0].initialCharterCapital, 'reportScale.initialCharterCapital'),
          productOutputs: report.reportScales[0].productOutputs?.map((po: any) => ({
            id: safeToString(po.id, 'productOutput.id'),
            sortOrder: po.sortOrder || 0,
            productName: po.productName || '',
            unit: po.unit || '',
            outputAmount: safeParseFloat(po.outputAmount, 'productOutput.outputAmount'),
          })) || [],
          carbonSinks: report.reportScales[0].carbonSinks?.map((cs: any) => ({
            id: safeToString(cs.id, 'carbonSink.id'),
            areaHa: safeParseFloat(cs.areaHa, 'carbonSink.areaHa'),
            absorptionFactor: safeParseFloat(cs.absorptionFactor, 'carbonSink.absorptionFactor'),
            absorptionTCo2: safeParseFloat(cs.absorptionTCo2, 'carbonSink.absorptionTCo2'),
            isDisplayed: cs.isDisplayed ?? true,
          })) || [],
        } : null,
      
        ghgEmissionScopes: report.ghgEmissionScopes?.map((item: any) => ({
          id: safeToString(item.id, 'emissionScope.id'),
          scope: item.scope,
          category: item.category,
          sourceName: item.sourceName,
          activityOrEquipment: item.activityOrEquipment,
          ghgEmitted: item.ghgEmitted,
          notes: item.notes,
        })),

        scope3IndirectEmissions: report.scope3IndirectEmissions?.map((item: any) => ({
          id: safeToString(item.id, 'scope3.id'),
          category: item.category,
          itemName: item.itemName,
          emissionValue: safeParseFloat(item.emissionValue, 'scope3.emissionValue'),
          unit: item.unit,
          dataSource: item.dataSource,
        })),
      };
    } catch (error) {
      console.error('❌ Error in serializeFullReport:', error);
      throw error;
    }
  }

  /**
   * Update GHG Report
   */
  async update(id: string, dto: UpdateGhgReportDto): Promise<GhgReportResponseDto> {
    const existing = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(id) },
    });

    if (!existing) {
      throw new NotFoundException('GHG Report not found');
    }

    // Validate dates if provided
    if (dto.periodStart || dto.periodEnd) {
      const periodStart = dto.periodStart ? new Date(dto.periodStart) : existing.periodStart;
      const periodEnd = dto.periodEnd ? new Date(dto.periodEnd) : existing.periodEnd;

      if (periodStart >= periodEnd) {
        throw new BadRequestException('Period start must be before period end');
      }
    }

    const report = await this.prisma.ghgReport.update({
      where: { id: BigInt(id) },
      data: {
        ...(dto.reportYear && { reportYear: dto.reportYear }),
        ...(dto.periodStart && { periodStart: new Date(dto.periodStart) }),
        ...(dto.periodEnd && { periodEnd: new Date(dto.periodEnd) }),
        ...(dto.controlMethod && { controlMethod: dto.controlMethod }),
        ...(dto.description !== undefined && { description: dto.description }),
      },
      include: {
        facility: {
          select: {
            name: true,
          },
        },
      },
    });

    return this.mapToResponseDto(report);
  }

  /**
   * Delete GHG Report
   */
  async remove(id: string): Promise<void> {
    const existing = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(id) },
    });

    if (!existing) {
      throw new NotFoundException('GHG Report not found');
    }

    await this.prisma.ghgReport.delete({
      where: { id: BigInt(id) },
    });
  }

  /**
   * Recalculate uncertainty for a report
   * This should be called after updating emissions data
   */
  async recalculateUncertainty(id: string): Promise<any> {
    const existing = await this.prisma.ghgReport.findUnique({
      where: { id: BigInt(id) },
    });

    if (!existing) {
      throw new NotFoundException('GHG Report not found');
    }

    // Call uncertainty service to recalculate
    const result = await this.uncertaintyService.calculateUncertaintyForReport(
      BigInt(id)
    );

    return {
      success: true,
      message: 'Uncertainty recalculated successfully',
      data: result,
    };
  }

  /**
   * Map Prisma model to Response DTO
   */
  private mapToResponseDto(report: any): GhgReportResponseDto {
    return {
      id: report.id.toString(),
      facilityId: report.facilityId.toString(),
      facilityName: report.facility?.name,
      reportYear: report.reportYear,
      periodStart: report.periodStart.toISOString().split('T')[0],
      periodEnd: report.periodEnd.toISOString().split('T')[0],
      controlMethod: report.controlMethod,
      description: report.description,
      googleDocsUrl: report.googleDocsUrl,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
    };
  }
}
