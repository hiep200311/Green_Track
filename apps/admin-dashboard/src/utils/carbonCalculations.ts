/**
 * Carbon Calculation Logic
 * 
 * PHẦN 1: CÔNG CỤ TÍNH RỪNG (FORESTRY CALCULATOR)
 * Dựa trên mô hình tăng trưởng và IPCC
 */

interface ForestCarbonResult {
    total_stock: number; // Tấn CO2
    annual_credits: number; // Tấn CO2/năm
}

export const calculateForestCarbon = (age: number, density: number, area: number, type: string = 'pine'): ForestCarbonResult => {
    // Validate inputs
    const t = Math.max(0, age);
    const d = Math.max(0, density);
    const a = Math.max(0, area);

    // 1. Constants by Species
    // References: IPCC 2006, Vietnamese Forestry Data (Approximate)
    const SPECIES_CONSTANTS: Record<string, { RHO: number, F: number, GROWTH_RATE: number }> = {
        'pine': { RHO: 0.45, F: 0.5, GROWTH_RATE: 1.0 },       // Thông: 0.45 tấn/m3
        'acacia': { RHO: 0.55, F: 0.48, GROWTH_RATE: 1.2 },    // Keo: 0.55 tấn/m3, lớn nhanh hơn
        'eucalyptus': { RHO: 0.60, F: 0.5, GROWTH_RATE: 1.15 },// Bạch đàn: 0.60 tấn/m3
        'mixed': { RHO: 0.50, F: 0.5, GROWTH_RATE: 0.9 }       // Hỗn giao: Trung bình, lớn chậm hơn
    };

    const config = SPECIES_CONSTANTS[type] || SPECIES_CONSTANTS['pine'];

    const RHO = config.RHO; // Mật độ gỗ (tấn/m³)
    const R = 0.46;   // Tỷ lệ rễ (Simplified constant for now)
    const CF = 0.5;   // Carbon Fraction
    const CO2_FACTOR = 3.67; // Hệ số chuyển đổi C -> CO2
    const F = config.F;    // Hệ số hình dạng

    // Helper to calculate stock at a specific age
    // We adjust the standard growth curve by the species GROWTH_RATE
    const getStockAtAge = (years: number): number => {
        if (years <= 0) return 0;

        // (a) Tính DBH (cm) và H (m) từ Tuổi
        // Base Model: Pinus spp. in Vietnam context
        // Adjusted by GROWTH_RATE for other species to simulate faster/slower biomass accumulation
        const rate = config.GROWTH_RATE;
        
        // DBH_t = 40 * (1 - e^(-0.08 * t * rate))
        const dbh = 40 * (1 - Math.exp(-0.08 * years * rate));
        
        // H_t = 30 * (1 - e^(-0.06 * t * rate))
        const h = 30 * (1 - Math.exp(-0.06 * years * rate));

        // (b) Tính Thể tích thân cây (m³) = π * (DBH/200)^2 * H * f
        // Lưu ý: DBH là cm, bán kính = DBH/2 (cm) = DBH/200 (m)
        const volume = Math.PI * Math.pow(dbh / 200, 2) * h * F;

        // (c) Tính Tổng sinh khối (tấn) = Thể tích * ρ * (1 + R)
        const biomass = volume * RHO * (1 + R);

        // (d) Tính Tổng Stock CO2 (tấn) = Tổng sinh khối * CF * 3.67 * Mật độ * Diện tích
        const stock = biomass * CF * CO2_FACTOR * d * a;
        
        return stock;
    };

    const currentStock = getStockAtAge(t);
    const previousStock = getStockAtAge(t - 1);

    // (e) Tính Lượng hấp thụ năm nay (Credits) = Stock(t) - Stock(t-1)
    const annualCredits = currentStock - previousStock;

    return {
        total_stock: currentStock,
        annual_credits: annualCredits
    };
};

/**
 * PHẦN 2: CÔNG CỤ DOANH NGHIỆP (ENTERPRISE CALCULATOR)
 * Dựa trên GHG Protocol (Scope 1 & 2)
 */

interface EnterpriseInputs {
    electricity_kwh: number; // kWh
    gasoline_liters: number; // lit
    diesel_liters: number;   // lit
    coal_tons: number;       // tan
}

