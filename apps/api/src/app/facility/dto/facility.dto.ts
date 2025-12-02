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
  businessLicense?: string;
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
  }>;
}
