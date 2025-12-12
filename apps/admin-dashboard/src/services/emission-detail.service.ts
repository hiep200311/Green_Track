import { api } from './api';

// Scope 1 - Stationary Combustion
export interface StationaryCombustionData {
  id: number;
  ghgReportId: number;
  fuelEmissionFactorId: number;
  fuelType: string;
  amount: number;
  unit: string;
  dataSource?: string;
  emissionCo2: number;
  emissionCh4: number;
  emissionN2o: number;
  emissionCo2e: number;
  createdAt: string;
}

export const getStationaryCombustionByReport = async (ghgReportId: number | string): Promise<StationaryCombustionData[]> => {
  try {
    const response = await api.get(`/scope1/stationary/report/${ghgReportId}`);
    return response.data || [];
  } catch (error) {
    console.error('Error fetching stationary combustion data:', error);
    throw error;
  }
};

// Scope 1 - Mobile Combustion
export interface MobileCombustionData {
  id: number;
  ghgReportId: number;
  fuelEmissionFactorId: number;
  fuelType: string;
  amount: number;
  unit: string;
  dataSource?: string;
  emissionCo2: number;
  emissionCh4: number;
  emissionN2o: number;
  emissionCo2e: number;
  createdAt: string;
}

export const getMobileCombustionByReport = async (ghgReportId: number | string): Promise<MobileCombustionData[]> => {
  try {
    const response = await api.get(`/scope1/mobile/report/${ghgReportId}`);
    return response.data || [];
  } catch (error) {
    console.error('Error fetching mobile combustion data:', error);
    throw error;
  }
};

// Scope 1 - Refrigerant Leakage (Rò rỉ môi chất lạnh)
export interface RefrigerantLeakageData {
  id: number;
  ghgReportId: number;
  refrigerantFactorId?: number;
  month: number;
  sourceName?: string;
  refrigerantType: string;
  rechargeAmount: number;
  equipmentCount?: number;
  dataSource?: string;
  gwp?: number;
  hscd?: number;
  emissionCo2e?: number;
  createdAt: string;
}

export const getRefrigerantLeakageByReport = async (ghgReportId: number | string): Promise<RefrigerantLeakageData[]> => {
  try {
    const response = await api.get(`/scope1/refrigerant-leakage/report/${ghgReportId}`);
    return response.data || [];
  } catch (error) {
    console.error('Error fetching refrigerant leakage data:', error);
    throw error;
  }
};

// Scope 1 - Domestic Wastewater Emission
export interface WastewaterEmissionData {
  id: number;
  ghgReportId: number;
  wastewaterFactorId?: number;
  month: number;
  workingDays: number;
  employeeCount: number;
  dataSource?: string;
  waterPerEmpDay?: number;
  efCo2ePerM3?: number;
  wastewaterVolume?: number;
  emissionCo2e?: number;
  createdAt: string;
}

export const getWastewaterEmissionByReport = async (ghgReportId: number | string): Promise<WastewaterEmissionData[]> => {
  try {
    const response = await api.get(`/scope1/wastewater/report/${ghgReportId}`);
    return response.data || [];
  } catch (error) {
    console.error('Error fetching wastewater emission data:', error);
    throw error;
  }
};

// Scope 2 - Electricity Emission
export interface ElectricityEmissionData {
  id: string;
  ghgReportId: string;
  month: number;
  electricityAmount: string;
  unit: string;
  dataSource?: string;
  efCo2PerKwh?: string;
  emissionCo2e?: string;
  createdAt: string;
}

export const getElectricityEmissionByReport = async (ghgReportId: number | string): Promise<ElectricityEmissionData[]> => {
  try {
    const response = await api.get(`/scope2/electricity/report/${ghgReportId}`);
    return response.data || [];
  } catch (error) {
    console.error('Error fetching electricity emission data:', error);
    throw error;
  }
};

// Scope 3 - Indirect Emission
export interface Scope3IndirectEmissionData {
  id: string;
  ghgReportId: string;
  category: string;
  categoryLabel: string;
  itemName: string;
  emissionValue: string; // API returns string
  unit: string;
  createdAt: string;
}

export const getScope3IndirectEmissionByReport = async (ghgReportId: number | string): Promise<Scope3IndirectEmissionData[]> => {
  try {
    const response = await api.get(`/scope3/indirect-emissions/report/${ghgReportId}`);
    return response.data || [];
  } catch (error) {
    console.error('Error fetching scope3 indirect emission data:', error);
    throw error;
  }
};
