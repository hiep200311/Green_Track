export interface StandardReportInput {
  thong_tin_chung: {
    ten_cong_ty: string;
    dia_chi: string;
    nguoi_dai_dien: string;
    ma_so_thue: string;
    nganh_nghe: string;
    nam_bao_cao: string;
    tong_nhan_su: number;
  };
  pham_vi_1: {
    dau_DO_lit: number;
    xang_lit: number;
    gas_LPG_kg: number;
    moi_chat_lanh_nap_bu_kg: number;
    binh_chua_chay_CO2_kg: number;
  };
  pham_vi_2: {
    dien_nang_tiep_thu_kWh: number;
  };
  nuoc_thai: {
    so_ngay_lam_viec_nam: number;
  };
}

export interface CalculatedEmissions {
  scope1: {
    stationary: {
      do: number; // tCO2e
      lpg: number; // tCO2e
      total: number;
    };
    mobile: {
      gasoline: number; // tCO2e
      do: number; // tCO2e
      total: number;
    };
    fugitive: {
      refrigerant: number; // tCO2e
      fireExtinguisher: number; // tCO2e
      wastewater: number; // tCO2e
      total: number;
    };
    total: number;
  };
  scope2: {
    electricity: number; // tCO2e
    total: number;
  };
  total: number;
}

// Emission Factors and Constants
const CONSTANTS = {
  ELECTRICITY_EF: 0.6592, // tCO2/MWh
  GASOLINE: {
    DENSITY: 0.75, // kg/L
    NCV: 44.3, // TJ/Gg
    EF: 69300, // kgCO2/TJ (IPCC Default)
  },
  DIESEL: {
    DENSITY: 0.84, // kg/L
    NCV: 43.0, // TJ/Gg
    EF: 74100, // kgCO2/TJ (IPCC Default)
  },
  LPG: {
    NCV: 47.3, // TJ/Gg
    EF: 63100, // kgCO2/TJ (IPCC Default)
  },
  REFRIGERANT: {
    R22_GWP: 1810,
    LEAKAGE_RATE: 0.2, // 20%
  },
  WASTEWATER: {
    FACTOR: 0.0004, // tCO2e/m3
    WATER_PER_PERSON: 0.1, // m3/day
  },
};

