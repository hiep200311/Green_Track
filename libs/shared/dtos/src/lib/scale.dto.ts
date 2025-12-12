// ==========================================
// SCALE PRODUCT OUTPUT DTOs (Sản phẩm/Sản lượng)
// ==========================================

export interface CreateProductOutputDto {
  reportScaleId: number;
  sortOrder?: number;
  productName: string;
  unit: string;
  outputAmount: number;
}

export interface UpdateProductOutputDto {
  sortOrder?: number;
  productName?: string;
  unit?: string;
  outputAmount?: number;
}

export interface ProductOutputResponseDto {
  id: number;
  reportScaleId: number;
  sortOrder: number;
  productName: string;
  unit: string;
  outputAmount: number;
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// SCALE CARBON SINK DTOs (Bể hấp thụ KNK)
// ==========================================

export interface CreateCarbonSinkDto {
  reportScaleId: number;
  areaHa: number;
  absorptionFactor?: number; // default 2.0
  isDisplayed?: boolean; // default true
}

export interface UpdateCarbonSinkDto {
  areaHa?: number;
  absorptionFactor?: number;
  isDisplayed?: boolean;
}

export interface CarbonSinkResponseDto {
  id: number;
  reportScaleId: number;
  areaHa: number;
  absorptionFactor: number;
  absorptionTCo2: number; // Calculated: areaHa * absorptionFactor
  isDisplayed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// Bulk Operations (for create/update with report)
// ==========================================

export interface ProductOutputInput {
  id?: number; // If provided, update; else create
  sortOrder: number;
  productName: string;
  unit: string;
  outputAmount: number;
}

export interface CarbonSinkInput {
  id?: number; // If provided, update; else create
  areaHa: number;
  absorptionFactor?: number;
  isDisplayed?: boolean;
}
