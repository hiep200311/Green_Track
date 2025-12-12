import { IsNotEmpty, IsInt, IsString, IsOptional, Min, Max } from 'class-validator';
import { ParseNumber } from '../../common/decorators/parse-number.decorator';

export class CreateElectricityEmissionDto {
  @IsNotEmpty({ message: 'GHG Report ID is required' })
  ghgReportId: string;

  @IsInt()
  @Min(1)
  @Max(12)
  @IsNotEmpty({ message: 'Month is required' })
  month: number;

  @IsNotEmpty({ message: 'Electricity amount is required' })
  @ParseNumber()
  electricityAmount: number;

  @IsString()
  @IsNotEmpty({ message: 'Unit is required' })
  unit: string;

  @IsString()
  @IsOptional()
  dataSource?: string;
}

export class ElectricityEmissionResponseDto {
  id: string;
  ghgReportId: string;
  month: number;
  electricityAmount: string;
  unit: string;
  dataSource?: string;
  efCo2PerKwh?: string;
  emissionCo2e?: string;
  createdAt: Date;
  updatedAt: Date;
}
