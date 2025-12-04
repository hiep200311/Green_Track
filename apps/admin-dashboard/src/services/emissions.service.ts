import { api } from './api';

export interface EmissionCategorySummary {
  categoryId: string;
  categoryName: string;
  totalEmissionCo2e: number;
  hasData: boolean;
  recordCount: number;
}

export interface ScopeSummary {
  scopeId: string;
  scopeName: string;
  categories: EmissionCategorySummary[];
  totalEmissionCo2e: number;
}

export interface FacilityEmissionSummary {
  facilityId: string;
  facilityName: string;
  latestReportYear?: number;
  latestReportId?: string;
  scopes: ScopeSummary[];
  totalEmissionCo2e: number;
}

/**
 * Get emission summary for a specific facility
 */
export const getFacilityEmissionSummary = async (
  facilityId: string
): Promise<FacilityEmissionSummary> => {
  const response = await api.get(`/emissions/facility/${facilityId}`);
  return response.data;
};

/**
 * Get emission summaries for all facilities of a company
 */
export const getCompanyEmissionSummaries = async (
  companyId: string
): Promise<FacilityEmissionSummary[]> => {
  const response = await api.get(`/emissions/company/${companyId}`);
  return response.data;
};
