import React, { useMemo } from 'react';
import { ReportActions } from '@/components/report/ReportActions';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { ExternalLink, CheckCircle2, FileText, Copy } from 'lucide-react';
import { filterReportsByYear, filterReportsByFacility, type Facility, type GhgReport } from '@/services/reportService';
import { toast } from 'sonner';
import type { ExportProgress } from '@/pages/Dashboard/report/ReportPage';

interface CompanyReportViewProps {
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  selectedFacility: string;
  setSelectedFacility: (facility: string) => void;
  isExporting: boolean;
  exportProgress: ExportProgress | null;
  onDownload: () => void;
  onResetProgress: () => void;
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
  exportProgress,
  onDownload,
  onResetProgress,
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

  // Get current report
  const currentReport = useMemo(() => {
    return filteredReports.find(r => r.id === selectedReport);
  }, [filteredReports, selectedReport]);

  // Copy URL to clipboard
  const copyUrlToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success('Đã sao chép URL vào clipboard');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Actions Bar với filter */}
      <ReportActions
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        selectedFacility={selectedFacility}
        setSelectedFacility={setSelectedFacility}
        facilityOptions={facilityOptions}
        onDownload={onDownload}
        isExporting={isExporting}
        hasExistingUrl={!!currentReport?.googleDocsUrl}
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
          {/* Progress Dialog */}
          {exportProgress && (
            <Card className="p-6 border-emerald-200 bg-emerald-50/30">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-700">
                    {exportProgress.completed ? 'Hoàn thành!' : 'Đang tạo báo cáo...'}
                  </h3>
                  {exportProgress.completed && (
                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                  )}
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">{exportProgress.message}</span>
                    <span className="text-slate-500">
                      {Math.round((exportProgress.step / exportProgress.totalSteps) * 100)}%
                    </span>
                  </div>
                  <Progress value={(exportProgress.step / exportProgress.totalSteps) * 100} />
                </div>

                {exportProgress.completed && exportProgress.googleDocsUrl && (
                  <div className="mt-4 p-4 bg-white rounded-lg border border-slate-200 space-y-3">
                    <div className="flex items-center gap-2 text-sm text-emerald-600">
                      <FileText className="h-4 w-4" />
                      <span className="font-medium">Báo cáo đã được tạo! Bạn có thể chỉnh sửa trực tiếp:</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={exportProgress.googleDocsUrl}
                        className="flex-1 px-3 py-2 text-sm bg-slate-50 border rounded-md truncate"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyUrlToClipboard(exportProgress.googleDocsUrl!)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => window.open(exportProgress.googleDocsUrl, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4 mr-1" />
                        Chỉnh sửa
                      </Button>
                    </div>
                    <p className="text-xs text-slate-500">
                      💡 Khi bạn chỉnh sửa và lưu, tất cả thay đổi sẽ được lưu trực tiếp trên Google Drive.
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onResetProgress}
                      className="text-slate-500"
                    >
                      Đóng
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Show existing URL if available */}
          {!exportProgress && currentReport?.googleDocsUrl && (
            <Card className="p-4 border-blue-200 bg-blue-50/30">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-700">Báo cáo đã được tạo trước đó</p>
                    <p className="text-xs text-slate-500 truncate max-w-md">{currentReport.googleDocsUrl}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyUrlToClipboard(currentReport.googleDocsUrl!)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => window.open(currentReport.googleDocsUrl, '_blank')}
                  >
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Mở báo cáo
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* Document Viewer - Google Docs Embed */}
          {selectedReport && !exportProgress && (
            <Card className="overflow-hidden">
              <div className="bg-slate-100/50 p-4 border-b">
                <h3 className="font-semibold text-sm text-slate-700">
                  Xem trước báo cáo: {currentReport?.description || `Năm ${selectedYear}`}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {currentReport?.googleDocsUrl 
                    ? 'Báo cáo đã được tạo. Click "Mở báo cáo" để xem hoặc "Tải báo cáo" để tạo phiên bản mới.'
                    : 'Click "Tải báo cáo" để tạo và lưu lên Google Drive.'
                  }
                </p>
              </div>
              
              {/* Placeholder for Google Docs viewer */}
              <div className="relative w-full" style={{ height: 'calc(100vh - 400px)' }}>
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
                        {currentReport?.googleDocsUrl 
                          ? <>Báo cáo đã có sẵn. Click <span className="font-semibold text-blue-600">"Mở báo cáo"</span> ở trên để xem.</>
                          : <>Click <span className="font-semibold text-emerald-600">"Tải báo cáo"</span> để tạo và lưu lên Google Drive.</>
                        }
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
