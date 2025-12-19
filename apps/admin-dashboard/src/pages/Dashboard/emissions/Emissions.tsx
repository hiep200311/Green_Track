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
    const scopeStyles: Record<
      string,
      {
        accent: string;
        bg: string;
        text: string;
        border: string;
        iconBg: string;
      }
    > = {
      'scope-1': {
        accent: 'bg-rose-500',
        bg: 'bg-rose-50',
        text: 'text-rose-700',
        border: 'border-rose-100',
        iconBg: 'bg-rose-600',
      },
      'scope-2': {
        accent: 'bg-violet-500',
        bg: 'bg-violet-50',
        text: 'text-violet-700',
        border: 'border-violet-100',
        iconBg: 'bg-violet-600',
      },
      'scope-3': {
        accent: 'bg-sky-500',
        bg: 'bg-sky-50',
        text: 'text-sky-700',
        border: 'border-sky-100',
        iconBg: 'bg-sky-600',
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

    const style = scopeStyles[scope.scopeId] || {
      accent: 'bg-slate-500',
      bg: 'bg-slate-50',
      text: 'text-slate-700',
      border: 'border-slate-100',
      iconBg: 'bg-slate-600',
    };

    return {
      id: scope.scopeId,
      title: scope.scopeName,
      style,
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
      <div className="p-4 md:p-8 max-w-[1600px] mx-auto w-full min-h-screen bg-[#F8F9FB] animate-in fade-in duration-500">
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
    <main className="flex-1 space-y-6 md:space-y-10 p-4 md:p-8 bg-[#F8F9FB] min-h-screen animate-in fade-in duration-500">
      {/* Page Header */}
      <PageHeader
        title="Quản lý Phát thải"
        description="Kiểm soát và phân tích các nguồn phát thải khí nhà kính đa tầng"
        icon={Factory}
        iconClassName="bg-slate-900 shadow-slate-900/20"
      >
        <div className="flex flex-col sm:flex-row gap-3 items-center bg-white p-2 rounded-[2rem] border border-slate-100 shadow-sm pr-6">
          {/* Year Filter */}
          <div className="flex items-center gap-2 pl-4">
            <div className="p-2 bg-slate-50 rounded-xl text-slate-400">
              <Calendar className="h-4 w-4" />
            </div>
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-[100px] border-0 focus:ring-0 shadow-none font-bold text-slate-700 h-9">
                <SelectValue placeholder="Năm" />
              </SelectTrigger>
              <SelectContent
                align="end"
                className="rounded-2xl border-0 shadow-2xl"
              >
                {['2025', '2024', '2023', '2022'].map((year) => (
                  <SelectItem
                    key={year}
                    value={year}
                    className="rounded-xl cursor-pointer"
                  >
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="hidden sm:block w-px h-6 bg-slate-100" />

          {/* Facility Filter */}
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <div className="p-2 bg-slate-50 rounded-xl text-slate-400">
              <Filter className="h-4 w-4" />
            </div>
            <Select
              value={selectedFacility?.id || ''}
              onValueChange={(value) => {
                const facility = facilities.find((f) => f.id === value);
                setSelectedFacility(facility || null);
              }}
            >
              <SelectTrigger className="flex-1 border-0 focus:ring-0 shadow-none font-bold text-slate-700 h-9 truncate">
                <SelectValue placeholder="Chọn cơ sở vận hành" />
              </SelectTrigger>
              <SelectContent
                align="end"
                className="min-w-[280px] rounded-2xl border-0 shadow-2xl"
              >
                {loadingFacilities ? (
                  <div className="p-4 text-center">
                    <Loader2 className="h-5 w-5 animate-spin mx-auto text-slate-300" />
                  </div>
                ) : facilities.length === 0 ? (
                  <div className="p-4 text-center text-sm text-slate-400 font-medium">
                    Chưa có cơ sở nào được đăng ký
                  </div>
                ) : (
                  facilities.map((f) => (
                    <SelectItem
                      key={f.id}
                      value={f.id}
                      className="rounded-xl cursor-pointer"
                    >
                      {f.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
        </div>
      </PageHeader>

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-[2rem] border-0 shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-20 text-center">
          <div className="w-16 h-16 border-4 border-slate-100 border-t-slate-900 rounded-full animate-spin mx-auto mb-6" />
          <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">
            Khởi tạo dữ liệu phát thải...
          </p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-rose-50 border-2 border-rose-100 rounded-[2rem] p-10 flex flex-col items-center gap-4 text-center mx-auto max-w-2xl">
          <div className="p-4 bg-white rounded-2xl shadow-sm">
            <Filter className="h-8 w-8 text-rose-600" />
          </div>
          <div>
            <h4 className="font-black text-rose-900 uppercase tracking-tight text-lg">
              Hệ thống bận
            </h4>
            <p className="text-sm text-rose-700/80 font-medium mt-1">{error}</p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-8 py-3 bg-rose-600 text-white rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-rose-200 hover:bg-rose-700 transition-all active:scale-95"
          >
            Tải lại trang
          </button>
        </div>
      )}

      {/* No Data State */}
      {!loading &&
        !error &&
        emissionData &&
        emissionData.scopes.length === 0 && (
          <div className="bg-white rounded-[2rem] border-0 shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-20 text-center">
            <CircleDashed className="h-16 w-16 text-slate-100 mx-auto mb-6" />
            <h4 className="font-black text-slate-900 uppercase tracking-tight text-lg">
              Chưa có dữ liệu
            </h4>
            <p className="text-slate-400 font-medium text-sm mt-1">
              Cơ sở này hiện chưa có bất kỳ hồ sơ phát thải nào cho năm{' '}
              {selectedYear}.
            </p>
          </div>
        )}

      {/* Scopes Render */}
      {!loading && !error && emissionData && emissionData.scopes.length > 0 && (
        <div className="space-y-12">
          {emissionData.scopes.map((scope) => {
            const displayScope = mapScopeToDisplay(scope);

            return (
              <div key={scope.scopeId} className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-2 h-8 rounded-full ${displayScope.style.accent}`}
                    />
                    <div>
                      <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
                        {scope.scopeName}
                      </h2>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-0.5">
                        Phân loại trực tiếp & gián tiếp
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-2xl font-black text-slate-900 tabular-nums leading-none">
                        {scope.totalEmissionCo2e.toLocaleString('vi-VN', {
                          minimumFractionDigits: 2,
                        })}
                      </p>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">
                        tCO₂e / Tổng cộng
                      </p>
                    </div>
                    <div
                      className={`p-3 rounded-2xl ${displayScope.style.bg} ${displayScope.style.text} shadow-sm border ${displayScope.style.border}`}
                    >
                      <Factory className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {displayScope.categories.map((category) => (
                    <EmissionCard
                      key={category.id}
                      category={category as any}
                      headerColor={displayScope.style.iconBg}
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
