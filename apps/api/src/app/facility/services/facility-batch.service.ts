import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../../upload/upload.service';
import { Scope1EmissionCalculationService } from '../../scope1/services/emission-calculation.service';
import { Scope2EmissionCalculationService } from '../../scope2/services/scope2-emission-calculation.service';
import { UncertaintyService } from '../../uncertainty/services/uncertainty.service';
import { Decimal, Value } from '@prisma/client/runtime/library';

export interface CompleteFacilityDto {
  // Facility
  facilityId?: number; // Optional: if provided, reuse existing facility
  companyId: number;
  facilityName: string;
  capacity: string;
  address: string;
  provinceCode?: string;
  districtCode?: string;
  businessLicense: string;

  // Legal Representative
  legalRep: {
    fullName: string;
    dateOfBirth?: string;
    nationality?: string;
    positionTitle?: string;
    contactAddress?: string;
    phone?: string;
    email?: string;
  };

  // Equipment List
  equipments: Array<{
    equipmentName: string;
    brand?: string;
    capacity?: string;
    fuelType?: string;
    quantity?: number;
    notes?: string;
  }>;

  // Production Processes (multiple)
  productionProcesses: Array<{
    processImageUrl?: string;
    description?: string;
  }>;

  // Wastewater Treatment Processes (multiple)
  wastewaterProcesses: Array<{
    treatmentType: string;
    hasTreatment: boolean;
    processImageUrl?: string;
    description?: string;
  }>;

  // GHG Report
  ghgReport: {
    reportYear: number;
    periodStart: string;
    periodEnd: string;
    controlMethod: string;
    description?: string;
  };

  // Report-level data
  reportData: {
    // Geographic Boundary
    geographicBoundary: {
      eastBoundary?: string;
      westBoundary?: string;
      southBoundary?: string;
      northBoundary?: string;
    };

    // Construction Items
    constructionItems: Array<{
      sortOrder: number;
      itemName: string;
      areaM2: number;
      notes?: string;
    }>;

    // Report Scale
    reportScale: {
      facilityAreaM2?: number;
      boundaryMethod?: 'OPERATIONAL_CONTROL' | 'FINANCIAL_CONTROL';
      projectLocation?: string;
      emissionBoundaryDesc?: string;
      laborCount?: number;
      workHoursPerShift?: number;
      shiftsPerDay?: number;
      workingDaysPerMonth?: number;
      orgChartImageUrl?: string;
      designCapacity?: string;
      initialCharterCapital?: number;
    };

    // Product Outputs (Sản phẩm/Sản lượng)
    productOutputs?: Array<{
      outputAmount: Value;
      sortOrder: number;
      productName: string;
      unit: string;
      quantity: number;
    }>;

    // Carbon Sinks (Bể hấp thụ KNK)
    carbonSinks?: Array<{
      areaHa: number;
      absorptionFactor?: number;
      isDisplayed?: boolean;
    }>;

    // Emission Scopes (identification only)
    emissionScopes: Array<{
      scope: string;
      category: string;
      sourceName?: string;
      activityOrEquipment?: string;
      ghgEmitted: string;
      notes?: string;
    }>;
  };

  // Scope 1 Emissions
  scope1Data: {
    stationaryCombustion: Array<{
      fuelEmissionFactorId: number;
      amount: number;
      unit: string;
      dataSource?: string;
    }>;
    mobileCombustion: Array<{
      fuelEmissionFactorId: number;
      amount: number;
      unit: string;
      dataSource?: string;
    }>;
    refrigerantLeakage: Array<{
      month: number;
      sourceName?: string;
      refrigerantType: string;
      rechargeAmount: number;
      equipmentCount?: number;
      dataSource?: string;
      refrigerantFactorId?: number;
    }>;
    wastewater: Array<{
      month: number;
      workingDays: number;
      employeeCount: number;
      dataSource?: string;
      wastewaterFactorId?: number;
    }>;
  };

  // Scope 2 Emissions
  scope2Data: {
    electricity: Array<{
      month: number;
      electricityAmount: number;
      unit: string;
      dataSource?: string;
      electricityFactorId?: number;
    }>;
  };

