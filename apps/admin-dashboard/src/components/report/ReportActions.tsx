import { Button } from '@/components/ui/button';
import { Calendar, Building2, FileDown, FileText, Loader2 } from 'lucide-react';
import { FilterSelect } from './FilterSelect';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

interface ReportActionsProps {
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  selectedFacility?: string;
  setSelectedFacility?: (facility: string) => void;
  facilityOptions?: Array<{ value: string; label: string }>;
  onExport: (format: 'pdf' | 'docx' | 'google-docs') => void;
  onSave: () => void;
  isExporting?: boolean;
}

export const ReportActions = ({
  selectedYear,
  setSelectedYear,
  selectedFacility,
  setSelectedFacility,
  facilityOptions = [],
  onExport,
  onSave,
  isExporting = false,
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
            options={[
              { value: '2025', label: 'Năm 2025' },
              { value: '2024', label: 'Năm 2024' },
              { value: '2023', label: 'Năm 2023' },
            ]}
          />
        </div>

        <div className="flex items-center gap-3 pt-2 md:pt-0">
          <Button
            onClick={onSave}
            className="h-10 px-4 gap-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-md hover:shadow-lg transition-all rounded-lg font-medium"
          >
            <FileText className="h-4 w-4" />
            Lưu báo cáo
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                disabled={isExporting}
                className="h-10 px-4 gap-2 bg-slate-900 text-white hover:bg-slate-800 shadow-md hover:shadow-lg transition-all rounded-lg font-medium"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang xuất...
                  </>
                ) : (
                  <>
                    <FileDown className="h-4 w-4" />
                    Xuất báo cáo
                  </>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-60 p-2 rounded-xl shadow-xl border-slate-200 bg-white"
            >
              <DropdownMenuLabel className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Định dạng xuất
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-slate-100 my-1" />

              <DropdownMenuItem
                onClick={() => onExport('docx')}
                className="group flex items-start gap-3 cursor-pointer rounded-lg p-3 hover:bg-blue-50 focus:bg-blue-50 transition-all outline-none"
              >
                <div className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm text-blue-600 group-hover:border-blue-200 group-hover:shadow-md transition-all">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700">
                    Microsoft Word
                  </span>
                  <span className="text-xs text-slate-500">
                    Xuất file .docx
                  </span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => onExport('google-docs')}
                className="group flex items-start gap-3 cursor-pointer rounded-lg p-3 hover:bg-orange-50 focus:bg-orange-50 transition-all mt-1 outline-none"
              >
                <div className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm text-orange-600 group-hover:border-orange-200 group-hover:shadow-md transition-all">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold text-slate-700 group-hover:text-orange-700">
                    Google Docs
                  </span>
                  <span className="text-xs text-slate-500">Mở trực tuyến</span>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
};
