import { api } from './api';
import { FacilityFormData } from '../pages/Dashboard/Facilities/AddFacility/types';

// Helper: Map fuel name to emission factor ID
const getFuelFactorId = async (
  fuelName: string,
  combustionType: 'stationary' | 'mobile',
): Promise<number> => {
  try {
    const response = await api.get('/fuel-emission-factors', {
      params: { combustionType },
    });
    const factors = response.data;

    // Map frontend fuel names to backend fuelType
    const fuelMapping: Record<string, string> = {
      'Dầu DO (Diesel)': 'Dầu DO',
      'Dầu FO (Mazut)': 'Dầu FO',
      'Dầu thô': 'Dầu thô',
      'Xăng (Gasoline)': 'Xăng',
      'Khí hóa lỏng (LPG)': 'Khí Hóa Lỏng', // Fixed: match database casing
      'Khí tự nhiên (NG)': 'Khí tự nhiên',
      'Khí tự nhiên (CNG)': 'Khí tự nhiên',
      'Than đá (Antraxit)': 'Antraxit',
      'Than sub-bitum': 'Than sub-bitum',
      'Sinh khối (Biomass)': 'Sinh khối',
      'Than củi (Charcoal)': 'Than củi',
    };

    const mappedName = fuelMapping[fuelName] || fuelName;
    const factor = factors.find((f: any) => f.fuelType === mappedName);

    if (!factor) {
      console.warn(
        `Fuel factor not found for: ${fuelName} (mapped: ${mappedName})`,
      );
      return 1; // Fallback
    }

    return factor.id;
  } catch (error) {
    console.error('Error fetching fuel factors:', error);
    return 1; // Fallback
  }
};

// Helper: Map refrigerant name to factor ID
const getRefrigerantFactorId = async (
  refrigerantType: string,
): Promise<number> => {
  try {
    const response = await api.get('/refrigerant-factors');
    const factors = response.data;
    const factor = factors.find(
      (f: any) => f.refrigerantType === refrigerantType,
    );
    return factor?.id || 1;
  } catch (error) {
    console.error('Error fetching refrigerant factors:', error);
    return 1;
  }
};

export interface CompleteFacilityPayload {
  facilityId?: number; // Optional: if provided, reuse existing facility instead of creating new one
  companyId: number;
  facilityName: string;
  capacity: string;
  address: string;
  provinceCode?: string;
  districtCode?: string;
  businessLicense: string;

  legalRep: {
    fullName: string;
    dateOfBirth?: string;
    nationality?: string;
    positionTitle?: string;
    contactAddress?: string;
    phone?: string;
    email?: string;
  };

  equipments: Array<{
    equipmentName: string;
    brand?: string;
    capacity?: string;
    fuelType?: string;
    quantity?: number;
    notes?: string;
  }>;

  productionProcesses: Array<{
    processImageUrl?: string;
    description?: string;
  }>;

  wastewaterProcesses: Array<{
    treatmentType: string;
    hasTreatment: boolean;
    processImageUrl?: string;
    description?: string;
  }>;

  ghgReport: {
    reportYear: number;
    periodStart: string;
    periodEnd: string;
    controlMethod: string;
    description?: string;
  };

  reportData: {
    geographicBoundary: {
      eastBoundary?: string;
      westBoundary?: string;
      southBoundary?: string;
      northBoundary?: string;
    };

    constructionItems: Array<{
      sortOrder: number;
      itemName: string;
      areaM2: number;
      notes?: string;
    }>;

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

    productOutputs: Array<{
      sortOrder: number;
      productName: string;
      unit: string;
      outputAmount: number;
    }>;

    carbonSinks: Array<{
      sortOrder: number;
      sinkType: string;
      hasAbsorption: boolean;
      areaHa?: number;
      absorptionRate?: number;
      notes?: string;
    }>;

    emissionScopes: Array<{
      scope: string;
      category: string;
      sourceName?: string;
      activityOrEquipment?: string;
      ghgEmitted: string;
      notes?: string;
    }>;
  };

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

