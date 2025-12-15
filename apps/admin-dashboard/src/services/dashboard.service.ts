import { api } from './api';

export interface DashboardTrend {
  period: string; // T1, T2, etc.
  value: number;
}

export interface DashboardIntensity {
  period: string; // Q1, Q2, etc.
  value: number;
}

export interface DashboardMetrics {
  emissionsTrend: DashboardTrend[];
  emissionIntensity: DashboardIntensity[];
  totalBudget: number;
  budgetUsed: number;
  renewableEnergyRatio: number;
  equipmentEfficiency: number;
  operatingHours: number;
  safetyIncidents: number;
  activityLog: DashboardActivity[];
  renewableEnergyTrend: string;
  efficiencyStatus: string;
  operatingHoursStatus: string;
  safetyStatus: string;
}

export interface DashboardActivity {
  type: 'electricity' | 'water' | 'waste' | 'fuel' | 'gas' | 'other';
  label: string;
  value: number;
  unit: string;
}

export const getDashboardMetrics = async (): Promise<DashboardMetrics> => {
  const response = await api.get('/dashboard/metrics');
  return response.data;
};
