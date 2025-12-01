import { api } from './api';
import { FacilityFormData } from '../pages/Dashboard/Facilities/AddFacility/types';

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

  productionProcess?: {
    processImageUrl?: string;
    description?: string;
  };

  wastewaterTreatment?: {
    hasTreatment: boolean;
    processImageUrl?: string;
    description?: string;
  };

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
}

/**
 * Transform frontend form data to API payload
 */
export const transformFormToPayload = (form: FacilityFormData, companyId: number): CompleteFacilityPayload => {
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

    productionProcess: form.productionImageUrl || form.productionDescription
      ? {
          processImageUrl: form.productionImageUrl,
          description: form.productionDescription || undefined,
        }
      : undefined,

    wastewaterTreatment: form.hasWastewaterTreatment
      ? {
          hasTreatment: true,
          processImageUrl: form.wastewaterTreatmentImageUrl,
          description: form.wastewaterTreatmentDescription || undefined,
        }
      : undefined,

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
      stationaryCombustion: form.fixedCombustion.map(item => ({
        fuelEmissionFactorId: 1, // TODO: Map actual factor ID
        amount: parseFloat(item.activityData),
        unit: item.unit,
        dataSource: item.dataSource || undefined,
      })),
      mobileCombustion: form.mobileCombustion.map(item => ({
        fuelEmissionFactorId: 1, // TODO: Map actual factor ID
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
        refrigerantFactorId: 1, // TODO: Map actual factor ID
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
    // 1. Upload production image if exists
    let productionImageUrl = form.productionImageUrl;
    if (form.productionImage) {
      const result = await uploadProcessImage(form.productionImage);
      productionImageUrl = result.url;
    }

    // 2. Upload wastewater treatment image if exists
    let wastewaterImageUrl = form.wastewaterTreatmentImageUrl;
    if (form.wastewaterTreatmentImage) {
      const result = await uploadProcessImage(form.wastewaterTreatmentImage);
      wastewaterImageUrl = result.url;
    }

    // 3. Transform form data with uploaded image URLs
    const payload = transformFormToPayload(
      {
        ...form,
        productionImageUrl,
        wastewaterTreatmentImageUrl: wastewaterImageUrl,
      },
      companyId
    );

    // 4. Submit complete facility data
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
