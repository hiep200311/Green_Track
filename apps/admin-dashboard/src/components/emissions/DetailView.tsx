import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ArrowLeft, FileText } from 'lucide-react';
import { EmissionCategory, scopes } from '@/types/emissionsData';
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
        <div className="p-8 text-center text-slate-500">
          Chưa có báo cáo khí nhà kính cho cơ sở này.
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
          <div className="p-8 text-center text-slate-500">
            Chưa có dữ liệu chi tiết cho danh mục này.
          </div>
        );
    }
  };

  return (
    <div className="w-full min-w-0 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="hover:bg-slate-100 -ml-2"
          >
            <ArrowLeft className="h-5 w-5 text-slate-600" />
          </Button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">
              {category.title}
            </h1>
            {facility && (
              <Badge
                variant="outline"
                className="text-slate-600 border-slate-300 font-normal"
              >
                {facility.name}
              </Badge>
            )}
            <Badge className={`${scope?.badgeColor} text-white border-0`}>
              {scope?.title}
            </Badge>
          </div>
        </div>
      </div>

      {/* Main Content Card */}
      <Card className="border-slate-200 shadow-sm overflow-hidden w-full">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
          <FileText className="h-4 w-4 text-slate-500" />
          <span className="text-sm font-medium text-slate-700">
            Chi tiết số liệu hoạt động ({selectedYear})
          </span>
        </div>
        <div className="w-full relative">{renderContent()}</div>
      </Card>
    </div>
  );
};

export default DetailView;
