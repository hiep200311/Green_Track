import { Injectable } from '@nestjs/common';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class EmissionCalculationService {
  /**
   * ==========================================
   * REFRIGERANT LEAKAGE CALCULATION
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
   * DOMESTIC WASTEWATER CALCULATION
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

  /**
   * ==========================================
   * ELECTRICITY EMISSION CALCULATION (SCOPE 2)
   * ==========================================
   * Formula: C = (A * 1/1000) * B
   * 
   * A = electricityAmount (kWh)
   * B = efCo2PerKwh (hệ số phát thải: tCO2/MWh hoặc kgCO2/kWh)
   * C = emissionCo2e (tCO2e)
   * 
   * Note: Nếu B là kgCO2/kWh thì chia 1000, nếu B là tCO2/MWh thì nhân A/1000
   */
  calculateElectricityEmission(
    electricityAmount: Decimal,  // A - kWh
    efCo2PerKwh: Decimal,        // B - tCO2/MWh hoặc kgCO2/kWh
    unitType: string = 'kgCO2/kWh'
  ): Decimal {
    let emission: Decimal;

    if (unitType === 'kgCO2/kWh') {
      // C = (A * B) / 1000  (chuyển kg → tấn)
      emission = new Decimal(electricityAmount)
        .mul(efCo2PerKwh)
        .div(1000);
    } else {
      // unitType === 'tCO2/MWh'
      // C = (A / 1000) * B  (chuyển kWh → MWh)
      emission = new Decimal(electricityAmount)
        .div(1000)
        .mul(efCo2PerKwh);
    }

    return emission;
  }
}
