import { Injectable } from '@nestjs/common';
import { Decimal } from '@prisma/client/runtime/library';

/**
 * Interface cho hệ số phát thải từ DB
 */
export interface EmissionFactorInput {
  density: number;
  nvc: number;
  efCo2: number;
  efCh4: number;
  efN2o: number;
  gwpCh4: number;
  gwpN2o: number;
}

/**
 * Kết quả tính toán phát thải
 */
export interface EmissionCalculationResult {
  // Hệ số đầu vào
  density: number;
  nvc: number;
  efCo2: number;
  efCh4: number;
  efN2o: number;
  gwpCh4: number;
  gwpN2o: number;

  // Kết quả tính toán
  mass: number;              // C = A * B / 1000000
  energyConsumed: number;    // E = C * D
  emissionCo2: number;       // G1 = E * F1
  emissionCh4: number;       // G2 = E * F2
  emissionN2o: number;       // G3 = E * F3
  emissionCo2e: number;      // G = G1 + G2*gwpCh4 + G3*gwpN2o
}

@Injectable()
export class Scope1EmissionCalculationService {
  /**
   * Tính toán phát thải theo công thức từ hình ảnh
   * 
   * @param amount - A: Lượng nhiên liệu tiêu thụ
   * @param emissionFactor - Hệ số phát thải từ DB
   * @returns Kết quả tính toán đầy đủ
   */
  calculateEmissions(
    amount: number,
    emissionFactor: EmissionFactorInput
  ): EmissionCalculationResult {
    // BƯỚC 1: Tính khối lượng (C = A * B / 1000000)
    // B là density (khối lượng riêng)
    const mass = (amount * emissionFactor.density) / 1000000;

    // BƯỚC 2: Tính năng lượng tiêu thụ (E = C * D)
    // D là NVC (nhiệt trị, TJ/Gg)
    const energyConsumed = mass * emissionFactor.nvc;

    // BƯỚC 3: Tính phát thải từng loại khí
    // G1 = E * F1 (CO2)
    const emissionCo2 = energyConsumed * emissionFactor.efCo2;

    // G2 = E * F2 (CH4)
    const emissionCh4 = energyConsumed * emissionFactor.efCh4;

    // G3 = E * F3 (N2O)
    const emissionN2o = energyConsumed * emissionFactor.efN2o;

    // BƯỚC 4: Tính tổng phát thải CO2 tương đương
    // G = G1 + G2*gwpCh4 + G3*gwpN2o
    const emissionCo2e =
      (emissionCo2 +
      emissionCh4 * 27.9 +
      emissionN2o * 273)/1000; // Chuyển đổi từ kg sang tấn

    return {
      // Hệ số
      density: emissionFactor.density,
      nvc: emissionFactor.nvc,
      efCo2: emissionFactor.efCo2,
      efCh4: emissionFactor.efCh4,
      efN2o: emissionFactor.efN2o,
      gwpCh4: emissionFactor.gwpCh4,
      gwpN2o: emissionFactor.gwpN2o,

      // Kết quả
      mass: this.roundToDecimal(mass, 6),
      energyConsumed: this.roundToDecimal(energyConsumed, 6),
      emissionCo2: this.roundToDecimal(emissionCo2, 6),
      emissionCh4: this.roundToDecimal(emissionCh4, 6),
      emissionN2o: this.roundToDecimal(emissionN2o, 6),
      emissionCo2e: this.roundToDecimal(emissionCo2e, 6),
    };
  }

  /**
   * Làm tròn số đến số chữ số thập phân chỉ định
   */
  private roundToDecimal(value: number, decimals: number): number {
    return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
  }

  /**
   * ==========================================
   * REFRIGERANT LEAKAGE CALCULATION (SCOPE 1)
   * ==========================================
   * Formula: D = A * B * C
   * 
   * A = rechargeAmount (kg) - Lượng nạp bổ sung
   * B = GWP - Global Warming Potential
   * C = HSCD (tấn/kg) - thường = 0.001
   * D = emissionCo2e (tCO2e/năm)
   */
  calculateRefrigerantLeakage(
    rechargeAmount: Decimal,  // A - kg
    gwp: Decimal,             // B - GWP
    hscd: Decimal             // C - tấn/kg (0.001)
  ): Decimal {
    // D = A * B * C
    const emission = new Decimal(rechargeAmount)
      .mul(gwp)
      .mul(hscd);

    return emission;
  }

  /**
   * ==========================================
   * DOMESTIC WASTEWATER CALCULATION (SCOPE 1)
   * ==========================================
   * Formula: 
   * C = 0.1 * A * B  (Nước thải m³)
   * D = C * 0.0004   (Phát thải tCO2e)
   * 
   * A = workingDays - Số ngày làm việc
   * B = employeeCount - Số lượng nhân viên
   * waterPerEmpDay = 0.1 m³/người/ngày
   * efCo2ePerM3 = 0.0004 tCO2e/m³
   */
  calculateWastewaterEmission(
    workingDays: number,       // A
    employeeCount: number,     // B
    waterPerEmpDay: Decimal,   // 0.1 (có thể thay đổi)
    efCo2ePerM3: Decimal       // 0.0004 (có thể thay đổi)
  ): { wastewaterVolume: Decimal; emissionCo2e: Decimal } {
    // C = waterPerEmpDay * A * B
    const wastewaterVolume = new Decimal(waterPerEmpDay)
      .mul(workingDays)
      .mul(employeeCount);

    // D = C * efCo2ePerM3
    const emissionCo2e = wastewaterVolume.mul(efCo2ePerM3);

    return {
      wastewaterVolume,
      emissionCo2e,
    };
  }
}
