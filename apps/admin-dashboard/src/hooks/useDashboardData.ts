import { useMemo, useState, useEffect } from 'react';
import {
  ScopeSummary,
  EmissionCategorySummary,
} from '@/services/emissions.service';
import { useDashboardContext } from '@/contexts/DashboardContext';
import { dashboardService } from '@/services/dashboard.service';

interface UseDashboardDataResult {
  facilities: any[];
  emissionSummaries: any[];
  loading: boolean;
  error: string | null;
  totalEmissions: number;
  activeFacilities: number;
  scopeBreakdown: {
    scope1: number;
    scope2: number;
    scope3: number;
  };
  emissionSources: {
    label: string;
    value: number;
    color: string;
  }[];
  wastewaterMonthly: number[];
  electricityMonthly: number[];
  refresh: () => Promise<void>;
}

export const useDashboardData = (): UseDashboardDataResult => {
  const { facilities, emissionSummaries, loading, error, refreshDashboard } =
    useDashboardContext();
  
  const [wastewaterMonthly, setWastewaterMonthly] = useState<number[]>(Array(12).fill(0));
  const [electricityMonthly, setElectricityMonthly] = useState<number[]>(Array(12).fill(0));
  const [monthlyDataLoading, setMonthlyDataLoading] = useState(true);

  // Fetch real monthly emission data from API
  useEffect(() => {
    const fetchMonthlyData = async () => {
      try {
        setMonthlyDataLoading(true);
        const data = await dashboardService.getMonthlyEmissions();
        setWastewaterMonthly(data.wastewaterMonthly);
        setElectricityMonthly(data.electricityMonthly);
      } catch (error) {
        console.error('Failed to fetch monthly emissions:', error);
        // Keep default zero arrays on error
      } finally {
        setMonthlyDataLoading(false);
      }
    };

    fetchMonthlyData();
  }, []);

  const totalEmissions = useMemo(
    () =>
      emissionSummaries.reduce(
        (acc, curr) => acc + (curr.totalEmissionCo2e || 0),
        0,
      ),
    [emissionSummaries],
  );

  const activeFacilities = useMemo(
    () =>
      facilities.filter((f) => f.ghgReports && f.ghgReports.length > 0).length,
    [facilities],
  );

  const scopeBreakdown = useMemo(
    () =>
      emissionSummaries.reduce(
        (acc, summary) => {
          summary.scopes.forEach((scope: ScopeSummary) => {
            if (scope.scopeId === 'scope-1')
              acc.scope1 += scope.totalEmissionCo2e;
            if (scope.scopeId === 'scope-2')
              acc.scope2 += scope.totalEmissionCo2e;
            if (scope.scopeId === 'scope-3')
              acc.scope3 += scope.totalEmissionCo2e;
          });
          return acc;
        },
        { scope1: 0, scope2: 0, scope3: 0 },
      ),
    [emissionSummaries],
  );

  const emissionSources = useMemo(() => {
    const categoryMap = new Map<string, number>();
    emissionSummaries.forEach((summary) => {
      summary.scopes.forEach((scope: ScopeSummary) => {
        scope.categories.forEach((cat: EmissionCategorySummary) => {
          const current = categoryMap.get(cat.categoryName) || 0;
          categoryMap.set(cat.categoryName, current + cat.totalEmissionCo2e);
        });
      });
    });

    const topCategories = Array.from(categoryMap.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    const colors = ['#3b82f6', '#10b981', '#a5b4fc', '#2dd4bf', '#f43f5e'];

    return topCategories.map((item, index) => ({
      ...item,
      color: colors[index % colors.length],
    }));
  }, [emissionSummaries]);

  return {
    facilities,
    emissionSummaries,
    loading: loading || monthlyDataLoading,
    error,
    totalEmissions,
    activeFacilities,
    scopeBreakdown,
    emissionSources,
    wastewaterMonthly,
    electricityMonthly,
    refresh: refreshDashboard,
  };
};
