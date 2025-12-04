import { api } from './api';
import { FacilityFormData } from '../pages/Dashboard/Facilities/AddFacility/types';

// Helper: Map fuel name to emission factor ID
const getFuelFactorId = async (fuelName: string, combustionType: 'stationary' | 'mobile'): Promise<number> => {
  try {
    const response = await api.get('/fuel-emission-factors', {
      params: { combustionType }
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
      console.warn(`Fuel factor not found for: ${fuelName} (mapped: ${mappedName})`);
      return 1; // Fallback
    }
    
    return factor.id;
  } catch (error) {
    console.error('Error fetching fuel factors:', error);
    return 1; // Fallback
  }
};

// Helper: Map refrigerant name to factor ID
const getRefrigerantFactorId = async (refrigerantType: string): Promise<number> => {
  try {
    const response = await api.get('/refrigerant-factors');
    const factors = response.data;
    const factor = factors.find((f: any) => f.refrigerantType === refrigerantType);
    return factor?.id || 1;
  } catch (error) {
    console.error('Error fetching refrigerant factors:', error);
    return 1;
  }
};

export interface CompleteFacilityPayload {
  companyId: number;
  facilityName: string;
  capacity: string;
  address: string;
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
export const transformFormToPayload = async (form: FacilityFormData, companyId: number): Promise<CompleteFacilityPayload> => {
  // Fetch factor IDs for all fuels
  const stationaryFactorIds = await Promise.all(
    form.fixedCombustion.map(item => getFuelFactorId(item.fuelType, 'stationary'))
  );
  
  const mobileFactorIds = await Promise.all(
    form.mobileCombustion.map(item => getFuelFactorId(item.fuelType, 'mobile'))
  );
  
  const refrigerantFactorIds = await Promise.all(
    form.fugitiveEmissions.map(item => getRefrigerantFactorId(item.refrigerant))
  );

  return {
    companyId,
    facilityName: form.facilityName,
    capacity: form.capacity,
    address: form.address,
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

    equipments: form.machineList.map(machine => ({
      equipmentName: machine.name,
      brand: machine.brand || undefined,
      capacity: machine.capacity || undefined,
      fuelType: machine.fuelType || undefined,
      quantity: machine.quantity ? parseInt(machine.quantity) : undefined,
      notes: undefined,
    })),

    productionProcesses: form.productionProcesses
      .filter(p => p.imageUrl || p.description)
      .map(p => ({
        processImageUrl: p.imageUrl,
        description: p.description || undefined,
      })),

    wastewaterProcesses: form.wastewaterProcesses
      .filter(p => p.treatmentType || p.imageUrl || p.description)
      .map(p => ({
        treatmentType: p.treatmentType === 'OTHER' && p.customTreatmentType 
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
        .filter(item => item.name && item.area)
        .map((item, index) => ({
          sortOrder: index + 1,
          itemName: item.name,
          areaM2: parseFloat(item.area),
          notes: undefined,
        })),

      reportScale: {
        facilityAreaM2: form.landArea ? parseFloat(form.landArea) : undefined,
        boundaryMethod: form.boundaryMethod,
        projectLocation: form.projectLocation || undefined,
        emissionBoundaryDesc: form.reportBoundaryDescription || undefined,
        laborCount: form.workerCount ? parseInt(form.workerCount) : undefined,
        workHoursPerShift: form.workHoursPerShift ? parseInt(form.workHoursPerShift) : undefined,
        shiftsPerDay: form.shiftsPerDay ? parseInt(form.shiftsPerDay) : undefined,
        workingDaysPerMonth: form.workingDaysPerMonth ? parseInt(form.workingDaysPerMonth) : undefined,
        orgChartImageUrl: form.orgChartImageUrl || undefined,
        designCapacity: form.designCapacity || undefined,
        initialCharterCapital: form.initialCapital ? parseFloat(form.initialCapital) : undefined,
      },

      emissionScopes: form.emissionSources.map(source => ({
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
        .filter(item => item.val1 && item.val2)
        .map(item => ({
          month: item.month,
          workingDays: parseInt(item.val1),
          employeeCount: parseInt(item.val2),
          dataSource: undefined,
          wastewaterFactorId: 1, // TODO: Map actual factor ID
        })),
    },

    scope2Data: {
      electricity: form.electricity
        .filter(item => item.val1)
        .map(item => ({
          month: item.month,
          electricityAmount: parseFloat(item.val1),
          unit: 'kWh',
          dataSource: item.dataSource || undefined,
          electricityFactorId: 1, // TODO: Map actual factor ID
        })),
    },

    scope3Data: {
      indirectEmissions: (form.scope3Emissions || [])
        .filter(item => item.itemName && item.emissionValue)
        .map(item => ({
          category: item.category,
          itemName: item.itemName,
          emissionValue: parseFloat(item.emissionValue),
          unit: item.unit || 'tCO2e',
        })),
    },
  };
};

/**
 * Upload process image
 */
export const uploadProcessImage = async (file: File): Promise<{ url: string }> => {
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
export const createCompleteFacility = async (payload: CompleteFacilityPayload) => {
  const response = await api.post('/facilities/complete', payload);
  return response.data;
};

/**
 * Main save handler - upload images first, then submit data
 */
export const saveCompleteFacility = async (
  form: FacilityFormData,
  companyId: number
): Promise<{ success: boolean; data?: any; error?: string }> => {
  try {
    // 1. Upload production process images
    const updatedProductionProcesses = await Promise.all(
      form.productionProcesses.map(async (process) => {
        if (process.image) {
          const result = await uploadProcessImage(process.image);
          return { ...process, imageUrl: result.url };
        }
        return process;
      })
    );

    // 2. Upload wastewater treatment images
    const updatedWastewaterProcesses = await Promise.all(
      form.wastewaterProcesses.map(async (process) => {
        if (process.image) {
          const result = await uploadProcessImage(process.image);
          return { ...process, imageUrl: result.url };
        }
        return process;
      })
    );

    // 3. Upload org chart image if exists
    let orgChartImageUrl = form.orgChartImageUrl;
    if (form.orgChartImage) {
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
      companyId
    );

    // 5. Submit complete facility data
    const data = await createCompleteFacility(payload);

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
