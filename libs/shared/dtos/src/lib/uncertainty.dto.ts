/**
 * DTOs for Uncertainty Assessment
 */

// ==========================================
// Uncertainty M Method (Phương pháp thống kê)
// ==========================================

export interface UncertaintyMMethodDto {
  id: string;
  code: string;
  description: string;
  mScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUncertaintyMMethodDto {
  code: string;
  description: string;
  mScore: number;
}

export interface UpdateUncertaintyMMethodDto {
  code?: string;
  description?: string;
  mScore?: number;
}

// ==========================================
// Uncertainty F Source (Loại hệ số phát thải)
// ==========================================

export interface UncertaintyFSourceDto {
  id: string;
  code: string;
  description: string;
  fScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUncertaintyFSourceDto {
  code: string;
  description: string;
  fScore: number;
}

export interface UpdateUncertaintyFSourceDto {
  code?: string;
  description?: string;
  fScore?: number;
}

// ==========================================
// Uncertainty Level (Mức độ không chắc chắn)
// ==========================================

export interface UncertaintyLevelDto {
  id: string;
  level: number;
  uMin: number;
  uMax: number | null;
  descriptionVi: string;
  descriptionEn: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUncertaintyLevelDto {
  level: number;
  uMin: number;
  uMax: number | null;
  descriptionVi: string;
  descriptionEn: string;
}

export interface UpdateUncertaintyLevelDto {
  level?: number;
  uMin?: number;
  uMax?: number | null;
  descriptionVi?: string;
  descriptionEn?: string;
}

// ==========================================
// Report Uncertainty Item (Đánh giá độ không chắc chắn)
// ==========================================

export interface ReportUncertaintyItemDto {
  id: string;
  ghgReportId: string;
  mMethodId: string;
  fSourceId: string;
  fuelName: string;
  emissionCategory: string;
  statisticalMethod: string;
  emissionFactorSource: string;
  mScore: number;
  fScore: number;
  pScore: number;
  sharePercentK: number;
  uScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReportUncertaintyItemDto {
  ghgReportId: string;
  mMethodId: string;
  fSourceId: string;
  fuelName: string;
  emissionCategory: string;
  statisticalMethod: string;
  emissionFactorSource: string;
  mScore: number;
  fScore: number;
  pScore: number;
  sharePercentK: number;
  uScore: number;
}

export interface UpdateReportUncertaintyItemDto {
  mMethodId?: string;
  fSourceId?: string;
  fuelName?: string;
  emissionCategory?: string;
  statisticalMethod?: string;
  emissionFactorSource?: string;
  mScore?: number;
  fScore?: number;
  pScore?: number;
  sharePercentK?: number;
  uScore?: number;
}

// ==========================================
// Report Uncertainty Summary (Tổng hợp)
// ==========================================

export interface ReportUncertaintySummaryDto {
  ghgReportId: string;
  totalItems: number;
  totalUScore: number;
  uncertaintyLevel: number;
  uncertaintyDescription: string;
  items: ReportUncertaintyItemDto[];
}

// ==========================================
// Batch Calculate Request (Tính toán hàng loạt)
// ==========================================

export interface CalculateUncertaintyRequestDto {
  ghgReportId: string;
}

export interface CalculateUncertaintyResponseDto {
  success: boolean;
  ghgReportId: string;
  totalItems: number;
  totalUScore: number;
  uncertaintyLevel: number;
  uncertaintyDescription: string;
  items: ReportUncertaintyItemDto[];
}
