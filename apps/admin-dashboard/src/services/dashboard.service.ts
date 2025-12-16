import {api} from './api';

export interface MonthlyEmissionsResponse {
  wastewaterMonthly: number[];
  electricityMonthly: number[];
}

export const dashboardService = {
  getMonthlyEmissions: async (): Promise<MonthlyEmissionsResponse> => {
    const response = await api.get('/dashboard/monthly-emissions');
    return response.data;
  },
};
