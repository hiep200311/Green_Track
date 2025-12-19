import { useState, useEffect, useRef } from 'react';
import { FileText } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { CompanyReportView } from '@/components/report/views/CompanyReportView';
import { 
  getFacilities, 
  getAllGhgReports, 
  generateGoogleDocsWithProgress,
  getReportJobStatus,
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
  const eventSourceRef = useRef<EventSource | null>(null);

  // Load facilities và reports khi component mount
  useEffect(() => {
    loadData();
    restoreDownloadProgress();
    
    // Cleanup SSE connection on unmount
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  // Lưu progress vào localStorage để giữ khi chuyển tab
  useEffect(() => {
    if (exportProgress) {
      localStorage.setItem('downloadProgress', JSON.stringify({
        reportId: selectedReport,
        progress: exportProgress,
        timestamp: Date.now()
      }));
    } else {
      localStorage.removeItem('downloadProgress');
    }
  }, [exportProgress, selectedReport]);

  // Khôi phục progress nếu đang có download chạy dở
  const restoreDownloadProgress = () => {
    const savedProgress = localStorage.getItem('downloadProgress');
    if (savedProgress) {
      try {
        const { reportId, progress, timestamp } = JSON.parse(savedProgress);
        
        // Chỉ khôi phục nếu không quá 1 giờ và chưa completed
        const oneHour = 60 * 60 * 1000;
        if (Date.now() - timestamp < oneHour && !progress.completed) {
          setSelectedReport(reportId);
          setExportProgress(progress);
          setIsExporting(true);
          
          // Reconnect SSE
          reconnectSSE(reportId);
        } else if (progress.completed) {
          // Nếu đã completed, chỉ hiển thị thông báo
          toast.success('Báo cáo trước đó đã tạo xong!');
          localStorage.removeItem('downloadProgress');
        }
      } catch (error) {
        console.error('Error restoring progress:', error);
        localStorage.removeItem('downloadProgress');
      }
    }
  };

  // Reconnect SSE cho download đang chạy dở
  const reconnectSSE = async (reportId: number) => {
    const userStr = localStorage.getItem('user');
    const userObj = userStr ? JSON.parse(userStr) : null;
    const userEmail = userObj?.googleEmail || userObj?.email || userObj?.google_email;

    eventSourceRef.current = generateGoogleDocsWithProgress(
      reportId,
      userEmail,
      // onProgress callback
      (progressEvent) => {
        console.log('SSE Progress (reconnected):', progressEvent);
        setExportProgress({
          step: progressEvent.step,
          totalSteps: progressEvent.totalSteps,
          message: progressEvent.message,
          completed: progressEvent.completed || false,
          googleDocsUrl: progressEvent.data?.googleDocsUrl,
          editUrl: progressEvent.data?.editUrl,
        });
        
        if (progressEvent.completed && progressEvent.data?.googleDocsUrl) {
          setReports(prev => prev.map(r => 
            r.id === reportId 
              ? { ...r, googleDocsUrl: progressEvent.data?.googleDocsUrl }
              : r
          ));
          
          toast.success('Báo cáo đã được tạo thành công!');
          
          setTimeout(() => {
            if (progressEvent.data?.googleDocsUrl) {
              window.open(progressEvent.data.googleDocsUrl, '_blank');
            }
            setIsExporting(false);
            localStorage.removeItem('downloadProgress');
          }, 1000);
        }
      },
      // onError callback
      (error) => {
        console.error('Error generating report:', error);
        setExportProgress(null);
        setIsExporting(false);
        localStorage.removeItem('downloadProgress');
        toast.error(error.message || 'Có lỗi khi tạo báo cáo');
      },
      // onComplete callback
      (data) => {
        console.log('SSE Complete (reconnected):', data);
        setExportProgress({
          step: 9,
          totalSteps: 9,
          message: 'Hoàn thành!',
          completed: true,
          googleDocsUrl: data.googleDocsUrl,
          editUrl: data.editUrl,
        });

        setReports(prev => prev.map(r => 
          r.id === reportId 
            ? { ...r, googleDocsUrl: data.googleDocsUrl }
            : r
        ));

        toast.success('Báo cáo đã được tạo thành công! Bạn có thể chỉnh sửa trực tiếp trên Google Docs.');
        
        setTimeout(() => {
          window.open(data.googleDocsUrl, '_blank');
          setIsExporting(false);
          localStorage.removeItem('downloadProgress');
        }, 1000);
      }
    );

    // Immediate job-status check on reconnect
    try {
      const statusResp = await getReportJobStatus(reportId);
      console.log('[report] job-status check on reconnect', statusResp);
      if (statusResp?.success && statusResp.data?.status === 'COMPLETED' && statusResp.data?.googleDocsUrl) {
        setExportProgress({
          step: 9,
          totalSteps: 9,
          message: 'Hoàn thành!',
          completed: true,
          googleDocsUrl: statusResp.data.googleDocsUrl,
          editUrl: statusResp.data.googleDocsUrl,
        });

        setReports(prev => prev.map(r => r.id === reportId ? { ...r, googleDocsUrl: statusResp.data.googleDocsUrl } : r));

        window.open(statusResp.data.googleDocsUrl, '_blank');
        setIsExporting(false);
        localStorage.removeItem('downloadProgress');

        if (eventSourceRef.current) {
          eventSourceRef.current.close();
          eventSourceRef.current = null;
        }
      }
    } catch (error) {
      console.error('[report] job-status check on reconnect failed:', error);
    }
  };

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
    
    // Get user email from localStorage (if available)
    const userStr = localStorage.getItem('user');
    const userObj = userStr ? JSON.parse(userStr) : null;
    const userEmail = userObj?.googleEmail || userObj?.email || userObj?.google_email;

    // Create SSE connection for real-time progress
    eventSourceRef.current = generateGoogleDocsWithProgress(
      selectedReport,
      userEmail,
      // onProgress callback
      (progressEvent) => {
        console.log('SSE Progress:', progressEvent);
        setExportProgress({
          step: progressEvent.step,
          totalSteps: progressEvent.totalSteps,
          message: progressEvent.message,
          completed: progressEvent.completed || false,
          googleDocsUrl: progressEvent.data?.googleDocsUrl,
          editUrl: progressEvent.data?.editUrl,
        });
        
        // If completed during progress event, handle it
        if (progressEvent.completed && progressEvent.data?.googleDocsUrl) {
          // Update local state with new URL
          setReports(prev => prev.map(r => 
            r.id === selectedReport 
              ? { ...r, googleDocsUrl: progressEvent.data?.googleDocsUrl }
              : r
          ));
          
          toast.success('Báo cáo đã được tạo thành công!');
          
          // Auto open after 1 second
          setTimeout(() => {
            if (progressEvent.data?.googleDocsUrl) {
              window.open(progressEvent.data.googleDocsUrl, '_blank');
            }
            setIsExporting(false);
            localStorage.removeItem('downloadProgress');
          }, 1000);
        }
      },
      // onError callback
      (error) => {
        console.error('Error generating report:', error);
        setExportProgress(null);
        setIsExporting(false);
        localStorage.removeItem('downloadProgress');
        toast.error(error.message || 'Có lỗi khi tạo báo cáo');
      },
      // onComplete callback
      (data) => {
        console.log('SSE Complete:', data);
        // Update progress to completed with URL
        setExportProgress({
          step: 9,
          totalSteps: 9,
          message: 'Hoàn thành!',
          completed: true,
          googleDocsUrl: data.googleDocsUrl,
          editUrl: data.editUrl,
        });

        // Update local state with new URL
        setReports(prev => prev.map(r => 
          r.id === selectedReport 
            ? { ...r, googleDocsUrl: data.googleDocsUrl }
            : r
        ));

        toast.success('Báo cáo đã được tạo thành công! Bạn có thể chỉnh sửa trực tiếp trên Google Docs.');
        
        // Auto open after 1 second
        setTimeout(() => {
          window.open(data.googleDocsUrl, '_blank');
          setIsExporting(false);
          localStorage.removeItem('downloadProgress');
        }, 1000);
      }
    );

    // --- NEW: Immediately check job status in case generation already finished (worker wrote URL but SSE missed it)
    try {
      const statusResp = await getReportJobStatus(selectedReport);
      console.log('[report] immediate job-status check after starting SSE', statusResp);
      if (statusResp?.success && statusResp.data?.status === 'COMPLETED' && statusResp.data?.googleDocsUrl) {
        // If completed, set export progress and open URL
        setExportProgress({
          step: 9,
          totalSteps: 9,
          message: 'Hoàn thành!',
          completed: true,
          googleDocsUrl: statusResp.data.googleDocsUrl,
          editUrl: statusResp.data.googleDocsUrl,
        });

        setReports(prev => prev.map(r => r.id === selectedReport ? { ...r, googleDocsUrl: statusResp.data.googleDocsUrl } : r));

        window.open(statusResp.data.googleDocsUrl, '_blank');
        setIsExporting(false);
        localStorage.removeItem('downloadProgress');

        // Close SSE if open
        if (eventSourceRef.current) {
          eventSourceRef.current.close();
          eventSourceRef.current = null;
        }
      }
    } catch (error) {
      console.error('[report] job-status check failed:', error);
    }
  };

  const resetProgress = () => {
    setExportProgress(null);
    setIsExporting(false);
    localStorage.removeItem('downloadProgress');
    
    // Close SSE connection nếu còn
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  };

  return (
    <main className="flex-1 space-y-3 sm:space-y-4 p-3 sm:p-4 md:p-6 lg:p-8">
      <PageHeader
        title="Báo cáo & Kiểm kê"
        description="Quản lý, xem lại và xuất các báo cáo kiểm kê khí thải."
        icon={FileText}
        iconClassName="bg-green-600 shadow-green-600/20"
      />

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
