import { IsNotEmpty, IsInt, IsDateString, IsString, IsOptional, MaxLength, IsIn } from 'class-validator';

export class CreateGhgReportDto {
  @IsNotEmpty({ message: 'Facility ID is required' })
  facilityId: string;

  @IsInt()
  @IsNotEmpty({ message: 'Report year is required' })
  reportYear: number;

  @IsDateString()
  @IsNotEmpty({ message: 'Period start is required' })
  periodStart: string;

  @IsDateString()
  @IsNotEmpty({ message: 'Period end is required' })
  periodEnd: string;

  @IsString()
  @IsIn(['control', 'operation'], { message: 'Control method must be either "control" or "operation"' })
  @IsNotEmpty({ message: 'Control method is required' })
  controlMethod: string;

  @IsString()
  @IsOptional()
  @MaxLength(1000)
  description?: string;
}

export class UpdateGhgReportDto {
  @IsInt()
  @IsOptional()
  reportYear?: number;

  @IsDateString()
  @IsOptional()
  periodStart?: string;

  @IsDateString()
  @IsOptional()
  periodEnd?: string;

  @IsString()
  @IsIn(['control', 'operation'])
  @IsOptional()
  controlMethod?: string;

  @IsString()
  @IsOptional()
  @MaxLength(1000)
  description?: string;
}

export class GhgReportResponseDto {
  id: string;
  facilityId: string;
  facilityName?: string;
  reportYear: number;
  periodStart: string;
  periodEnd: string;
  controlMethod: string;
  description?: string;
  googleDocsUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}
