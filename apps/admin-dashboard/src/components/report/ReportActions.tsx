import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, Building2, FileDown, Filter, FileText } from 'lucide-react';
import { FilterSelect } from './FilterSelect';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ReportActionsProps {
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  onExport: (format: 'pdf' | 'docx') => void;
  isExporting?: boolean;
}

export const ReportActions = ({
  selectedYear,
  setSelectedYear,
  onExport,
  isExporting = false,
}: ReportActionsProps) => {
  return (
    <Card className="bg-muted/30 border-none shadow-none">
      <CardContent className="p-4">
        <div className="flex flex-col space-y-4 md:flex-row md:items-end md:space-x-4 md:space-y-0">
          <div className="grid grid-cols-1 gap-4 flex-1 md:grid-cols-4">
            <FilterSelect
              label="Phạm vi báo cáo"
              icon={Building2}
              placeholder="Toàn bộ cơ sở"
              options={[
                { value: 'all', label: 'Toàn bộ doanh nghiệp' },
                { value: 'facility1', label: 'Nhà máy A (Hà Nội)' },
                { value: 'facility2', label: 'Nhà máy B (Bình Dương)' },
                { value: 'office', label: 'Văn phòng chính' },
              ]}
            />

            <FilterSelect
              label="Loại báo cáo"
              icon={Filter}
              defaultValue="annual"
              placeholder="Hàng năm"
              options={[
                { value: 'annual', label: 'Báo cáo thường niên' },
                { value: 'quarterly', label: 'Báo cáo quý' },
                { value: 'project', label: 'Theo dự án' },
              ]}
            />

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

            <FilterSelect
              label="Năm cơ sở"
              icon={Calendar}
              placeholder="Chọn năm cơ sở"
              options={[
                { value: '2022', label: '2022 (Mặc định)' },
                { value: '2021', label: '2021' },
                { value: '2020', label: '2020' },
              ]}
            />
          </div>

          <div className="flex items-center gap-2 pt-2 md:pt-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button disabled={isExporting} className="gap-2">
                  {isExporting ? (
                    <>Đang xuất...</>
                  ) : (
                    <>
                      <FileDown className="h-4 w-4" />
                      Xuất báo cáo
                    </>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onExport('pdf')}>
                  <FileDown className="mr-2 h-4 w-4" />
                  Xuất PDF (.pdf)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onExport('docx')}>
                  <FileText className="mr-2 h-4 w-4" />
                  Xuất Word (.docx)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