  // Scope 3 Emissions (user inputs directly in tCO2e)
  scope3Data?: {
    indirectEmissions: Array<{
      category: string; // 'CAT3_TRANSPORT', 'CAT4_EXTERNAL_USE', 'CAT5_ORG_PRODUCTS', 'CAT6_OTHER'
      itemName: string;
      emissionValue: number;
      unit?: string; // defaults to 'tCO2e'
    }>;
  };
}

@Injectable()
export class FacilityBatchService {
  constructor(
    private prisma: PrismaService,
    private uploadService: UploadService,
    private scope1Calculation: Scope1EmissionCalculationService,
    private scope2Calculation: Scope2EmissionCalculationService,
    private uncertaintyService: UncertaintyService,
  ) {}

  async createCompleteFacility(dto: CompleteFacilityDto) {
    return await this.prisma.$transaction(async (tx) => {
      // 1. Get or Create Facility
      let facility;
      if (dto.facilityId) {
        // Reuse existing facility
        facility = await tx.facility.findUnique({
          where: { id: BigInt(dto.facilityId) },
        });
        if (!facility) {
          throw new Error(`Facility with ID ${dto.facilityId} not found`);
        }
        // Optionally update facility info
        facility = await tx.facility.update({
          where: { id: BigInt(dto.facilityId) },
          data: {
            name: dto.facilityName,
            capacity: dto.capacity,
            address: dto.address,
            provinceCode: dto.provinceCode,
            districtCode: dto.districtCode,
            businessLicense: dto.businessLicense,
          },
        });
      } else {
        // Create new facility
        facility = await tx.facility.create({
          data: {
            companyId: BigInt(dto.companyId),
            name: dto.facilityName,
            capacity: dto.capacity,
            address: dto.address,
            provinceCode: dto.provinceCode,
            districtCode: dto.districtCode,
            businessLicense: dto.businessLicense,
          },
        });
      }

      // 2. Upsert Legal Representative (update if facility exists, create if new)
      if (dto.facilityId) {
        // For existing facility: delete old legal rep and create new one (simpler than update)
        await tx.legalRepresentative.deleteMany({
          where: { facilityId: facility.id },
        });
      }
      await tx.legalRepresentative.create({
        data: {
          facilityId: facility.id,
          fullName: dto.legalRep.fullName,
          dateOfBirth: dto.legalRep.dateOfBirth
            ? new Date(dto.legalRep.dateOfBirth)
            : undefined,
          nationality: dto.legalRep.nationality,
          positionTitle: dto.legalRep.positionTitle,
          contactAddress: dto.legalRep.contactAddress,
          phone: dto.legalRep.phone,
          email: dto.legalRep.email,
        },
      });

      // 3. Upsert Equipment (replace all for existing facility)
      if (dto.facilityId) {
        await tx.equipment.deleteMany({
          where: { facilityId: facility.id },
        });
      }
      if (dto.equipments && dto.equipments.length > 0) {
        await tx.equipment.createMany({
          data: dto.equipments.map((eq) => ({
            facilityId: facility.id,
            equipmentName: eq.equipmentName,
            brand: eq.brand,
            capacity: eq.capacity,
            fuelType: eq.fuelType,
            quantity: eq.quantity,
            notes: eq.notes,
          })),
        });
      }

      // 4. Upsert Production Processes (replace all for existing facility)
      if (dto.facilityId) {
        await tx.productionProcess.deleteMany({
          where: { facilityId: facility.id },
        });
      }
      if (dto.productionProcesses && dto.productionProcesses.length > 0) {
        await tx.productionProcess.createMany({
          data: dto.productionProcesses.map((process) => ({
            facilityId: facility.id,
            processImageUrl: process.processImageUrl,
            description: process.description,
          })),
        });
      }

      // 5. Upsert Wastewater Treatment Processes (replace all for existing facility)
      if (dto.facilityId) {
        await tx.wastewaterTreatmentProcess.deleteMany({
          where: { facilityId: facility.id },
        });
      }
      if (dto.wastewaterProcesses && dto.wastewaterProcesses.length > 0) {
        await tx.wastewaterTreatmentProcess.createMany({
          data: dto.wastewaterProcesses.map((process) => ({
            facilityId: facility.id,
            treatmentType: process.treatmentType,
            hasTreatment: process.hasTreatment,
            processImageUrl: process.processImageUrl,
            description: process.description,
          })),
        });
      }

      // 6. Create GHG Report
      const ghgReport = await tx.ghgReport.create({
        data: {
          facilityId: facility.id,
          reportYear: dto.ghgReport.reportYear,
          periodStart: new Date(dto.ghgReport.periodStart),
          periodEnd: new Date(dto.ghgReport.periodEnd),
          controlMethod: dto.ghgReport.controlMethod,
          description: dto.ghgReport.description,
        },
      });

      // 7. Create Geographic Boundary
      await tx.reportGeographicBoundary.create({
        data: {
          ghgReportId: ghgReport.id,
          ...dto.reportData.geographicBoundary,
        },
      });

      // 8. Create Construction Items
      if (dto.reportData.constructionItems.length > 0) {
        await tx.reportConstructionItem.createMany({
          data: dto.reportData.constructionItems.map((item) => ({
            ghgReportId: ghgReport.id,
            sortOrder: item.sortOrder,
            itemName: item.itemName,
            areaM2: new Decimal(item.areaM2),
            notes: item.notes,
          })),
        });
      }

      // 9. Create Report Scale
      const reportScale = await tx.reportScale.create({
        data: {
          ghgReportId: ghgReport.id,
          facilityAreaM2: dto.reportData.reportScale.facilityAreaM2
            ? new Decimal(dto.reportData.reportScale.facilityAreaM2)
            : undefined,
          boundaryMethod: dto.reportData.reportScale.boundaryMethod,
          projectLocation: dto.reportData.reportScale.projectLocation,
          emissionBoundaryDesc: dto.reportData.reportScale.emissionBoundaryDesc,
          laborCount: dto.reportData.reportScale.laborCount,
          work_hours_per_shift: dto.reportData.reportScale.workHoursPerShift,
          shifts_per_day: dto.reportData.reportScale.shiftsPerDay,
          working_days_per_month:
            dto.reportData.reportScale.workingDaysPerMonth,
          orgChartImageUrl: dto.reportData.reportScale.orgChartImageUrl,
          designCapacity: dto.reportData.reportScale.designCapacity,
          initialCharterCapital: dto.reportData.reportScale
            .initialCharterCapital
            ? new Decimal(dto.reportData.reportScale.initialCharterCapital)
            : undefined,
        },
      });

      // 9a. Create Product Outputs
      if (
        dto.reportData.productOutputs &&
        dto.reportData.productOutputs.length > 0
      ) {
        await tx.scaleProductOutput.createMany({
          data: dto.reportData.productOutputs
            .filter(
              (item) =>
                item.outputAmount !== undefined && item.outputAmount !== null,
            )
            .map((item) => {
              const outputAmount =
                typeof item.outputAmount === 'number'
                  ? item.outputAmount
                  : parseFloat(item.outputAmount as string);

              return {
                reportScaleId: reportScale.id,
                sortOrder: item.sortOrder,
                productName: item.productName,
                unit: item.unit,
                outputAmount: new Decimal(outputAmount),
              };
            }),
        });
      }

      // 9b. Create Carbon Sinks
      if (dto.reportData.carbonSinks && dto.reportData.carbonSinks.length > 0) {
        await tx.scaleCarbonSink.createMany({
          data: dto.reportData.carbonSinks
            .filter((item) => item.areaHa !== undefined && item.areaHa !== null)
            .map((item) => {
              const absorptionFactor = item.absorptionFactor ?? 2.0;
              const areaHa =
                typeof item.areaHa === 'number'
                  ? item.areaHa
                  : parseFloat(item.areaHa);
              const absorptionTCo2 = areaHa * absorptionFactor;
              const isDisplayed = item.isDisplayed ?? true;

              return {
                reportScaleId: reportScale.id,
                areaHa: new Decimal(areaHa),
                absorptionFactor: new Decimal(absorptionFactor),
                absorptionTCo2: new Decimal(absorptionTCo2),
                isDisplayed,
              };
            }),
        });
      }

      // 10. Create Emission Scopes (identification)
      if (dto.reportData.emissionScopes.length > 0) {
        await tx.ghgEmissionScope.createMany({
          data: dto.reportData.emissionScopes.map((scope) => ({
            ghgReportId: ghgReport.id,
            scope: scope.scope,
            category: scope.category,
            sourceName: scope.sourceName,
            activityOrEquipment: scope.activityOrEquipment,
            ghgEmitted: scope.ghgEmitted,
            notes: scope.notes,
          })),
        });
      }

      // 11. Process Scope 1 - Stationary Combustion WITH CALCULATIONS
      for (const item of dto.scope1Data.stationaryCombustion) {
        const factor = await tx.fuelEmissionFactor.findUnique({
          where: { id: BigInt(item.fuelEmissionFactorId) },
        });

        if (factor) {
          const calculations = this.scope1Calculation.calculateEmissions(
            new Decimal(item.amount).toNumber(),
            {
              density: factor.density.toNumber(),
              nvc: factor.nvc.toNumber(),
              efCo2: factor.efCo2.toNumber(),
              efCh4: factor.efCh4.toNumber(),
              efN2o: factor.efN2o.toNumber(),
              gwpCh4: (factor.gwpCh4 || new Decimal(27.9)).toNumber(),
              gwpN2o: (factor.gwpN2o || new Decimal(273)).toNumber(),
            },
          );

          await tx.scope1StationaryCombustion.create({
            data: {
              ghgReportId: ghgReport.id,
              fuelEmissionFactorId: BigInt(item.fuelEmissionFactorId),
              amount: new Decimal(item.amount),
              unit: item.unit,
              dataSource: item.dataSource,
              density: factor.density,
              nvc: factor.nvc,
              efCo2: factor.efCo2,
              efCh4: factor.efCh4,
              efN2o: factor.efN2o,
              gwpCh4: factor.gwpCh4 || new Decimal(27.9),
              gwpN2o: factor.gwpN2o || new Decimal(273),
              mass: new Decimal(calculations.mass),
              energyConsumed: new Decimal(calculations.energyConsumed),
              emissionCo2: new Decimal(calculations.emissionCo2),
              emissionCh4: new Decimal(calculations.emissionCh4),
              emissionN2o: new Decimal(calculations.emissionN2o),
              emissionCo2e: new Decimal(calculations.emissionCo2e),
            },
          });
        }
      }

      // 12. Process Scope 1 - Mobile Combustion WITH CALCULATIONS
      for (const item of dto.scope1Data.mobileCombustion) {
        const factor = await tx.fuelEmissionFactor.findUnique({
          where: { id: BigInt(item.fuelEmissionFactorId) },
        });

        if (factor) {
          const calculations = this.scope1Calculation.calculateEmissions(
            new Decimal(item.amount).toNumber(),
            {
              density: factor.density.toNumber(),
              nvc: factor.nvc.toNumber(),
              efCo2: factor.efCo2.toNumber(),
              efCh4: factor.efCh4.toNumber(),
              efN2o: factor.efN2o.toNumber(),
              gwpCh4: (factor.gwpCh4 || new Decimal(27.9)).toNumber(),
              gwpN2o: (factor.gwpN2o || new Decimal(273)).toNumber(),
            },
          );

          await tx.scope1MobileCombustion.create({
            data: {
              ghgReportId: ghgReport.id,
              fuelEmissionFactorId: BigInt(item.fuelEmissionFactorId),
              amount: new Decimal(item.amount),
              unit: item.unit,
              dataSource: item.dataSource,
              density: factor.density,
              nvc: factor.nvc,
              efCo2: factor.efCo2,
              efCh4: factor.efCh4,
              efN2o: factor.efN2o,
              gwpCh4: factor.gwpCh4 || new Decimal(27.9),
              gwpN2o: factor.gwpN2o || new Decimal(273),
              mass: new Decimal(calculations.mass),
              energyConsumed: new Decimal(calculations.energyConsumed),
              emissionCo2: new Decimal(calculations.emissionCo2),
              emissionCh4: new Decimal(calculations.emissionCh4),
              emissionN2o: new Decimal(calculations.emissionN2o),
              emissionCo2e: new Decimal(calculations.emissionCo2e),
            },
          });
        }
      }

      // 13. Process Scope 1 - Refrigerant Leakage WITH CALCULATIONS
      for (const item of dto.scope1Data.refrigerantLeakage) {
        const factor = item.refrigerantFactorId
          ? await tx.refrigerantFactor.findUnique({
              where: { id: BigInt(item.refrigerantFactorId) },
            })
          : null;

        if (factor) {
          const emissionCo2e =
            this.scope1Calculation.calculateRefrigerantLeakage(
              new Decimal(item.rechargeAmount),
              factor.gwp,
              factor.hscd,
            );

          await tx.scope1RefrigerantLeakage.create({
            data: {
              ghgReportId: ghgReport.id,
              refrigerantFactorId: BigInt(item.refrigerantFactorId!),
              month: item.month,
              sourceName: item.sourceName,
              refrigerantType: item.refrigerantType,
              rechargeAmount: new Decimal(item.rechargeAmount),
              equipmentCount: item.equipmentCount,
              dataSource: item.dataSource,
              gwp: factor.gwp,
              hscd: factor.hscd,
              emissionCo2e,
            },
          });
        }
      }

      // 14. Process Scope 1 - Wastewater WITH CALCULATIONS
      for (const item of dto.scope1Data.wastewater) {
        const factor = item.wastewaterFactorId
          ? await tx.wastewaterFactor.findUnique({
              where: { id: BigInt(item.wastewaterFactorId) },
            })
          : null;

        if (factor) {
          const { wastewaterVolume, emissionCo2e } =
            this.scope1Calculation.calculateWastewaterEmission(
              item.workingDays,
              item.employeeCount,
              factor.waterPerEmpDay,
              factor.efCo2ePerM3,
            );

          await tx.domesticWastewaterEmission.create({
            data: {
              ghgReportId: ghgReport.id,
              wastewaterFactorId: BigInt(item.wastewaterFactorId!),
              month: item.month,
              workingDays: item.workingDays,
              employeeCount: item.employeeCount,
              dataSource: item.dataSource,
              waterPerEmpDay: factor.waterPerEmpDay,
              efCo2ePerM3: factor.efCo2ePerM3,
              wastewaterVolume,
              emissionCo2e,
            },
          });
        }
      }

      // 15. Process Scope 2 - Electricity WITH CALCULATIONS
      for (const item of dto.scope2Data.electricity) {
        const factor = item.electricityFactorId
          ? await tx.electricityEmissionFactor.findUnique({
              where: { id: BigInt(item.electricityFactorId) },
            })
          : null;

        if (factor) {
          const emissionCo2e =
            this.scope2Calculation.calculateElectricityEmission(
              new Decimal(item.electricityAmount),
              factor.efCo2PerKwh,
              factor.unitType || 'kgCO2/kWh',
            );

          await tx.scope2ElectricityEmission.create({
            data: {
              ghgReportId: ghgReport.id,
              electricityFactorId: BigInt(item.electricityFactorId!),
              month: item.month,
              electricityAmount: new Decimal(item.electricityAmount),
              unit: item.unit,
              dataSource: item.dataSource,
              efCo2PerKwh: factor.efCo2PerKwh,
              emissionCo2e,
            },
          });
        }
      }

      // 16. Process Scope 3 - Indirect Emissions (user inputs directly in tCO2e)
      if (
        dto.scope3Data?.indirectEmissions &&
        dto.scope3Data.indirectEmissions.length > 0
      ) {
        await tx.scope3IndirectEmission.createMany({
          data: dto.scope3Data.indirectEmissions.map((item) => ({
            ghgReportId: ghgReport.id,
            category: item.category as any, // Cast to Prisma enum
            itemName: item.itemName,
            emissionValue: new Decimal(item.emissionValue),
            unit: item.unit || 'tCO2e',
          })),
        });
      }

      return {
        facility,
        ghgReport,
        message: 'Facility and all related data created successfully',
      };
    });
    // Note: We cannot call uncertaintyService inside transaction
    // So we calculate uncertainty after transaction completes
    // But we need to get the ghgReportId first
  }

  async createCompleteFacilityWithUncertainty(dto: CompleteFacilityDto) {
    // 1. Create facility and all data in transaction
    const result = await this.createCompleteFacility(dto);

    // 2. Calculate uncertainty after transaction completes
    try {
      const uncertaintyResult =
        await this.uncertaintyService.calculateUncertaintyForReport(
          result.ghgReport.id,
        );

      return {
        ...result,
        uncertainty: uncertaintyResult,
      };
    } catch (error) {
      console.error('Failed to calculate uncertainty:', error);
      return result; // Return without uncertainty if calculation fails
    }
  }
}
