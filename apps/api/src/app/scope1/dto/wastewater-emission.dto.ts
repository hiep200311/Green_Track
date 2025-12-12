import { IsNotEmpty, IsInt, IsString, IsOptional, Min, Max } from 'class-validator';

export class CreateWastewaterEmissionDto {
  @IsNotEmpty({ message: 'GHG Report ID is required' })
  ghgReportId: string;

  @IsInt()
  @Min(1)
  @Max(12)
  @IsNotEmpty({ message: 'Month is required' })
  month: number;

  @IsInt()
  @Min(1)
  @IsNotEmpty({ message: 'Working days is required' })
  workingDays: number;

  @IsInt()
  @Min(1)
  @IsNotEmpty({ message: 'Employee count is required' })
  employeeCount: number;

  @IsString()
  @IsOptional()
  dataSource?: string;
}

export class WastewaterEmissionResponseDto {
  id: string;
  ghgReportId: string;
  month: number;
  workingDays: number;
  employeeCount: number;
  dataSource?: string;
  waterPerEmpDay?: string;
  efCo2ePerM3?: string;
  wastewaterVolume?: string;
  emissionCo2e?: string;
  createdAt: Date;
  updatedAt: Date;
}
