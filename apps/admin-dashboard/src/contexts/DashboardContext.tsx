import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { FacilityEmissionSummary } from '@/services/emissions.service';

interface DashboardContextType {
  facilities: any[];
  emissionSummaries: FacilityEmissionSummary[];
  loading: boolean;
  error: string | null;
  refreshDashboard: () => Promise<void>;
}

const DashboardContext = createContext<DashboardContextType | undefined>(
  undefined,
);

export const DashboardProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [facilities, setFacilities] = useState<any[]>([]);
  const [emissionSummaries, setEmissionSummaries] = useState<
    FacilityEmissionSummary[]
  >([]);
  const [loading, setLoading] = useState(true); // Initial load
  const [error, setError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  const fetchData = useCallback(async () => {
    // If we already have data and this is just a refresh, we might want to keep showing data
    // But if it's the first load, show loading.
    setLoading(true);
    setError(null);

    try {
      const facilitiesResponse = await api.get('/facilities', {
        params: { companyId: user?.companyId },
      });
      const facilitiesData = facilitiesResponse.data;
      setFacilities(facilitiesData);

      if (facilitiesData.length > 0) {
        // Optimize: Fetch all summaries in one request instead of N requests
        if (user?.companyId) {
          try {
            const summariesResponse = await api.get(
              `/emissions/company/${user.companyId}`,
            );
            setEmissionSummaries(summariesResponse.data);
          } catch (error) {
            console.error('Failed to fetch company emission summaries:', error);
            // Fallback or empty on error
            setEmissionSummaries([]);
          }
        } else {
          // Fallback for cases without companyId (e.g., admin view or mixed)
          // For now, avoid spamming the API.
          console.warn('No companyId found for bulk emission fetch');
          setEmissionSummaries([]);
        }
      } else {
        setEmissionSummaries([]);
      }
    } catch (err: any) {
      console.error('Error fetching dashboard data:', err);
      setError('Không thể tải dữ liệu bảng điều khiển.');
    } finally {
      setLoading(false);
      setInitialized(true);
    }
  }, [user]);

  // Fetch on mount (if user exists)
  useEffect(() => {
    if (user && !initialized) {
      fetchData();
    }
  }, [user, initialized, fetchData]);

  const value = {
    facilities,
    emissionSummaries,
    loading,
    error,
    refreshDashboard: fetchData,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboardContext = () => {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error(
      'useDashboardContext must be used within a DashboardProvider',
    );
  }
  return context;
};