  scope2Data: {
    electricity: Array<{
      month: number;
      electricityAmount: number;
      unit: string;
      dataSource?: string;
      electricityFactorId?: number;
    }>;
  };

  scope3Data: {
    indirectEmissions: Array<{
      category: string;
      itemName: string;
      emissionValue: number;
      unit: string;
    }>;
  };
}

/**
 * Transform frontend form data to API payload
 */
export const transformFormToPayload = async (
  form: FacilityFormData,
  companyId: number,
): Promise<CompleteFacilityPayload> => {
  // Fetch factor IDs for all fuels
  const stationaryFactorIds = await Promise.all(
    form.fixedCombustion.map((item) =>
      getFuelFactorId(item.fuelType, 'stationary'),
    ),
  );

  const mobileFactorIds = await Promise.all(
    form.mobileCombustion.map((item) =>
      getFuelFactorId(item.fuelType, 'mobile'),
    ),
  );

  const refrigerantFactorIds = await Promise.all(
    form.fugitiveEmissions.map((item) =>
      getRefrigerantFactorId(item.refrigerant),
    ),
  );

  return {
    facilityId: form.selectedFacilityId
      ? parseInt(form.selectedFacilityId)
      : undefined,
    companyId,
    facilityName: form.facilityName,
    capacity: form.capacity,
    address: form.address,
    provinceCode: form.provinceCode,
    districtCode: form.districtCode,
    businessLicense: form.businessLicense,

    legalRep: {
      fullName: form.repName,
      dateOfBirth: form.repDob || undefined,
      nationality: form.repNationality || undefined,
      positionTitle: form.repTitle || undefined,
      contactAddress: form.repContactAddress || undefined,
      phone: undefined, // TODO: Add phone field to form
      email: undefined, // TODO: Add email field to form
    },

    equipments: form.machineList.map((machine) => ({
      equipmentName: machine.name,
      brand: machine.brand || undefined,
      capacity: machine.capacity || undefined,
      fuelType: machine.fuelType || undefined,
      quantity: machine.quantity ? parseInt(machine.quantity) : undefined,
      notes: undefined,
    })),

    productionProcesses: form.productionProcesses
      .filter((p) => p.imageUrl || p.description)
      .map((p) => ({
        processImageUrl: p.imageUrl,
        description: p.description || undefined,
      })),

    wastewaterProcesses: form.wastewaterProcesses
      .filter((p) => p.treatmentType || p.imageUrl || p.description)
      .map((p) => ({
        treatmentType:
          p.treatmentType === 'OTHER' && p.customTreatmentType
            ? p.customTreatmentType
            : p.treatmentType,
        hasTreatment: p.hasTreatment,
        processImageUrl: p.imageUrl,
        description: p.description || undefined,
      })),

    ghgReport: {
      reportYear: form.reportYear,
      periodStart: form.reportPeriodStart,
      periodEnd: form.reportPeriodEnd,
      controlMethod: form.reportControlMethod,
      description: form.reportDescription || undefined,
    },

    reportData: {
      geographicBoundary: {
        eastBoundary: form.boundaryEast || undefined,
        westBoundary: form.boundaryWest || undefined,
        southBoundary: form.boundarySouth || undefined,
        northBoundary: form.boundaryNorth || undefined,
      },

      constructionItems: form.infrastructureList
        .filter((item) => item.name && item.area)
        .map((item, index) => ({
          sortOrder: index + 1,
          itemName: item.name,
          areaM2: parseFloat(item.area) || 0,
          notes: undefined,
        })),

      reportScale: {
        facilityAreaM2:
          form.landArea && !isNaN(parseFloat(form.landArea))
            ? parseFloat(form.landArea)
            : undefined,
        boundaryMethod: form.boundaryMethod,
        projectLocation: form.projectLocation || undefined,
        emissionBoundaryDesc: form.reportBoundaryDescription || undefined,
        laborCount: form.workerCount ? parseInt(form.workerCount) : undefined,
        workHoursPerShift: form.workHoursPerShift
          ? parseInt(form.workHoursPerShift)
          : undefined,
        shiftsPerDay: form.shiftsPerDay
          ? parseInt(form.shiftsPerDay)
          : undefined,
        workingDaysPerMonth: form.workingDaysPerMonth
          ? parseInt(form.workingDaysPerMonth)
          : undefined,
        orgChartImageUrl: form.orgChartImageUrl || undefined,
        designCapacity: form.designCapacity || undefined,
        initialCharterCapital:
          form.initialCapital && !isNaN(parseFloat(form.initialCapital))
            ? parseFloat(form.initialCapital)
            : undefined,
      },

      productOutputs: form.productOutputs
        .filter((p) => p.productName && p.outputAmount)
        .map((p, idx) => ({
          sortOrder: idx + 1,
          productName: p.productName,
          unit: p.unit || 'tấn/năm',
          outputAmount:
            typeof p.outputAmount === 'string'
              ? parseFloat(p.outputAmount)
              : p.outputAmount,
        })),

      carbonSinks: form.carbonSinks
        .filter((s) => s.areaHa)
        .map((s, idx) => ({
          sortOrder: idx + 1,
          sinkType: s.sinkType || 'Cây xanh',
          hasAbsorption: true,
          areaHa: parseFloat(s.areaHa),
          absorptionRate: s.absorptionFactor || 2.0,
        })),

      emissionScopes: form.emissionSources.map((source) => ({
        scope: source.scope,
        category: source.category,
        sourceName: source.source || undefined,
        activityOrEquipment: source.activity || undefined,
        ghgEmitted: source.ghg,
        notes: undefined,
      })),
    },

    scope1Data: {
      stationaryCombustion: form.fixedCombustion.map((item, index) => ({
        fuelEmissionFactorId: stationaryFactorIds[index],
        amount: parseFloat(item.activityData),
        unit: item.unit,
        dataSource: item.dataSource || undefined,
      })),
      mobileCombustion: form.mobileCombustion.map((item, index) => ({
        fuelEmissionFactorId: mobileFactorIds[index],
        amount: parseFloat(item.activityData),
        unit: item.unit,
        dataSource: item.dataSource || undefined,
      })),
      refrigerantLeakage: form.fugitiveEmissions.map((item, index) => ({
        month: index + 1, // TODO: Get actual month
        sourceName: item.sourceName || undefined,
        refrigerantType: item.refrigerant,
        rechargeAmount: parseFloat(item.topUpAmount),
        equipmentCount: item.quantity ? parseInt(item.quantity) : undefined,
        dataSource: item.dataSource || undefined,
        refrigerantFactorId: refrigerantFactorIds[index],
      })),
      wastewater: form.wastewater
        .filter((item) => item.val1 && item.val2)
        .map((item) => ({
          month: item.month,
          workingDays: parseInt(item.val1),
          employeeCount: parseInt(item.val2),
          dataSource: item.dataSource || undefined,
          wastewaterFactorId: 1, // TODO: Map actual factor ID
        })),
    },

    scope2Data: {
      electricity: form.electricity
        .filter((item) => item.val1)
        .map((item) => ({
          month: item.month,
          electricityAmount: parseFloat(item.val1),
          unit: 'kWh',
          dataSource: item.dataSource || undefined,
          electricityFactorId: 1, // TODO: Map actual factor ID
        })),
    },

    scope3Data: {
      indirectEmissions: (form.scope3Emissions || [])
        .filter((item) => item.itemName && item.emissionValue)
        .map((item) => ({
          category: item.category,
          itemName: item.itemName,
          emissionValue: parseFloat(item.emissionValue),
          unit: item.unit || 'tCO2e',
          dataSource: item.dataSource || undefined,
        })),
    },
  };
};

