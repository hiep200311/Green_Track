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
  step: number;
  totalSteps: number;
  message: string;
  completed?: boolean;
  googleDocsUrl?: string;
  editUrl?: string;
}

// Progress steps với thời gian ước tính (tổng ~45 giây)
export const PROGRESS_STEPS = [
  { message: 'Đang lấy dữ liệu báo cáo...', duration: 2000 },
  { message: 'Đang tạo cấu trúc thư mục...', duration: 3000 },
  { message: 'Đang sao chép template...', duration: 4000 },
  { message: 'Đang thay thế nội dung...', duration: 8000 },
  { message: 'Đang xử lý quy trình sản xuất...', duration: 5000 },
  { message: 'Đang chèn bảng biểu...', duration: 10000 },
  { message: 'Đang dọn dẹp placeholders...', duration: 3000 },
  { message: 'Đang xử lý hình ảnh...', duration: 8000 },
  { message: 'Đang cấp quyền và lưu báo cáo...', duration: 2000 },
];

// Lấy danh sách facilities
export const getFacilities = async (): Promise<Facility[]> => {
  const response = await api.get('/facilities');
  return response.data;
};

// Lấy danh sách GHG reports theo facility
export const getGhgReportsByFacility = async (facilityId: number): Promise<GhgReport[]> => {
  const response = await api.get(`/ghg-reports?facilityId=${facilityId}`);
  return response.data;
};

// Lấy danh sách tất cả GHG reports
export const getAllGhgReports = async (): Promise<GhgReport[]> => {
  const response = await api.get('/ghg-reports');
  return response.data;
};

// Lấy chi tiết GHG report
export const getGhgReportById = async (reportId: number): Promise<GhgReport> => {
  const response = await api.get(`/ghg-reports/${reportId}`);
  return response.data;
};

// Tạo Google Docs từ report
export const generateGoogleDocs = async (
  reportId: number,
  data: GenerateGoogleDocsRequest
): Promise<GenerateGoogleDocsResponse> => {
  const response = await api.post(`/reports/${reportId}/generate-google-docs`, data);
  return response.data;
};

// Lọc reports theo năm
export const filterReportsByYear = (reports: GhgReport[], year: string): GhgReport[] => {
  if (!year || year === 'all') return reports;
  return reports.filter(report => report.reportYear.toString() === year);
};

// Lọc reports theo facility
export const filterReportsByFacility = (reports: GhgReport[], facilityId: string): GhgReport[] => {
  if (!facilityId || facilityId === 'all') return reports;
  return reports.filter(report => report.facilityId.toString() === facilityId);
};

// Lấy danh sách các năm duy nhất từ reports
export const getUniqueYears = (reports: GhgReport[]): string[] => {
  const years = reports.map(report => report.reportYear.toString());
  return Array.from(new Set(years)).sort((a, b) => parseInt(b) - parseInt(a));
};
