import { IsNotEmpty, IsString, IsOptional, MaxLength } from 'class-validator';

export class CreateFacilityDto {
  @IsNotEmpty({ message: 'Company ID is required' })
  companyId: string;

  @IsString()
  @IsNotEmpty({ message: 'Facility name is required' })
  @MaxLength(255)
  name: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  capacity?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  provinceCode?: string;

  @IsString()
  @IsOptional()
  districtCode?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  businessLicense?: string;
}

export class UpdateFacilityDto {
  @IsString()
  @IsOptional()
  @MaxLength(255)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  capacity?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  provinceCode?: string;

  @IsString()
  @IsOptional()
  districtCode?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  businessLicense?: string;
}

export class FacilityResponseDto {
  id: string;
  companyId: string;
  companyName?: string;
  name: string;
  capacity?: string;
  address?: string;
  provinceCode?: string;
  districtCode?: string;
  businessLicense?: string;
  totalCo2e?: number;
  createdAt: Date;
  updatedAt: Date;
  ghgReports?: Array<{
    id: string;
    reportYear: number;
    periodStart: Date;
    periodEnd: Date;
  }>;
  legalRepresentatives?: Array<{
    id?: string;
    fullName: string;
    dateOfBirth?: Date;
    nationality?: string;
    positionTitle?: string;
    contactAddress?: string;
  }>;
  equipments?: Array<{
    id?: string;
    equipmentName: string;
    brand?: string;
    capacity?: string;
    fuelType?: string;
    quantity?: number;
    notes?: string;
  }>;
  productionProcesses?: Array<{
    id?: string;
    processImageUrl?: string;
    description?: string;
  }>;
  wastewaterTreatmentProcesses?: Array<{
    id?: string;
    treatmentType?: string;
    hasTreatment: boolean;
    processImageUrl?: string;
    description?: string;
  }>;
}
