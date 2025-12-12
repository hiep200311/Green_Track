import { Injectable } from '@nestjs/common';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class Scope2EmissionCalculationService {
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
      // If unit is kgCO2/kWh, convert to tCO2 by dividing by 1000
      // Formula: (A * B) / 1000
      emission = new Decimal(electricityAmount)
        .mul(efCo2PerKwh)
        .div(1000);
    } else {
      // If unit is tCO2/MWh, convert kWh to MWh by dividing by 1000
      // Formula: (A / 1000) * B
      emission = new Decimal(electricityAmount)
        .div(1000)
        .mul(efCo2PerKwh);
    }

    return emission;
  }
}
