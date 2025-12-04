// ==========================================
// REPORT GEOGRAPHIC BOUNDARY DTOs
// ==========================================

export interface CreateReportGeographicBoundaryDto {
  ghgReportId: bigint;
  eastBoundary?: string;
  westBoundary?: string;
  southBoundary?: string;
  northBoundary?: string;
}

export interface UpdateReportGeographicBoundaryDto {
  eastBoundary?: string;
  westBoundary?: string;
  southBoundary?: string;
  northBoundary?: string;
}

export interface ReportGeographicBoundaryResponseDto {
  id: bigint;
  ghgReportId: bigint;
  eastBoundary?: string;
  westBoundary?: string;
  southBoundary?: string;
  northBoundary?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// REPORT CONSTRUCTION ITEM DTOs
// ==========================================

export interface CreateReportConstructionItemDto {
  ghgReportId: bigint;
  sortOrder: number;
  itemName: string;
  areaM2: number;
  notes?: string;
}

export interface UpdateReportConstructionItemDto {
  sortOrder?: number;
  itemName?: string;
  areaM2?: number;
  notes?: string;
}

export interface ReportConstructionItemResponseDto {
  id: bigint;
  ghgReportId: bigint;
  sortOrder: number;
  itemName: string;
  areaM2: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// REPORT SCALE DTOs
// ==========================================

export type BoundaryMethod = 'OPERATIONAL_CONTROL' | 'FINANCIAL_CONTROL';

export interface CreateReportScaleDto {
  ghgReportId: bigint;
  facilityAreaM2?: number;
  boundaryMethod?: BoundaryMethod;
  projectLocation?: string;
  emissionBoundaryDesc?: string;
  laborCount?: number;
  workHoursPerShift?: number;
  shiftsPerDay?: number;
  workingDaysPerMonth?: number;
  orgChartImageUrl?: string;
  designCapacity?: string;
  initialCharterCapital?: number;
}

export interface UpdateReportScaleDto {
  facilityAreaM2?: number;
  boundaryMethod?: BoundaryMethod;
  projectLocation?: string;
  emissionBoundaryDesc?: string;
  laborCount?: number;
  workHoursPerShift?: number;
  shiftsPerDay?: number;
  workingDaysPerMonth?: number;
  orgChartImageUrl?: string;
  designCapacity?: string;
  initialCharterCapital?: number;
}

export interface ReportScaleResponseDto {
  id: bigint;
  ghgReportId: bigint;
  facilityAreaM2?: number;
  boundaryMethod?: BoundaryMethod;
  projectLocation?: string;
  emissionBoundaryDesc?: string;
  laborCount?: number;
  workHoursPerShift?: number;
  shiftsPerDay?: number;
  workingDaysPerMonth?: number;
  orgChartImageUrl?: string;
  designCapacity?: string;
  initialCharterCapital?: number;
  createdAt: Date;
  updatedAt: Date;
}
