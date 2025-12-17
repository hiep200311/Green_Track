import {api} from './api';

export interface CompanyEmissionCategory {
  id: number;
  companyId: number;
  categoryCode: string | null; // null for SCOPE3
  scope: string;
  isEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export const companyEmissionCategoryService = {
  async getCompanyCategories(companyId: number): Promise<CompanyEmissionCategory[]> {
    const response = await api.get(`/companies/${companyId}/emission-categories`);
    return response.data;
  },

  async updateCompanyCategory(
    companyId: number,
    categoryCode: string,
    isEnabled: boolean
  ): Promise<CompanyEmissionCategory> {
    const response = await api.put(`/companies/${companyId}/emission-categories/${categoryCode}`, {
      isEnabled,
    });
    return response.data;
  },

  async initializeDefaultCategories(companyId: number): Promise<CompanyEmissionCategory[]> {
    const response = await api.post(`/companies/${companyId}/emission-categories/initialize`);
    return response.data;
  },
};