export const calculateEnterpriseFootprint = (inputs: EnterpriseInputs): number => {
    // 1. Emission Factors (Vietnam Context 2025)
    // Unit: kgCO2 per unit
    const EF_ELEC = 0.6766; // kgCO2/kWh
    const EF_GAS = 2.3;     // kgCO2/liter
    const EF_DIESEL = 2.68; // kgCO2/liter
    const EF_COAL = 2490;   // kgCO2/ton

    // Validate inputs
    const elec = Math.max(0, inputs.electricity_kwh);
    const gas = Math.max(0, inputs.gasoline_liters);
    const diesel = Math.max(0, inputs.diesel_liters);
    const coal = Math.max(0, inputs.coal_tons);

    // Logic: Sum of (Input * Factor)
    const totalKgCO2 = 
        (elec * EF_ELEC) +
        (gas * EF_GAS) +
        (diesel * EF_DIESEL) +
        (coal * EF_COAL);

    // Output: Trả về Tổng tấn CO2e (tCO2e)
    return totalKgCO2 / 1000;
};

/**
 * PHẦN 3: CÔNG CỤ CÁ NHÂN (INDIVIDUAL CALCULATOR)
 * Dựa trên thói quen sinh hoạt (Lifestyle)
 */

interface IndividualInputs {
    electricity_kwh: number;   // kWh/tháng
    flight_hours: number;      // giờ/năm
    car_km: number;            // km/tuần
    diet_type: string;         // 'high_meat' | 'medium' | 'low_meat' | 'vegetarian' | 'vegan'
}

export const calculateIndividualFootprint = (inputs: IndividualInputs): number => {
    // 1. Emission Factors
    const EF_ELEC = 0.6766;   // kgCO2/kWh
    const EF_GAS = 2.3;       // kgCO2/liter
    const EF_FLIGHT = 200;    // kgCO2/hour (Average short/medium haul)
    
    // Diet Factors (Annual kgCO2e)
    const DIET_FACTORS: Record<string, number> = {
        'high_meat': 3300,
        'medium': 2500,     // Ăn tạp
        'low_meat': 1900,
        'vegetarian': 1700,
        'vegan': 1500
    };

    // Validate inputs
    const kwhMonth = Math.max(0, inputs.electricity_kwh);
    const flights = Math.max(0, inputs.flight_hours);
    const carKm = Math.max(0, inputs.car_km);
    const usageDiet = DIET_FACTORS[inputs.diet_type] || DIET_FACTORS['medium'];

    // Logic
    // + CO2_Dien = (kWh_thang * 12) * EF_ELEC
    const co2Elec = (kwhMonth * 12) * EF_ELEC;

    // + CO2_Bay = Gio_Bay * EF_FLIGHT
    const co2Flight = flights * EF_FLIGHT;

    // + CO2_Oto = (Km_Tuan * 52 / 100 * 8.0 lit/100km) * EF_Xang
    // Assuming 8L/100km avg fuel consumption
    const carLitersYear = (carKm * 52 / 100) * 8.0;
    const co2Car = carLitersYear * EF_GAS;

    // + CO2_AnUong = Constant based on type
    const co2Diet = usageDiet;

    // Output: Trả về Tổng kgCO2e/năm
    return co2Elec + co2Flight + co2Car + co2Diet;
};

// Example Usage / Test
export const runTest = () => {
    console.log("--- TEST CARBON CALCULATOR ---");
    
    // Test Forest
    const forest = calculateForestCarbon(5, 1000, 10);
    console.log("Forest (Age 5, 1000 trees/ha, 10ha):", forest);

    // Test Enterprise
    const enterprise = calculateEnterpriseFootprint({
        electricity_kwh: 5000,
        gasoline_liters: 100,
        diesel_liters: 200,
        coal_tons: 1
    });
    console.log("Enterprise (5000kWh, 100L Gas, 200L Diesel, 1T Coal):", enterprise, "tCO2e");

    // Test Individual
    const individual = calculateIndividualFootprint({
        electricity_kwh: 200, // 200 kWh
        flight_hours: 10,     // 10 hours
        car_km: 100,          // 100 km
        diet_type: 'medium'   // Medium meat diet
    });
    console.log("Individual (200kWh, 10h Flight, 100km Car, Medium Diet):", individual, "kgCO2e");
};
