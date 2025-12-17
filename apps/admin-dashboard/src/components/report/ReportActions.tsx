import { Button } from '@/components/ui/button';
import { Calendar, Building2, Download, Loader2 } from 'lucide-react';
import { FilterSelect } from './FilterSelect';

interface ReportActionsProps {
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  selectedFacility?: string;
  setSelectedFacility?: (facility: string) => void;
  facilityOptions?: Array<{ value: string; label: string }>;
  yearOptions?: Array<{ value: string; label: string }>;
  onDownload: () => void;
  isExporting?: boolean;
  hasExistingUrl?: boolean;
}

export const ReportActions = ({
  selectedYear,
  setSelectedYear,
  selectedFacility,
  setSelectedFacility,
  facilityOptions = [],
  yearOptions,
  onDownload,
  isExporting = false,
  hasExistingUrl = false,
}: ReportActionsProps) => {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
      <div className="flex flex-col space-y-5 md:flex-row md:items-end md:space-x-5 md:space-y-0">
        <div className="grid grid-cols-1 gap-5 flex-1 md:grid-cols-2">
          {setSelectedFacility && facilityOptions.length > 0 && (
            <FilterSelect
              label="Phạm vi báo cáo"
              icon={Building2}
              placeholder="Toàn bộ cơ sở"
              defaultValue={selectedFacility}
              onValueChange={setSelectedFacility}
              options={facilityOptions}
            />
          )}

          <FilterSelect
            label="Kỳ báo cáo"
            icon={Calendar}
            defaultValue={selectedYear}
            onValueChange={setSelectedYear}
            placeholder="Chọn năm"
            options={yearOptions || [
              { value: '2025', label: 'Năm 2025' },
              { value: '2024', label: 'Năm 2024' },
              { value: '2023', label: 'Năm 2023' },
            ]}
          />
        </div>

        <div className="flex items-center gap-3 pt-2 md:pt-0">
          <Button
            onClick={onDownload}
            disabled={isExporting}
            className="h-10 px-5 gap-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-md hover:shadow-lg transition-all rounded-lg font-medium disabled:opacity-50"
          >
            {isExporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang tạo...
              </>
            ) : hasExistingUrl ? (
              <>
                <Download className="h-4 w-4" />
                Mở báo cáo
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Tải báo cáo
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};
