import React, { useMemo } from 'react';
import { ReportActions } from '@/components/report/ReportActions';
import { Card } from '@/components/ui/card';
import { filterReportsByYear, filterReportsByFacility, type Facility, type GhgReport } from '@/services/reportService';

interface CompanyReportViewProps {
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  selectedFacility: string;
  setSelectedFacility: (facility: string) => void;
  isExporting: boolean;
  onExport: (format: 'pdf' | 'docx' | 'google-docs') => void;
  onSave: () => void;
  reports: GhgReport[];
  facilities: Facility[];
  loading: boolean;
  selectedReport: number | null;
  setSelectedReport: (reportId: number | null) => void;
}

export const CompanyReportView: React.FC<CompanyReportViewProps> = ({
  selectedYear,
  setSelectedYear,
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
  // Lọc reports theo facility
  const facilityFilteredReports = useMemo(() => {
    return filterReportsByFacility(reports, selectedFacility);
  }, [reports, selectedFacility]);

  // Lọc reports theo năm
  const filteredReports = useMemo(() => {
    return filterReportsByYear(facilityFilteredReports, selectedYear);
  }, [facilityFilteredReports, selectedYear]);

  // Tự động chọn report đầu tiên khi filter thay đổi
  React.useEffect(() => {
    if (filteredReports.length > 0 && !selectedReport) {
      setSelectedReport(filteredReports[0].id);
    }
  }, [filteredReports, selectedReport, setSelectedReport]);

  // Get facility options cho filter
  const facilityOptions = useMemo(() => {
    return [
      { value: 'all', label: 'Toàn bộ doanh nghiệp' },
      ...facilities.map(f => ({
        value: f.id.toString(),
        label: f.name
      }))
    ];
  }, [facilities]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Actions Bar với filter */}
      <ReportActions
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        selectedFacility={selectedFacility}
        setSelectedFacility={setSelectedFacility}
        facilityOptions={facilityOptions}
        onExport={onExport}
        onSave={onSave}
        isExporting={isExporting}
      />

      {loading ? (
        <Card className="p-8">
          <div className="text-center">Đang tải dữ liệu...</div>
        </Card>
      ) : filteredReports.length === 0 ? (
        <Card className="p-8">
          <div className="text-center text-muted-foreground">
            Không có báo cáo nào cho {selectedFacility === 'all' ? 'toàn doanh nghiệp' : facilities.find(f => f.id.toString() === selectedFacility)?.name} năm {selectedYear}
          </div>
        </Card>
      ) : (
        <>
          {/* Document Viewer - Google Docs Embed */}
          {selectedReport && (
            <Card className="overflow-hidden">
              <div className="bg-slate-100/50 p-4 border-b">
                <h3 className="font-semibold text-sm text-slate-700">
                  Xem trước báo cáo: {filteredReports.find(r => r.id === selectedReport)?.description || `Năm ${selectedYear}`}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Báo cáo sẽ được tạo từ Google Docs template khi bạn click "Lưu báo cáo" hoặc "Xuất báo cáo"
                </p>
              </div>
              
              {/* Placeholder for Google Docs viewer */}
              <div className="relative w-full" style={{ height: 'calc(100vh - 300px)' }}>
                <div className="absolute inset-0 flex items-center justify-center bg-slate-50">
                  <div className="text-center space-y-4 p-8">
                    <div className="w-24 h-24 mx-auto bg-slate-200 rounded-full flex items-center justify-center">
                      <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-slate-700 mb-2">
                        Báo cáo kiểm kê KNK
                      </h4>
                      <p className="text-sm text-slate-500 max-w-md">
                        Click <span className="font-semibold text-emerald-600">"Lưu báo cáo"</span> để tạo và lưu lên Google Drive
                        <br />hoặc <span className="font-semibold text-slate-700">"Xuất báo cáo"</span> để tạo và mở trực tiếp
                      </p>
                      <p className="text-xs text-slate-400 mt-4">
                        Template: 53 trang • Tự động điền dữ liệu • Lưu trên Google Drive
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
};
