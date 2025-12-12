import { IsNotEmpty, IsString, IsOptional, IsEnum, IsNumber } from 'class-validator';

// Scope3 Category enum (matches Prisma enum)
export enum Scope3CategoryEnum {
  CAT3_TRANSPORT = 'CAT3_TRANSPORT',
  CAT4_EXTERNAL_USE = 'CAT4_EXTERNAL_USE',
  CAT5_ORG_PRODUCTS = 'CAT5_ORG_PRODUCTS',
  CAT6_OTHER = 'CAT6_OTHER',
}

export const SCOPE3_CATEGORY_LABELS: Record<Scope3CategoryEnum, string> = {
  [Scope3CategoryEnum.CAT3_TRANSPORT]: 'Category 3 – Dịch vụ vận tải',
  [Scope3CategoryEnum.CAT4_EXTERNAL_USE]: 'Category 4 – Sử dụng sản phẩm bên ngoài',
  [Scope3CategoryEnum.CAT5_ORG_PRODUCTS]: 'Category 5 – Sử dụng sản phẩm của tổ chức',
  [Scope3CategoryEnum.CAT6_OTHER]: 'Category 6 – Các nguồn khác',
};

export class CreateScope3IndirectEmissionDto {
  @IsNotEmpty({ message: 'GHG Report ID is required' })
  ghgReportId: string;

  @IsEnum(Scope3CategoryEnum, { message: 'Invalid Scope3 category' })
  @IsNotEmpty({ message: 'Category is required' })
  category: Scope3CategoryEnum;

  @IsString()
  @IsNotEmpty({ message: 'Item name is required' })
  itemName: string;

  @IsNumber()
  @IsNotEmpty({ message: 'Emission value is required' })
  emissionValue: number;

  @IsString()
  @IsOptional()
  unit?: string; // Defaults to 'tCO2e'

  @IsString()
  @IsOptional()
  dataSource?: string;
}

export class UpdateScope3IndirectEmissionDto {
  @IsEnum(Scope3CategoryEnum, { message: 'Invalid Scope3 category' })
  @IsOptional()
  category?: Scope3CategoryEnum;

  @IsString()
  @IsOptional()
  itemName?: string;

  @IsNumber()
  @IsOptional()
  emissionValue?: number;

  @IsString()
  @IsOptional()
  unit?: string;

  @IsString()
  @IsOptional()
  dataSource?: string;
}

export class Scope3IndirectEmissionResponseDto {
  id: string;
  ghgReportId: string;
  category: string;
  categoryLabel: string;
  itemName: string;
  emissionValue: string;
  unit: string;
  dataSource?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Scope3SummaryDto {
  totalEmission: string;
  byCategory: {
    category: string;
    categoryLabel: string;
    totalEmission: string;
    itemCount: number;
  }[];
}
