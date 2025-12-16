import { api } from './api';

export interface Company {
  id: string;
  name: string;
  sector: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  postalCode: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateCompanyDto {
  name?: string;
  sector?: string | null;
  country?: string | null;
  state?: string | null;
  city?: string | null;
  address?: string | null;
  postalCode?: string | null;
}

export const companyService = {
  async getCompany(companyId: string): Promise<Company> {
    const response = await api.get(`/companies/${companyId}`);
    return response.data;
  },

  async updateCompany(companyId: string, data: UpdateCompanyDto): Promise<Company> {
    const response = await api.patch(`/companies/${companyId}`, data);
    return response.data;
  },
};