/**
 * Upload process image
 */
export const uploadProcessImage = async (
  file: File,
): Promise<{ url: string }> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/upload/process-image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return { url: response.data.url };
};

/**
 * Create complete facility with all related data
 */
export const createCompleteFacility = async (
  payload: CompleteFacilityPayload,
) => {
  const response = await api.post('/facilities/complete', payload);
  return response.data;
};

/**
 * Main save handler - upload images first, then submit data
 */
export const saveCompleteFacility = async (
  form: FacilityFormData,
  companyId: number,
): Promise<{ success: boolean; data?: any; error?: string | string[] }> => {
  try {
    // 1. Upload production process images
    const updatedProductionProcesses = await Promise.all(
      form.productionProcesses.map(async (process) => {
        if (process.image && process.image instanceof File) {
          const result = await uploadProcessImage(process.image);
          return { ...process, imageUrl: result.url };
        }
        return process;
      }),
    );

    // 2. Upload wastewater treatment images
    const updatedWastewaterProcesses = await Promise.all(
      form.wastewaterProcesses.map(async (process) => {
        if (process.image && process.image instanceof File) {
          const result = await uploadProcessImage(process.image);
          return { ...process, imageUrl: result.url };
        }
        return process;
      }),
    );

    // 3. Upload org chart image if exists and is a File
    let orgChartImageUrl = form.orgChartImageUrl;
    if (form.orgChartImage && form.orgChartImage instanceof File) {
      const result = await uploadProcessImage(form.orgChartImage);
      orgChartImageUrl = result.url;
    }

    // 4. Transform form data with uploaded image URLs
    const payload = await transformFormToPayload(
      {
        ...form,
        productionProcesses: updatedProductionProcesses,
        wastewaterProcesses: updatedWastewaterProcesses,
        orgChartImageUrl,
      },
      companyId,
    );

    // 5. Submit complete facility data
    const data = await createCompleteFacility(payload);

    // 6. Auto-recalculate uncertainty after saving emissions
    if (data?.ghgReport?.id) {
      await recalculateUncertainty(data.ghgReport.id.toString());
    }

    return { success: true, data };
  } catch (error: any) {
    console.error('Failed to save facility:', error);
    return {
      success: false,
      error: error.response?.data?.message || error.message || 'Unknown error',
    };
  }
};

