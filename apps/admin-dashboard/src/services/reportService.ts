import { api } from './api';

export interface Facility {
  id: number;
  name: string;
  address?: string;
  capacity?: string;
}

export interface GhgReport {
  id: number;
  facilityId: number;
  reportYear: number;
  periodStart: string;
  periodEnd: string;
  controlMethod: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  googleDocsUrl?: string;
  facility?: Facility;
}

export interface GenerateGoogleDocsRequest {
  userEmail?: string;
}

export interface GenerateGoogleDocsResponse {
  success: boolean;
  message: string;
  data: {
    fileId: string;
    googleDocsUrl: string;
    editUrl: string;
  };
  error?: string;
}

// Progress event từ SSE
export interface ProgressEvent {
  data?: any;
  step: number;
  totalSteps: number;
  message: string;
  completed?: boolean;
  error?: string;
  googleDocsUrl?: string;
  editUrl?: string;
}

// Progress steps với thời gian ước tính (tổng ~90 giây)
export const PROGRESS_STEPS = [
  { message: 'Đang lấy dữ liệu báo cáo...', duration: 3000 },
  { message: 'Đang tạo cấu trúc thư mục...', duration: 5000 },
  { message: 'Đang sao chép template...', duration: 6000 },
  { message: 'Đang thay thế nội dung...', duration: 12000 },
  { message: 'Đang xử lý quy trình sản xuất...', duration: 8000 },
  { message: 'Đang chèn bảng biểu...', duration: 25000 }, // Bảng nhiều nên lâu
  { message: 'Đang dọn dẹp placeholders...', duration: 5000 },
  { message: 'Đang xử lý hình ảnh...', duration: 20000 }, // Upload ảnh lên Drive lâu
  { message: 'Đang cấp quyền và lưu báo cáo...', duration: 6000 },
];

// Lấy danh sách facilities
export const getFacilities = async (): Promise<Facility[]> => {
  const response = await api.get('/facilities');
  return response.data;
};

// Lấy danh sách GHG reports theo facility
export const getGhgReportsByFacility = async (
  facilityId: number,
): Promise<GhgReport[]> => {
  const response = await api.get(`/ghg-reports?facilityId=${facilityId}`);
  return response.data;
};

// Lấy danh sách tất cả GHG reports
export const getAllGhgReports = async (): Promise<GhgReport[]> => {
  const response = await api.get('/ghg-reports');
  return response.data;
};

// Lấy chi tiết GHG report
export const getGhgReportById = async (
  reportId: number,
): Promise<GhgReport> => {
  const response = await api.get(`/ghg-reports/${reportId}`);
  return response.data;
};

// Lấy trạng thái job/report (status, googleDocsUrl...)
export const getReportJobStatus = async (reportId: number) => {
  const response = await api.get(`/reports/${reportId}/job-status`);
  return response.data;
};

// Tạo Google Docs từ report
export const generateGoogleDocs = async (
  reportId: number,
  data: GenerateGoogleDocsRequest,
): Promise<GenerateGoogleDocsResponse> => {
  const response = await api.post(
    `/reports/${reportId}/generate-google-docs`,
    data,
  );
  return response.data;
};

// Tạo Google Docs với SSE progress updates
export const generateGoogleDocsWithProgress = (
  reportId: number,
  userEmail?: string,
  onProgress?: (event: ProgressEvent) => void,
  onError?: (error: Error) => void,
  onComplete?: (data: {
    fileId: string;
    googleDocsUrl: string;
    editUrl: string;
  }) => void,
): EventSource => {
  // Build URL with auth token
  const token = localStorage.getItem('accessToken');
  console.log(
    'SSE Token:',
    token ? `${token.substring(0, 20)}...` : 'NO TOKEN FOUND',
  );

  // Use smart API base URL detection (same as api.ts)
  const getApiBaseUrl = (): string => {
    const envApiUrl = (import.meta as any).env?.VITE_API_BASE_URL;
    if (envApiUrl && envApiUrl !== 'http://localhost:3000') {
      return envApiUrl;
    }
    const hostname = window.location.hostname;
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
      // Always use HTTP for API in development
      let apiHostname = hostname;
      if (hostname.includes('devtunnels.ms') || hostname.includes('-')) {
        apiHostname = hostname.replace(/-\d+\./, '-3000.');
      }
      return `http://${apiHostname}:3000`;
    }
    return 'http://localhost:3000';
  };

  const baseUrl = getApiBaseUrl();

  // Create EventSource URL with token and userEmail as query params
  let url = `${baseUrl}/api/v1/reports/${reportId}/generate-google-docs-stream`;
  const params = new URLSearchParams();

  if (token) {
    params.append('token', token);
  }
  if (userEmail) {
    params.append('userEmail', userEmail);
  }

  if (params.toString()) {
    url += `?${params.toString()}`;
  }

  console.log('SSE URL:', url);

  // Create EventSource
  const eventSource = new EventSource(url);

  // Listen for messages
  eventSource.onmessage = (event) => {
    try {
      const progress: ProgressEvent = JSON.parse(event.data);

      // Call progress callback
      if (onProgress) {
        onProgress(progress);
      }

      // Check if completed
      if (progress.completed) {
        if (progress.error) {
          // Error occurred
          if (onError) {
            onError(new Error(progress.error));
          }
        } else if (progress.data) {
          // Success
          if (onComplete) {
            onComplete({
              fileId: progress.data.fileId!,
              googleDocsUrl: progress.data.googleDocsUrl!,
              editUrl: progress.data.editUrl!,
            });
          }
        }

        // Close connection
        eventSource.close();
      }
    } catch (error) {
      console.error('Error parsing SSE message:', error);
      if (onError) {
        onError(error as Error);
      }
      eventSource.close();
    }
  };

  // Handle errors
  eventSource.onerror = (error) => {
    console.error('SSE connection error:', error);
    if (onError) {
      onError(new Error('Kết nối bị gián đoạn'));
    }
    eventSource.close();
  };

  return eventSource;
};

// Lọc reports theo năm
export const filterReportsByYear = (
  reports: GhgReport[],
  year: string,
): GhgReport[] => {
  if (!year || year === 'all') return reports;
  return reports.filter((report) => report.reportYear.toString() === year);
};

// Lọc reports theo facility
export const filterReportsByFacility = (
  reports: GhgReport[],
  facilityId: string,
): GhgReport[] => {
  if (!facilityId || facilityId === 'all') return reports;
  return reports.filter(
    (report) => report.facilityId.toString() === facilityId,
  );
};

// Lấy danh sách các năm duy nhất từ reports
export const getUniqueYears = (reports: GhgReport[]): string[] => {
  const years = reports.map((report) => report.reportYear.toString());
  return Array.from(new Set(years)).sort((a, b) => parseInt(b) - parseInt(a));
};
