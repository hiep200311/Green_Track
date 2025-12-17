import { IsString, IsOptional, IsArray, ValidateNested, IsBoolean, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

export class EmissionCategoryDto {
  @IsString()
  @IsOptional()
  categoryCode?: string | null; // 'S1_STATIONARY', 'S1_MOBILE', 'S2_ELECTRICITY', etc. (null for SCOPE3)

  @IsString()
  scope: string; // 'SCOPE1' or 'SCOPE2' or 'SCOPE3'

  @IsBoolean()
  @IsOptional()
  isEnabled?: boolean;
}

export class UpdateCompanyDto {
  @IsString()
  @IsOptional()
  @MaxLength(255)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  sector?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  country?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  state?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  city?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  postalCode?: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => EmissionCategoryDto)
  emissionCategories?: EmissionCategoryDto[];
}

export class CompanyResponseDto {
  id: string;
  name: string;
  sector?: string;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  postalCode?: string;
  createdAt: Date;
  updatedAt: Date;
  emissionCategories?: Array<{
    id: string;
    categoryCode: string | null;
    scope: string;
    isEnabled: boolean;
  }>;
}
