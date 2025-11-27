export class CombustionResponseDto {
  id: number;
  ghgReportId: number;
  fuelEmissionFactorId: number;

  // User input
  amount: number;
  unit: string;
  dataSource?: string;

  // Hệ số phát thải snapshot
  density: number;
  nvc: number;
  efCo2: number;
  efCh4: number;
  efN2o: number;
  gwpCh4: number;
  gwpN2o: number;

  // Kết quả tính toán
  mass: number;
  energyConsumed: number;
  emissionCo2: number;
  emissionCh4: number;
  emissionN2o: number;
  emissionCo2e: number;

  // Metadata
  fuelType?: string;  // From related FuelEmissionFactor
  combustionType?: string;  // From related FuelEmissionFactor

  createdAt: Date;
  updatedAt: Date;
}
