import { useState, useEffect } from 'react';
import { CompanyReportView } from '@/components/report/views/CompanyReportView';
import { 
  getFacilities, 
  getAllGhgReports, 
  generateGoogleDocs,
  type Facility,
  type GhgReport 
} from '@/services/reportService';
import { toast } from 'sonner';

const ReportPage = () => {
  const [selectedYear, setSelectedYear] = useState<string>(
    new Date().getFullYear().toString(),
  );
  const [isExporting, setIsExporting] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState<string>('all');
  const [selectedReport, setSelectedReport] = useState<number | null>(null);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [reports, setReports] = useState<GhgReport[]>([]);
  const [loading, setLoading] = useState(false);

  // Load facilities và reports khi component mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [facilitiesData, reportsData] = await Promise.all([
        getFacilities(),
        getAllGhgReports()
      ]);
      setFacilities(facilitiesData);
      setReports(reportsData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveReport = async () => {
    if (!selectedReport) {
      toast.error('Vui lòng chọn báo cáo để lưu');
      return;
    }

    setIsExporting(true);
    try {
      toast.loading('Đang tạo và lưu báo cáo PDF lên Drive...', { id: 'save-report' });
      
      const result = await generateGoogleDocs(selectedReport, {
        format: 'pdf'
      });

      // Check if request was successful
      if (!result.success) {
        if (result.error === 'QUOTA_EXCEEDED') {
          toast.error('Google Drive đã hết dung lượng. Vui lòng liên hệ quản trị viên.', { id: 'save-report', duration: 5000 });
        } else {
          toast.error(result.message || 'Có lỗi khi lưu báo cáo', { id: 'save-report' });
        }
        return;
      }

      toast.success('Báo cáo PDF đã được lưu lên Google Drive thành công!', { id: 'save-report' });
      
      // Download file
      window.open(result.data.downloadUrl, '_blank');
      
    } catch (error: any) {
      console.error('Error saving report:', error);
      toast.error(error.response?.data?.message || 'Có lỗi khi lưu báo cáo', { id: 'save-report' });
    } finally {
      setIsExporting(false);
    }
  };

  const exportToGoogleDocs = async () => {
    if (!selectedReport) {
      toast.error('Vui lòng chọn báo cáo để xuất');
      return;
    }

    setIsExporting(true);
    try {
      toast.loading('Đang tạo báo cáo PDF...', { id: 'google-docs' });
      
      const result = await generateGoogleDocs(selectedReport, {
        format: 'pdf'
      });

      // Check if request was successful
      if (!result.success) {
        if (result.error === 'QUOTA_EXCEEDED') {
          toast.error('Google Drive đã hết dung lượng. Vui lòng liên hệ quản trị viên.', { id: 'google-docs', duration: 5000 });
        } else {
          toast.error(result.message || 'Có lỗi khi tạo báo cáo', { id: 'google-docs' });
        }
        return;
      }

      toast.success(result.message, { id: 'google-docs' });
      
      // Download file
      window.open(result.data.downloadUrl, '_blank');
      
    } catch (error: any) {
      console.error('Error generating PDF:', error);
      toast.error(error.response?.data?.message || 'Có lỗi khi tạo báo cáo PDF', { id: 'google-docs' });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExport = (format: 'pdf' | 'docx' | 'google-docs') => {
    if (format === 'google-docs') {
      exportToGoogleDocs();
    } else {
      toast.info('Tính năng này đang được phát triển');
    }
  };

  return (
    <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Báo cáo & Kiểm kê</h1>
      </div>

      <CompanyReportView
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        selectedFacility={selectedFacility}
        setSelectedFacility={setSelectedFacility}
        isExporting={isExporting}
        onExport={handleExport}
        onSave={handleSaveReport}
        reports={reports}
        facilities={facilities}
        loading={loading}
        selectedReport={selectedReport}
        setSelectedReport={setSelectedReport}
      />
    </main>
  );
};

export default ReportPage;
