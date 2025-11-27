import { Injectable } from '@nestjs/common';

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
export class EmissionCalculationService {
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
      emissionCo2 +
      emissionCh4 * emissionFactor.gwpCh4 +
      emissionN2o * emissionFactor.gwpN2o;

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
}
