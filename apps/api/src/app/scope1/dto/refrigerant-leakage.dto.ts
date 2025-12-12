import { IsNotEmpty, IsInt, IsString, IsOptional, IsDecimal, Min, Max } from 'class-validator';
import { ParseNumber } from '../../common/decorators/parse-number.decorator';

export class CreateRefrigerantLeakageDto {
  @IsNotEmpty({ message: 'GHG Report ID is required' })
  ghgReportId: string;

  @IsInt()
  @Min(1)
  @Max(12)
  @IsNotEmpty({ message: 'Month is required' })
  month: number;

  @IsString()
  @IsOptional()
  sourceName?: string;

  @IsString()
  @IsNotEmpty({ message: 'Refrigerant type is required' })
  refrigerantType: string;

  @IsNotEmpty({ message: 'Recharge amount is required' })
  @ParseNumber()
  rechargeAmount: number;

  @IsInt()
  @IsOptional()
  equipmentCount?: number;

  @IsString()
  @IsOptional()
  dataSource?: string;
}

export class RefrigerantLeakageResponseDto {
  id: string;
  ghgReportId: string;
  month: number;
  sourceName?: string;
  refrigerantType: string;
  rechargeAmount: string;
  equipmentCount?: number;
  dataSource?: string;
  gwp?: string;
  hscd?: string;
  emissionCo2e?: string;
  createdAt: Date;
  updatedAt: Date;
}
