// Fuel Types for Fixed Combustion
export const FIXED_FUELS = [
  { name: "Dầu DO (Diesel)", unit: "Lít", factor: 2.68 }, 
  { name: "Dầu FO (Mazut)", unit: "Lít", factor: 3.1 },
  { name: "Dầu thô", unit: "Lít", factor: 3.0 },
  { name: "Xăng (Gasoline)", unit: "Lít", factor: 2.3 },
  { name: "Khí hóa lỏng (LPG)", unit: "Kg", factor: 2.9 },
  { name: "Khí tự nhiên (NG)", unit: "m3", factor: 1.9 },
  { name: "Than đá (Antraxit)", unit: "Kg", factor: 2.4 },
  { name: "Than sub-bitum", unit: "Kg", factor: 2.2 },
  { name: "Sinh khối (Biomass)", unit: "Kg", factor: 0.1 }, 
  { name: "Than củi (Charcoal)", unit: "Kg", factor: 0.5 },
];

// Fuel Types for Mobile Combustion
export const MOBILE_FUELS = [
  { name: "Xăng (Gasoline)", unit: "Lít", factor: 2.3 },
  { name: "Dầu DO (Diesel)", unit: "Lít", factor: 2.68 },
  { name: "Khí hóa lỏng (LPG)", unit: "Kg", factor: 2.9 },
  { name: "Khí tự nhiên (CNG)", unit: "Kg", factor: 2.7 },
];

// Refrigerants with GWP values
export const REFRIGERANTS = [
  { name: "R23", gwp: 14600 },
  { name: "R32", gwp: 771 },
  { name: "R(134a)", gwp: 1530 },
  { name: "R22", gwp: 1810 },
  { name: "R123", gwp: 77 },
  { name: "R410A", gwp: 2256 },
  { name: "R404A", gwp: 4728 },
  { name: "R407C", gwp: 1908 },
  { name: "CO2", gwp: 1 },
  { name: "R125", gwp: 3740 },
  { name: "R(143a)", gwp: 4810 },
  { name: "R41", gwp: 135 },
  { name: "R152A", gwp: 164 },   
];

// Data Sources - phù hợp với UncertaintyMMethod codes
export const DATA_SOURCES = [
  { code: "continuous_meter", label: "Đo liên tục thông qua các thiết bị đo lường phù hợp" },
  { code: "meter_reading", label: "Đo thông qua các bộ đếm, giá trị mang tính thời điểm" },
  { code: "billing", label: "Từ thống kê (qua hóa đơn, ghi chép)" },
  { code: "estimate", label: "Ước lượng" },
];

// Electricity Grid Emission Factor (tCO2e/MWh)
export const ELECTRICITY_EF = 0.7221;

// Wastewater Emission Factor (example)
export const WASTEWATER_EF = 0.05;
