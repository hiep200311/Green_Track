import { useState, useEffect, useRef } from 'react';
import { CompanyReportView } from '@/components/report/views/CompanyReportView';
import { 
  getFacilities, 
  getAllGhgReports, 
  generateGoogleDocs,
  PROGRESS_STEPS,
  type Facility,
  type GhgReport,
} from '@/services/reportService';
import { toast } from 'sonner';

// Export progress steps
export interface ExportProgress {
  step: number;
  totalSteps: number;
  message: string;
  completed: boolean;
  googleDocsUrl?: string;
  editUrl?: string;
}

const ReportPage = () => {
  const [selectedYear, setSelectedYear] = useState<string>(
    new Date().getFullYear().toString(),
  );
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(null);
  const [selectedFacility, setSelectedFacility] = useState<string>('all');
  const [selectedReport, setSelectedReport] = useState<number | null>(null);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [reports, setReports] = useState<GhgReport[]>([]);
  const [loading, setLoading] = useState(false);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const abortRef = useRef<boolean>(false);

  // Load facilities và reports khi component mount
  useEffect(() => {
    loadData();
    
    // Cleanup progress interval on unmount
    return () => {
      if (progressIntervalRef.current) {
        clearTimeout(progressIntervalRef.current);
      }
    };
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

  const handleDownloadReport = async () => {
    if (!selectedReport) {
      toast.error('Vui lòng chọn báo cáo để tải');
      return;
    }

    // Check if report already has a URL
    const currentReport = reports.find(r => r.id === selectedReport);
    if (currentReport?.googleDocsUrl) {
      // Open existing URL
      window.open(currentReport.googleDocsUrl, '_blank');
      toast.success('Đang mở báo cáo đã tạo trước đó');
      return;
    }

    setIsExporting(true);
    abortRef.current = false;
    
    // Start simulated progress
    const totalSteps = PROGRESS_STEPS.length;
    let currentStep = 0;
    
    const updateProgress = () => {
      if (abortRef.current || currentStep >= totalSteps) return;
      
      setExportProgress({
        step: currentStep + 1,
        totalSteps: totalSteps,
        message: PROGRESS_STEPS[currentStep].message,
        completed: false
      });
      
      currentStep++;
      
      if (currentStep < totalSteps) {
        progressIntervalRef.current = setTimeout(
          updateProgress, 
          PROGRESS_STEPS[currentStep - 1].duration
        );
      }
    };
    
    // Start progress simulation
    updateProgress();

    try {
      // Get user email from localStorage (if available)
      const userStr = localStorage.getItem('user');
      const userEmail = userStr ? JSON.parse(userStr)?.email : undefined;
      
      // Actually generate the report
      const result = await generateGoogleDocs(selectedReport, {
        userEmail
      });

      // Clear progress interval
      if (progressIntervalRef.current) {
        clearTimeout(progressIntervalRef.current);
      }

      // Check if request was successful
      if (!result.success) {
        setExportProgress(null);
        if (result.error === 'QUOTA_EXCEEDED') {
          toast.error('Google Drive đã hết dung lượng. Vui lòng liên hệ quản trị viên.');
        } else {
          toast.error(result.message || 'Có lỗi khi tạo báo cáo');
        }
        return;
      }

      // Update progress to completed with URL
      setExportProgress({
        step: totalSteps,
        totalSteps: totalSteps,
        message: 'Hoàn thành!',
        completed: true,
        googleDocsUrl: result.data.googleDocsUrl,
        editUrl: result.data.editUrl,
      });

      // Update local state with new URL
      setReports(prev => prev.map(r => 
        r.id === selectedReport 
          ? { ...r, googleDocsUrl: result.data.googleDocsUrl }
          : r
      ));

      toast.success('Báo cáo đã được tạo thành công! Bạn có thể chỉnh sửa trực tiếp trên Google Docs.');
      
      // Auto open after 1 second
      setTimeout(() => {
        window.open(result.data.googleDocsUrl, '_blank');
      }, 1000);
      
    } catch (error: any) {
      console.error('Error generating report:', error);
      abortRef.current = true;
      if (progressIntervalRef.current) {
        clearTimeout(progressIntervalRef.current);
      }
      setExportProgress(null);
      toast.error(error.response?.data?.message || 'Có lỗi khi tạo báo cáo');
    } finally {
      setIsExporting(false);
    }
  };

  const resetProgress = () => {
    setExportProgress(null);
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
        exportProgress={exportProgress}
        onDownload={handleDownloadReport}
        onResetProgress={resetProgress}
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
