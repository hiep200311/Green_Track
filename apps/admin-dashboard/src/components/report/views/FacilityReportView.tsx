import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowLeft,
  Download,
  FileDown,
  FileText,
  Calendar,
} from 'lucide-react';
import { ReportDocument } from '@/components/report/ReportDocument';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface FacilityReportViewProps {
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  selectedFacility: string | null;
  setSelectedFacility: (facility: string | null) => void;
  isExporting: boolean;
  onExport: (format: 'pdf' | 'docx') => void;
}

export const FacilityReportView: React.FC<FacilityReportViewProps> = ({
  selectedYear,
  setSelectedYear,
  selectedFacility,
  setSelectedFacility,
  isExporting,
  onExport,
}) => {
  return (
    <>
      {!selectedFacility ? (
        <Card>
          <CardHeader>
            <CardTitle>Báo cáo cấp Cơ sở</CardTitle>
            <CardDescription>
              Chọn cơ sở để xem báo cáo chi tiết.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[
                'Nhà máy A (Hà Nội)',
                'Nhà máy B (Bình Dương)',
                'Văn phòng Chính',
              ].map((facility, index) => (
                <Card
                  key={index}
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => setSelectedFacility(facility)}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{facility}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground pb-4">
                    <div className="flex justify-between mb-2">
                      <span>Phát thải năm nay:</span>
                      <span className="font-medium text-foreground">
                        {(Math.random() * 500).toFixed(2)} tCO₂e
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Trạng thái:</span>
                      <span className="text-green-600 font-medium">
                        Đang hoạt động
                      </span>
                    </div>
                  </CardContent>
                  <div className="px-6 pb-4 pt-0"></div>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSelectedFacility(null)}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h2 className="text-lg font-semibold">
                  Báo cáo: {selectedFacility}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Xem chi tiết thông tin hoạt động và phát thải.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-white border rounded-md px-3 py-1 shadow-sm">
                <Calendar className="h-4 w-4 text-slate-500" />
                <span className="text-sm font-medium text-slate-600 whitespace-nowrap">
                  Năm báo cáo:
                </span>
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger className="w-[100px] h-8 border-none shadow-none focus:ring-0 px-2">
                    <SelectValue placeholder="Chọn năm" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2025">2025</SelectItem>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2023">2023</SelectItem>
                    <SelectItem value="2022">2022</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button disabled={isExporting}>
                    {isExporting ? (
                      'Đang xuất...'
                    ) : (
                      <>
                        <Download className="mr-2 h-4 w-4" />
                        Tải xuống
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
                    Xuất Google Docs
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="border rounded-lg overflow-hidden bg-gray-100 p-4 md:p-8 h-[800px] overflow-y-auto">
            <div className="max-w-[210mm] mx-auto bg-white shadow-lg">
              <ReportDocument
                selectedYear={selectedYear}
                facilityName={selectedFacility}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
