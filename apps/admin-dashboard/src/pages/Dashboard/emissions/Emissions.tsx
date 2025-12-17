import React, { useState, useEffect } from 'react';
import {
  Filter,
  Calendar,
  Factory,
  Car,
  Snowflake,
  Droplets,
  Zap,
  CircleDashed,
  Loader2,
} from 'lucide-react';
import { EmissionCategory } from '@/mocks/emissionsData';
import DetailView from '../../../components/emissions/DetailView';
import EmissionCard from '../../../components/emissions/EmissionCard';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  getFacilityEmissionSummary,
  FacilityEmissionSummary,
  ScopeSummary,
} from '@/services/emissions.service';
import { getAllFacilities } from '@/services/facility.service';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Facility {
  id: string;
  name: string;
  companyId: number;
}

const EmissionsPage = () => {
  const [selectedCategory, setSelectedCategory] =
    useState<EmissionCategory | null>(null);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(
    null,
  );
  const [selectedYear, setSelectedYear] = useState<string>(
    new Date().getFullYear().toString(),
  );
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [emissionData, setEmissionData] =
    useState<FacilityEmissionSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingFacilities, setLoadingFacilities] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch facilities on mount - CHỈ LẤY CỦA CÔNG TY HIỆN TẠI
  useEffect(() => {
    const fetchFacilities = async () => {
      // Lấy companyId từ AuthContext hoặc localStorage
      const userStr = localStorage.getItem('user');
      const companyId = userStr ? JSON.parse(userStr).companyId : null;

      if (!companyId) {
        setError('Không tìm thấy thông tin công ty');
        setLoadingFacilities(false);
        return;
      }

      setLoadingFacilities(true);
      try {
        // QUAN TRỌNG: Truyền companyId để filter facilities
        const data = await getAllFacilities(parseInt(companyId));
        setFacilities(data);
        // Auto-select first facility if available
        if (data.length > 0 && !selectedFacility) {
          setSelectedFacility(data[0]);
        }
      } catch (err: any) {
        console.error('Error fetching facilities:', err);
        setError('Không thể tải danh sách cơ sở');
      } finally {
        setLoadingFacilities(false);
      }
    };

    fetchFacilities();
  }, []);

  // Fetch emission data when facility changes
  useEffect(() => {
    const fetchEmissionData = async () => {
      if (!selectedFacility) {
        setEmissionData(null);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const data = await getFacilityEmissionSummary(selectedFacility.id);
        setEmissionData(data);
      } catch (err: any) {
        console.error('Error fetching emission data:', err);
        setError(err.message || 'Không thể tải dữ liệu phát thải');
        setEmissionData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchEmissionData();
  }, [selectedFacility]);

  // Map scope summary to display format
  const mapScopeToDisplay = (scope: ScopeSummary) => {
    const colorMap: Record<string, { color: string; badgeColor: string }> = {
      'scope-1': {
        color: 'bg-red-500',
        badgeColor: 'bg-red-500 hover:bg-red-600',
      },
      'scope-2': {
        color: 'bg-purple-500',
        badgeColor: 'bg-purple-500 hover:bg-purple-600',
      },
      'scope-3': {
        color: 'bg-blue-600',
        badgeColor: 'bg-blue-600 hover:bg-blue-700',
      },
    };

    const iconMap: Record<string, React.ElementType> = {
      stationary: Factory,
      transport: Car,
      refrigerant: Snowflake,
      wastewater: Droplets,
      electricity: Zap,
      scope3_indirect: CircleDashed,
    };

    return {
      id: scope.scopeId,
      title: scope.scopeName,
      color: colorMap[scope.scopeId]?.color || 'bg-slate-500',
      badgeColor: colorMap[scope.scopeId]?.badgeColor || 'bg-slate-500',
      categories: scope.categories.map((cat) => ({
        id: cat.categoryId,
        title: cat.categoryName,
        description: '', // Will be filled from static data if needed
        value: `${cat.totalEmissionCo2e.toFixed(2)} tCO₂e`,
        icon: iconMap[cat.categoryId] || CircleDashed,
        scopeId: scope.scopeId,
      })),
    };
  };

  if (selectedCategory) {
    // Don't render DetailView if no reportId available
    if (!emissionData?.latestReportId) {
      return (
        <div className="p-6 max-w-[1600px] mx-auto w-full min-w-0">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 text-amber-700">
            <p className="font-medium">⚠️ Không có báo cáo khí nhà kính</p>
            <p className="text-sm mt-2">
              Vui lòng tạo báo cáo kiểm kê khí nhà kính trước khi xem chi tiết.
            </p>
            <button
              onClick={() => setSelectedCategory(null)}
              className="mt-4 text-sm font-medium text-amber-600 hover:text-amber-700 underline"
            >
              ← Quay lại
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="p-6 max-w-[1600px] mx-auto w-full min-w-0">
        <DetailView
          category={selectedCategory}
          onBack={() => setSelectedCategory(null)}
          facility={selectedFacility}
          selectedYear={selectedYear}
          reportId={String(emissionData.latestReportId)}
        />
      </div>
    );
  }

  return (
    <main className="flex-1 space-y-3 sm:space-y-4 p-3 sm:p-4 md:p-6 lg:p-8 animate-in fade-in duration-500">
      {/* Page Header */}
      <PageHeader
        title="Khí thải"
        description="Theo dõi và quản lý các nguồn phát thải khí nhà kính"
        icon={Factory}
        iconClassName="bg-emerald-600 shadow-emerald-600/20"
      >
        {/* Year Filter */}
        <div className="flex items-center gap-1 sm:gap-2 bg-white p-1 rounded-lg border border-slate-200 shadow-sm w-full sm:w-auto">
          <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 bg-slate-50 rounded-md text-slate-600 border border-slate-100">
            <Calendar className="h-4 w-4" />
            <span className="text-xs sm:text-sm font-medium whitespace-nowrap">Năm:</span>
          </div>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-[100px] sm:w-[120px] border-0 focus:ring-0 shadow-none pl-2 font-medium text-slate-700 h-9 text-xs sm:text-sm">
              <SelectValue placeholder="Chọn năm" />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="2025" className="cursor-pointer">
                2025
              </SelectItem>
              <SelectItem value="2024" className="cursor-pointer">
                2024
              </SelectItem>
              <SelectItem value="2023" className="cursor-pointer">
                2023
              </SelectItem>
              <SelectItem value="2022" className="cursor-pointer">
                2022
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Facility Filter */}
        <div className="flex items-center gap-1 sm:gap-2 bg-white p-1 rounded-lg border border-slate-200 shadow-sm w-full sm:w-auto">
          <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 bg-slate-50 rounded-md text-slate-600 border border-slate-100">
            <Filter className="h-4 w-4" />
            <span className="text-xs sm:text-sm font-medium whitespace-nowrap">
              Cơ sở:
            </span>
          </div>
          <Select
            value={selectedFacility?.id || ''}
            onValueChange={(value) => {
              const facility = facilities.find((f) => f.id === value);
              setSelectedFacility(facility || null);
            }}
          >
            <SelectTrigger className="w-[200px] sm:w-[240px] md:w-[280px] border-0 focus:ring-0 shadow-none pl-2 font-medium text-slate-700 h-9 text-xs sm:text-sm">
              <SelectValue placeholder="Chọn cơ sở" />
            </SelectTrigger>
            <SelectContent align="end" className="min-w-[280px]">
              {loadingFacilities ? (
                <div className="p-2 text-sm text-slate-500">Đang tải...</div>
              ) : facilities.length === 0 ? (
                <div className="p-2 text-sm text-slate-500">
                  Chưa có cơ sở nào
                </div>
              ) : (
                facilities.map((f) => (
                  <SelectItem
                    key={f.id}
                    value={f.id}
                    className="cursor-pointer"
                  >
                    {f.name}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
          <span className="ml-3 text-slate-600">Đang tải dữ liệu...</span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          <p className="font-medium">Lỗi tải dữ liệu</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      )}

      {/* No Data State */}
      {!loading &&
        !error &&
        emissionData &&
        emissionData.scopes.length === 0 && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-8 text-center">
            <p className="text-slate-600">
              Chưa có dữ liệu phát thải cho cơ sở này
            </p>
            <p className="text-sm text-slate-400 mt-1">
              Vui lòng thêm dữ liệu kiểm kê khí nhà kính
            </p>
          </div>
        )}

      {/* Scopes Render - Only show scopes with data */}
      {!loading && !error && emissionData && emissionData.scopes.length > 0 && (
        <div className="space-y-6 sm:space-y-8 md:space-y-10">
          {emissionData.scopes.map((scope) => {
            const displayScope = mapScopeToDisplay(scope);

            return (
              <div key={scope.scopeId} className="space-y-3 sm:space-y-4 md:space-y-5">
                <div className="flex items-center gap-2 sm:gap-3">
                  <h2
                    className={`text-base sm:text-lg md:text-xl font-bold ${
                      scope.scopeId === 'scope-1'
                        ? 'text-red-600'
                        : scope.scopeId === 'scope-2'
                          ? 'text-purple-600'
                          : scope.scopeId === 'scope-3'
                            ? 'text-blue-600'
                            : 'text-slate-900'
                    }`}
                  >
                    {scope.scopeName}
                  </h2>
                  <div className="h-px flex-1 bg-slate-100"></div>
                  <span className="text-xs sm:text-sm text-slate-500 font-medium whitespace-nowrap">
                    Tổng: {scope.totalEmissionCo2e.toFixed(2)} tCO₂e
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
                  {displayScope.categories.map((category) => (
                    <EmissionCard
                      key={category.id}
                      category={category as any}
                      headerColor={displayScope.color}
                      onClick={() => setSelectedCategory(category as any)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default EmissionsPage;
