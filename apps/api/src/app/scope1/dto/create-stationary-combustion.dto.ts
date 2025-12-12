import { IsNotEmpty, IsNumber, IsString, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ParseNumber } from '../../common/decorators/parse-number.decorator';

export class CreateStationaryCombustionDto {
  @IsNotEmpty({ message: 'GHG Report ID là bắt buộc' })
  @IsNumber({}, { message: 'GHG Report ID phải là số' })
  @Type(() => Number)
  ghgReportId: number;

  @IsNotEmpty({ message: 'Fuel Emission Factor ID là bắt buộc' })
  @IsNumber({}, { message: 'Fuel Emission Factor ID phải là số' })
  @Type(() => Number)
  fuelEmissionFactorId: number;

  @IsNotEmpty({ message: 'Lượng nhiên liệu là bắt buộc' })
  @IsNumber({}, { message: 'Lượng nhiên liệu phải là số' })
  @Min(0, { message: 'Lượng nhiên liệu phải >= 0' })
  @ParseNumber()
  amount: number;

  @IsNotEmpty({ message: 'Đơn vị là bắt buộc' })
  @IsString({ message: 'Đơn vị phải là chuỗi' })
  unit: string;

  @IsOptional()
  @IsString({ message: 'Nguồn dữ liệu phải là chuỗi' })
  dataSource?: string;
}
