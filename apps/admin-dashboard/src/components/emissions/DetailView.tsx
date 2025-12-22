import { ArrowLeft, FileText } from 'lucide-react';
import { EmissionCategory, scopes } from '@/mocks/emissionsData';
import StationaryEmissionTable from './categories/StationaryEmissionTable';
import MobileEmissionTable from './categories/MobileEmissionTable';
import FugitiveEmissionTable from './categories/FugitiveEmissionTable';
import WastewaterEmissionTable from './categories/WastewaterEmissionTable';
import ElectricityEmissionTable from './categories/ElectricityEmissionTable';
import Scope3EmissionTable from './categories/Scope3EmissionTable';

interface Facility {
  id: string;
  name: string;
  companyId?: number;
}

interface DetailViewProps {
  category: EmissionCategory;
  onBack: () => void;
  facility: Facility | null;
  selectedYear: string;
  reportId?: string;
}

const DetailView = ({
  category,
  onBack,
  facility,
  selectedYear,
  reportId,
}: DetailViewProps) => {
  const scope = scopes.find((s) => s.id === category.scopeId);

  const renderContent = () => {
    if (!reportId) {
      return (
        <div className="bg-white rounded-[2rem] border-0 shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-20 text-center">
          <FileText className="h-16 w-16 text-slate-100 mx-auto mb-6" />
          <h4 className="font-black text-slate-900 uppercase tracking-tight text-lg">
            Hồ sơ trống
          </h4>
          <p className="text-slate-400 font-medium text-sm mt-1">
            Chưa có dữ liệu báo cáo KNK cho cơ sở này trong năm {selectedYear}.
          </p>
        </div>
      );
    }

    switch (category.id) {
      case 'stationary':
        return <StationaryEmissionTable reportId={reportId} />;
      case 'transport':
        return <MobileEmissionTable reportId={reportId} />;
      case 'refrigerant':
        return <FugitiveEmissionTable reportId={reportId} />;
      case 'wastewater':
        return <WastewaterEmissionTable reportId={reportId} />;
      case 'electricity':
        return <ElectricityEmissionTable reportId={reportId} />;
      case 'scope3_indirect':
      case 'cat3_transport':
      case 'cat4_external_use':
      case 'cat5_org_products':
      case 'cat6_other':
        return <Scope3EmissionTable reportId={reportId} />;
      default:
        return (
          <div className="bg-white rounded-[2rem] border-0 shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-20 text-center">
            <h4 className="font-black text-slate-900 uppercase tracking-tight text-lg">
              Tính năng đang phát triển
            </h4>
            <p className="text-slate-400 font-medium text-sm mt-1">
              Dữ liệu chi tiết cho danh mục này sẽ sớm được cập nhật.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="w-full min-w-0 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Premium Back Button & Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="flex items-start gap-5">
          <button
            onClick={onBack}
            className="p-4 bg-white hover:bg-slate-50 border border-slate-100 shadow-sm rounded-2xl text-slate-600 transition-all hover:scale-105 active:scale-95 group"
          >
            <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
          </button>

          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-slate-900 text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-lg">
                {scope?.title}
              </span>
              {facility && (
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  / {facility.name}
                </span>
              )}
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">
              {category.title}
            </h1>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-3 px-4 py-2 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <FileText className="w-4 h-4 text-slate-300" />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Dữ liệu chi tiết {selectedYear}
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-[2.5rem] border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        <div className="w-full relative">{renderContent()}</div>
      </div>
    </div>
  );
};

export default DetailView;