export const calculateEmissions = (
  input: StandardReportInput,
): CalculatedEmissions => {
  // 1. Scope 1 Calculation

  // Stationary Combustion (Assuming DO and LPG are stationary for this context, or split?
  // The prompt says "Đốt nhiên liệu cố định & di động: Dựa trên tổng lượng dầu DO... Xăng... Gas LPG..."
  // Usually Gasoline is Mobile. DO can be both. LPG is usually Stationary.
  // Let's assume:
  // - Gasoline -> Mobile
  // - LPG -> Stationary
  // - DO -> Split? The prompt lists them together. I will calculate them based on fuel type.

  // Calculate DO Emissions (tCO2e)
  // Mass (kg) = Liters * Density
  // Energy (TJ) = Mass (kg) * NCV (TJ/Gg) * 10^-6 (Gg/kg)
  // Emissions (kgCO2) = Energy (TJ) * EF (kgCO2/TJ)
  // Emissions (tCO2) = Emissions (kgCO2) / 1000

  const calcFuelEmission = (massKg: number, ncv: number, ef: number) => {
    const energyTJ = massKg * ncv * 1e-6;
    const emissionKg = energyTJ * ef;
    return emissionKg / 1000; // tCO2e
  };

  const doMass = input.pham_vi_1.dau_DO_lit * CONSTANTS.DIESEL.DENSITY;
  const doEmission = calcFuelEmission(
    doMass,
    CONSTANTS.DIESEL.NCV,
    CONSTANTS.DIESEL.EF,
  );

  const gasolineMass = input.pham_vi_1.xang_lit * CONSTANTS.GASOLINE.DENSITY;
  const gasolineEmission = calcFuelEmission(
    gasolineMass,
    CONSTANTS.GASOLINE.NCV,
    CONSTANTS.GASOLINE.EF,
  );

  const lpgEmission = calcFuelEmission(
    input.pham_vi_1.gas_LPG_kg,
    CONSTANTS.LPG.NCV,
    CONSTANTS.LPG.EF,
  );

  // Fugitive
  const refrigerantEmission =
    (input.pham_vi_1.moi_chat_lanh_nap_bu_kg *
      CONSTANTS.REFRIGERANT.R22_GWP *
      CONSTANTS.REFRIGERANT.LEAKAGE_RATE) /
    1000; // tCO2e (GWP is usually kgCO2e/kg, so result is kg, divide by 1000)

  const fireExtinguisherEmission = input.pham_vi_1.binh_chua_chay_CO2_kg / 1000; // tCO2e

  const wastewaterVolume =
    input.thong_tin_chung.tong_nhan_su *
    input.nuoc_thai.so_ngay_lam_viec_nam *
    CONSTANTS.WASTEWATER.WATER_PER_PERSON;
  const wastewaterEmission = wastewaterVolume * CONSTANTS.WASTEWATER.FACTOR;

  // Grouping
  // The prompt asks to list DO, Gasoline, LPG under "Đốt nhiên liệu cố định & di động".
  // I will group them but keep values separate for display.

  const scope1Total =
    doEmission +
    gasolineEmission +
    lpgEmission +
    refrigerantEmission +
    fireExtinguisherEmission +
    wastewaterEmission;

  // 2. Scope 2 Calculation
  // kWh * tCO2/MWh / 1000? No. tCO2/MWh = kgCO2/kWh.
  // So kWh * 0.6592 (tCO2/MWh) -> 1 MWh = 1000 kWh.
  // Emission (tCO2) = (kWh / 1000) * 0.6592.
  const electricityEmission =
    (input.pham_vi_2.dien_nang_tiep_thu_kWh / 1000) * CONSTANTS.ELECTRICITY_EF;

  return {
    scope1: {
      stationary: {
        do: doEmission, // Assuming all DO is stationary? Or mixed. I'll just store the value.
        lpg: lpgEmission,
        total: lpgEmission, // Just LPG for stationary? The prompt is vague on split. I'll just provide the raw calculated values in the component.
      },
      mobile: {
        gasoline: gasolineEmission,
        do: 0, // I'll put DO in a generic "fuel" bucket in the report component
        total: gasolineEmission,
      },
      fugitive: {
        refrigerant: refrigerantEmission,
        fireExtinguisher: fireExtinguisherEmission,
        wastewater: wastewaterEmission,
        total:
          refrigerantEmission + fireExtinguisherEmission + wastewaterEmission,
      },
      total: scope1Total,
    },
    scope2: {
      electricity: electricityEmission,
      total: electricityEmission,
    },
    total: scope1Total + electricityEmission,
  };
};

// Helper to create sample data
export const createSampleInput = (): StandardReportInput => ({
  thong_tin_chung: {
    ten_cong_ty: 'CÔNG TY CỔ PHẦN GREEN TRACK VIỆT NAM',
    dia_chi: 'Khu Công nghiệp Thăng Long, Hà Nội',
    nguoi_dai_dien: 'Nguyễn Văn A',
    ma_so_thue: '0101234567',
    nganh_nghe: 'Sản xuất linh kiện điện tử',
    nam_bao_cao: '2024',
    tong_nhan_su: 250,
  },
  pham_vi_1: {
    dau_DO_lit: 5000,
    xang_lit: 2000,
    gas_LPG_kg: 1500,
    moi_chat_lanh_nap_bu_kg: 10,
    binh_chua_chay_CO2_kg: 5,
  },
  pham_vi_2: {
    dien_nang_tiep_thu_kWh: 1500000,
  },
  nuoc_thai: {
    so_ngay_lam_viec_nam: 300,
  },
});
