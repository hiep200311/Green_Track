// ==========================================
// LEGAL REPRESENTATIVE DTOs
// ==========================================

export interface CreateLegalRepresentativeDto {
  facilityId: bigint;
  fullName: string;
  dateOfBirth?: Date | string; // Accept both Date and string (YYYY-MM-DD)
  nationality?: string;
  positionTitle?: string;
  contactAddress?: string;
  phone?: string;
  email?: string;
}

export interface UpdateLegalRepresentativeDto {
  fullName?: string;
  dateOfBirth?: Date | string; // Accept both Date and string (YYYY-MM-DD)
  nationality?: string;
  positionTitle?: string;
  contactAddress?: string;
  phone?: string;
  email?: string;
}

export interface LegalRepresentativeResponseDto {
  id: bigint;
  facilityId: bigint;
  fullName: string;
  dateOfBirth?: Date;
  nationality?: string;
  positionTitle?: string;
  contactAddress?: string;
  phone?: string;
  email?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// EQUIPMENT DTOs
// ==========================================

export interface CreateEquipmentDto {
  facilityId: bigint;
  equipmentName: string;
  brand?: string;
  capacity?: string;
  fuelType?: string;
  quantity?: number;
  notes?: string;
}

export interface UpdateEquipmentDto {
  equipmentName?: string;
  brand?: string;
  capacity?: string;
  fuelType?: string;
  quantity?: number;
  notes?: string;
}

export interface EquipmentResponseDto {
  id: bigint;
  facilityId: bigint;
  equipmentName: string;
  brand?: string;
  capacity?: string;
  fuelType?: string;
  quantity?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// PRODUCTION PROCESS DTOs
// ==========================================

export interface CreateProductionProcessDto {
  facilityId: bigint;
  processImageUrl?: string;
  description?: string;
}

export interface UpdateProductionProcessDto {
  processImageUrl?: string;
  description?: string;
}

export interface ProductionProcessResponseDto {
  id: bigint;
  facilityId: bigint;
  processImageUrl?: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// WASTEWATER TREATMENT PROCESS DTOs
// ==========================================

export type TreatmentType =
  | 'WASTEWATER'
  | 'AIR_EMISSION'
  | 'SOLID_WASTE'
  | 'OTHER';

export interface CreateWastewaterTreatmentProcessDto {
  facilityId: bigint;
  treatmentType: TreatmentType | string;
  hasTreatment: boolean;
  processImageUrl?: string;
  description?: string;
}

export interface UpdateWastewaterTreatmentProcessDto {
  treatmentType?: TreatmentType | string;
  hasTreatment?: boolean;
  processImageUrl?: string;
  description?: string;
}

export interface WastewaterTreatmentProcessResponseDto {
  id: bigint;
  facilityId: bigint;
  treatmentType: string;
  hasTreatment: boolean;
  processImageUrl?: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}
