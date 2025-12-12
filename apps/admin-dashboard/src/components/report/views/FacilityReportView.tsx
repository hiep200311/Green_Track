import React, { useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { ReportDocument } from '@/components/report/ReportDocument';
import { ReportActions } from '@/components/report/ReportActions';
import { filterReportsByYear, filterReportsByFacility, type Facility, type GhgReport } from '@/services/reportService';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface FacilityReportViewProps {
  selectedYear: string;
  selectedFacility: string | null;
  setSelectedFacility: (facility: string | null) => void;
  isExporting: boolean;
  onExport: (format: 'pdf' | 'docx' | 'google-docs') => void;
  onSave: () => void;
  reports: GhgReport[];
  facilities: Facility[];
  loading: boolean;
  selectedReport: number | null;
  setSelectedReport: (reportId: number | null) => void;
}

export const FacilityReportView: React.FC<FacilityReportViewProps> = ({
  selectedYear,
  selectedFacility,
  setSelectedFacility,
  isExporting,
  onExport,
  onSave,
  reports,
  facilities,
  loading,
  selectedReport,
  setSelectedReport,
}) => {
  // Lọc reports theo facility đã chọn
  const filteredReports = useMemo(() => {
    if (!selectedFacility || selectedFacility === 'all') return reports;
    return filterReportsByFacility(reports, selectedFacility);
  }, [reports, selectedFacility]);

  // Lọc reports theo năm
  const yearFilteredReports = useMemo(() => {
    return filterReportsByYear(filteredReports, selectedYear);
  }, [filteredReports, selectedYear]);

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
            {loading ? (
              <div className="text-center py-8">Đang tải dữ liệu...</div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {facilities.map((facility) => {
                  const facilityReports = reports.filter(r => r.facilityId === facility.id);
                  const latestReport = facilityReports.sort((a, b) => 
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                  )[0];

                  return (
                    <Card
                      key={facility.id}
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => setSelectedFacility(facility.id.toString())}
                    >
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">{facility.name}</CardTitle>
                      </CardHeader>
                      <CardContent className="text-sm text-muted-foreground pb-4">
                        <div className="flex justify-between mb-2">
                          <span>Số báo cáo:</span>
                          <span className="font-medium text-foreground">
                            {facilityReports.length}
                          </span>
                        </div>
                        <div className="flex justify-between mb-2">
                          <span>Báo cáo mới nhất:</span>
                          <span className="font-medium text-foreground">
                            {latestReport ? `Năm ${latestReport.reportYear}` : 'Chưa có'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Địa chỉ:</span>
                          <span className="font-medium text-foreground truncate ml-2">
                            {facility.address || 'N/A'}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  setSelectedFacility(null);
                  setSelectedReport(null);
                }}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h2 className="text-lg font-semibold">
                  Báo cáo: {facilities.find(f => f.id.toString() === selectedFacility)?.name}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Xem chi tiết thông tin hoạt động và phát thải.
                </p>
              </div>
            </div>
          </div>

          {/* Chọn report cụ thể */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Chọn báo cáo</CardTitle>
            </CardHeader>
            <CardContent>
              <Select
                value={selectedReport?.toString() || ''}
                onValueChange={(value) => setSelectedReport(parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn báo cáo để xuất" />
                </SelectTrigger>
                <SelectContent>
                  {yearFilteredReports.map((report) => (
                    <SelectItem key={report.id} value={report.id.toString()}>
                      Năm {report.reportYear} - {new Date(report.periodStart).toLocaleDateString('vi-VN')} đến {new Date(report.periodEnd).toLocaleDateString('vi-VN')}
                      {report.description && ` - ${report.description}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {yearFilteredReports.length === 0 && (
                <p className="text-sm text-muted-foreground mt-2">
                  Không có báo cáo nào cho năm {selectedYear}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <ReportActions
            selectedYear={selectedYear}
            setSelectedYear={(year) => {
              // Year change logic nếu cần
            }}
            onExport={onExport}
            onSave={onSave}
            isExporting={isExporting}
          />

          {/* Report preview */}
          {selectedReport && (
            <Card>
              <CardHeader>
                <CardTitle>Xem trước báo cáo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden bg-gray-100 p-4 md:p-8 h-[800px] overflow-y-auto">
                  <div className="max-w-[210mm] mx-auto bg-white shadow-lg">
                    <ReportDocument selectedYear={selectedYear} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </>
  );
};