// Get all facilities
export const getAllFacilities = async (companyId?: number): Promise<any[]> => {
  try {
    const params = companyId ? { companyId: companyId.toString() } : {};
    const response = await api.get('/facilities', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching facilities:', error);
    throw error;
  }
};

/**
 * Update complete report - update all related data
 */
export const updateCompleteReport = async (
  reportId: string,
  facilityId: string,
  form: FacilityFormData,
): Promise<{ success: boolean; error?: string }> => {
  try {
    // 1. Update Facility basic info
    await api.put(`/facilities/${facilityId}`, {
      name: form.facilityName,
      capacity: form.capacity,
      address: form.address,
      provinceCode: form.provinceCode,
      districtCode: form.districtCode,
      businessLicense: form.businessLicense,
    });

    // 2. Update GHG Report metadata
    await api.put(`/ghg-reports/${reportId}`, {
      reportYear: form.reportYear,
      periodStart: form.reportPeriodStart,
      periodEnd: form.reportPeriodEnd,
      controlMethod: form.reportControlMethod,
      description: form.reportDescription,
    });

    // 3. Update Report Scale
    await api.put(`/report-scale/report/${reportId}`, {
      facilityAreaM2: form.landArea ? parseFloat(form.landArea) : undefined,
      boundaryMethod: form.boundaryMethod || undefined,
      projectLocation: form.projectLocation || undefined,
      emissionBoundaryDesc: form.reportBoundaryDescription || undefined,
      laborCount: form.workerCount ? parseInt(form.workerCount) : undefined,
      workHoursPerShift: form.workHoursPerShift
        ? parseInt(form.workHoursPerShift)
        : undefined,
      shiftsPerDay: form.shiftsPerDay ? parseInt(form.shiftsPerDay) : undefined,
      workingDaysPerMonth: form.workingDaysPerMonth
        ? parseInt(form.workingDaysPerMonth)
        : undefined,
      orgChartImageUrl: form.orgChartImageUrl || undefined,
      designCapacity: form.designCapacity || undefined,
      initialCharterCapital: form.initialCapital
        ? parseFloat(form.initialCapital)
        : undefined,
    });

    // 3a. Update Product Outputs
    const reportScaleResponse = await api.get(
      `/report-scale/report/${reportId}`,
    );
    const reportScaleId = reportScaleResponse.data?.id;

    console.log('📦 Product Outputs - reportScaleId:', reportScaleId);
    console.log('📦 Product Outputs - form data:', form.productOutputs);
    console.log(
      '📦 Product Outputs - form data details:',
      JSON.stringify(form.productOutputs, null, 2),
    );

    if (
      reportScaleId &&
      form.productOutputs &&
      form.productOutputs.length > 0
    ) {
      // Check each item before filtering
      form.productOutputs.forEach((p, idx) => {
        console.log(`📦 Item ${idx}:`, {
          productName: p.productName,
          outputAmount: p.outputAmount,
          hasProductName: !!p.productName,
          hasOutputAmount: !!p.outputAmount,
          allFields: p,
        });
      });

      const validProducts = form.productOutputs.filter((p) => {
        const isValid = p.productName && p.outputAmount;
        console.log(`📦 Filtering item ${p.productName}:`, isValid);
        return isValid;
      });

      console.log('📦 Product Outputs - valid products:', validProducts);
      console.log(
        '📦 Product Outputs - valid products length:',
        validProducts.length,
      );

      if (validProducts.length > 0) {
        const payload = validProducts.map((item, idx) => {
          console.log(
            '📦 Processing item:',
            item,
            'ID type:',
            typeof item.id,
            'ID value:',
            item.id,
          );
          return {
            id: item.id ? parseInt(item.id.toString()) : undefined,
            sortOrder: item.sortOrder || idx + 1,
            productName: item.productName,
            unit: item.unit || 'tấn/năm',
            outputAmount: parseFloat(item.outputAmount),
          };
        });
        console.log('📦 Product Outputs - sending payload:', payload);
        const response = await api.put(
          `/report-scale/${reportScaleId}/product-outputs`,
          payload,
        );
        console.log('📦 Product Outputs - response:', response.data);
      } else {
        console.error('❌ No valid products found after filtering!');
      }
    } else {
      console.error('❌ Missing required data:', {
        hasReportScaleId: !!reportScaleId,
        hasProductOutputs: !!form.productOutputs,
        productOutputsLength: form.productOutputs?.length,
      });
    }

    // 3b. Update Carbon Sinks
    if (reportScaleId && form.carbonSinks && form.carbonSinks.length > 0) {
      const validSinks = form.carbonSinks.filter((s) => s.areaHa);
      console.log('🌳 Carbon Sinks - valid sinks:', validSinks);
      if (validSinks.length > 0) {
        const payload = validSinks.map((item) => {
          console.log(
            '🌳 Processing sink:',
            item,
            'ID type:',
            typeof item.id,
            'ID value:',
            item.id,
          );
          return {
            id: item.id ? parseInt(item.id.toString()) : undefined,
            areaHa: parseFloat(item.areaHa),
            absorptionFactor: item.absorptionFactor || 2.0,
            absorptionTCo2:
              parseFloat(item.areaHa) * (item.absorptionFactor || 2.0),
            isDisplayed: item.isDisplayed ?? true,
          };
        });
        console.log('🌳 Carbon Sinks - sending payload:', payload);
        const response = await api.put(
          `/report-scale/${reportScaleId}/carbon-sinks`,
          payload,
        );
        console.log('🌳 Carbon Sinks - response:', response.data);
      }
    }

    // 4. Update Geographic Boundary
    await api.put(`/report-geographic-boundary/report/${reportId}`, {
      eastBoundary: form.boundaryEast || null,
      westBoundary: form.boundaryWest || null,
      southBoundary: form.boundarySouth || null,
      northBoundary: form.boundaryNorth || null,
    });

    // 5. Update Construction Items (delete all then create new)
    await api.delete(`/report-construction-items/report/${reportId}`);
    if (form.infrastructureList.length > 0) {
      const validItems = form.infrastructureList.filter(
        (item) => item.name && item.area,
      );
      if (validItems.length > 0) {
        await api.post(`/report-construction-items/bulk`, {
          ghgReportId: reportId,
          items: validItems.map((item, idx) => ({
            sortOrder: idx + 1,
            itemName: item.name,
            areaM2: parseFloat(item.area),
          })),
        });
      }
    }

    // 6. Update Emission Scopes (delete all then create new)
    console.log('📋 Deleting existing emission scopes for report:', reportId);
    await api.delete(`/ghg-emission-scopes/report/${reportId}`);
    console.log('📋 emissionSources to save:', form.emissionSources);
    if (form.emissionSources.length > 0) {
      const bulkData = form.emissionSources.map((source) => ({
        ghgReportId: parseInt(reportId),
        scope: source.scope,
        category: source.category,
        sourceName: source.source || null,
        activityOrEquipment: source.activity || null,
        ghgEmitted: source.ghg,
      }));
      console.log('📋 Creating emission scopes with data:', bulkData);
      await api.post(`/ghg-emission-scopes/bulk`, bulkData);
    } else {
      console.log('⚠️ No emission sources to save');
    }

    // 8. Update Scope 1 - Stationary Combustion (delete all then create new)
    console.log('🔥 Updating Scope 1 - Stationary Combustion');
    await api.delete(`/scope1/stationary/report/${reportId}`);
    if (form.fixedCombustion.length > 0) {
      const validFixed = form.fixedCombustion.filter(
        (item) => item.fuelType && item.activityData,
      );
      if (validFixed.length > 0) {
        const stationaryFactorIds = await Promise.all(
          validFixed.map((item) =>
            getFuelFactorId(item.fuelType, 'stationary'),
          ),
        );
        for (let i = 0; i < validFixed.length; i++) {
          const item = validFixed[i];
          await api.post(`/scope1/stationary`, {
            ghgReportId: parseInt(reportId),
            fuelEmissionFactorId: stationaryFactorIds[i],
            amount: parseFloat(item.activityData),
            unit: item.unit,
            dataSource: item.dataSource || undefined,
          });
        }
      }
    }

    // 9. Update Scope 1 - Mobile Combustion
    console.log('🚗 Updating Scope 1 - Mobile Combustion');
    await api.delete(`/scope1/mobile/report/${reportId}`);
    if (form.mobileCombustion.length > 0) {
      const validMobile = form.mobileCombustion.filter(
        (item) => item.fuelType && item.activityData,
      );
      if (validMobile.length > 0) {
        const mobileFactorIds = await Promise.all(
          validMobile.map((item) => getFuelFactorId(item.fuelType, 'mobile')),
        );
        for (let i = 0; i < validMobile.length; i++) {
          const item = validMobile[i];
          await api.post(`/scope1/mobile`, {
            ghgReportId: parseInt(reportId),
            fuelEmissionFactorId: mobileFactorIds[i],
            amount: parseFloat(item.activityData),
            unit: item.unit,
            dataSource: item.dataSource || undefined,
          });
        }
      }
    }

    // 10. Update Scope 1 - Refrigerant Leakage
    console.log('❄️ Updating Scope 1 - Refrigerant Leakage');
    await api.delete(`/scope1/refrigerant-leakage/report/${reportId}`);
    if (form.fugitiveEmissions.length > 0) {
      const validRefrigerant = form.fugitiveEmissions.filter(
        (item) => item.refrigerant && item.topUpAmount,
      );
      if (validRefrigerant.length > 0) {
        for (const item of validRefrigerant) {
          await api.post(`/scope1/refrigerant-leakage`, {
            ghgReportId: parseInt(reportId),
            month: 1, // TODO: Get actual month from form
            sourceName: item.sourceName || undefined,
            refrigerantType: item.refrigerant,
            rechargeAmount: parseFloat(item.topUpAmount),
            equipmentCount: item.quantity ? parseInt(item.quantity) : undefined,
            dataSource: item.dataSource || undefined,
          });
        }
      }
    }

    // 11. Update Scope 1 - Wastewater
    console.log('💧 Updating Scope 1 - Wastewater');
    await api.delete(`/scope1/wastewater/report/${reportId}`);
    const validWastewater = form.wastewater.filter(
      (item) => item.val1 && item.val2,
    );
    if (validWastewater.length > 0) {
      for (const item of validWastewater) {
        await api.post(`/scope1/wastewater`, {
          ghgReportId: parseInt(reportId),
          month: item.month,
          workingDays: parseInt(item.val1),
          employeeCount: parseInt(item.val2),
          dataSource: item.dataSource || undefined,
        });
      }
    }

    // 12. Update Scope 2 - Electricity
    console.log('⚡ Updating Scope 2 - Electricity');
    await api.delete(`/scope2/electricity/report/${reportId}`);
    const validElectricity = form.electricity.filter((item) => item.val1);
    if (validElectricity.length > 0) {
      for (const item of validElectricity) {
        await api.post(`/scope2/electricity`, {
          ghgReportId: parseInt(reportId),
          month: item.month,
          electricityAmount: parseFloat(item.val1),
          unit: 'kWh',
          dataSource: item.dataSource || undefined,
        });
      }
    }

    // 13. Update Scope 3 Indirect Emissions (delete all then create new)
    await api.delete(`/scope3/indirect-emissions/report/${reportId}`);
    if (form.scope3Emissions && form.scope3Emissions.length > 0) {
      const validScope3 = form.scope3Emissions.filter((e) => e.emissionValue);
      if (validScope3.length > 0) {
        await api.post(
          `/scope3/indirect-emissions/batch`,
          validScope3.map((item) => ({
            ghgReportId: parseInt(reportId),
            category: item.category,
            itemName: item.itemName,
            emissionValue: parseFloat(item.emissionValue),
            unit: item.unit || 'tCO2e',
            dataSource: item.dataSource || undefined,
          })),
        );
      }
    }

    // Auto-recalculate uncertainty after updating emissions
    await recalculateUncertainty(reportId);

    return { success: true };
  } catch (error: any) {
    console.error('Failed to update report:', error);
    return {
      success: false,
      error: error.response?.data?.message || error.message || 'Unknown error',
    };
  }
};

/**
 * Recalculate uncertainty for a report
 * Should be called after updating emissions data
 */
export const recalculateUncertainty = async (
  reportId: string,
): Promise<{ success: boolean; error?: string }> => {
  try {
    await api.put(`/ghg-reports/${reportId}/recalculate-uncertainty`);
    return { success: true };
  } catch (error: any) {
    console.error('Failed to recalculate uncertainty:', error);
    return {
      success: false,
      error: error.response?.data?.message || error.message || 'Unknown error',
    };
  }
};

export const getEnabledCategories = async (
  facilityId: string,
): Promise<string[]> => {
  try {
    const response = await api.get(
      `/facilities/${facilityId}/enabled-categories`,
    );
    return response.data.enabledCategories || [];
  } catch (error) {
    console.error('Failed to fetch enabled categories:', error);
    return [];
  }
};
