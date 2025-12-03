// Infrastructure Item
export interface InfrastructureItem { 
  name: string; 
  area: string; 
}

// Machine/Equipment Item
export interface MachineItem { 
  name: string; 
  capacity: string; 
  brand: string; 
  fuelType: string; 
  quantity: string; 
}

// Combustion Item (Fixed or Mobile)
export interface CombustionItem { 
  fuelType: string; 
  unit: string; 
  activityData: string; 
  dataSource: string; 
  factor?: number; 
}

// Fugitive Emission Item
export interface FugitiveItem { 
  sourceName: string; 
  refrigerant: string; 
  topUpAmount: string; 
  quantity: string; 
  dataSource: string; 
  gwp?: number; 
}

// Monthly Data (for wastewater, electricity)
export interface MonthlyData { 
  month: number; 
  val1: string; 
  val2: string; 
  dataSource?: string; 
}

// Scope 3 Emission Item (user inputs emission value directly)
export interface Scope3EmissionItem {
  category: string; // 'CAT3_TRANSPORT', 'CAT4_EXTERNAL_USE', 'CAT5_ORG_PRODUCTS', 'CAT6_OTHER'
  itemName: string; // Mô tả ngắn: "Vận tải thuê ngoài", "Chôn lấp rác thuê ngoài"
  emissionValue: string; // Giá trị phát thải user tự nhập (tCO2e)
  unit: string; // Default 'tCO2e'
}

// Emission Source Identification (Phạm vi nhận diện nguồn phát thải)
export interface EmissionSourceItem {
  scope: 'scope1' | 'scope2';
  category: string; // Loại nguồn (Phát thải do nhiên liệu hóa thạch, Nguồn phát tán...)
  source: string; // Nguồn phát thải cụ thể
  activity: string; // Hoạt động/thiết bị (user nhập)
  ghg: string; // GHG phát sinh (auto)
}

// Main Facility Form Data
export interface FacilityFormData {
  // ========== NEW: Facility & Report Selection ==========
  selectedFacilityId?: string; // For selecting existing facility
  reportYear: number; // Year for GHG report (e.g., 2024, 2025)
  reportPeriodStart: string; // Date (YYYY-MM-DD)
  reportPeriodEnd: string; // Date (YYYY-MM-DD)
  reportControlMethod: 'control' | 'operation';
  reportDescription: string;

  // ========== FACILITY-LEVEL DATA (persists across years) ==========
  // 1. Thông tin chung
  facilityName: string; 
  capacity: string; 
  address: string; 
  businessLicense: string;
  
  // 2. Đại diện pháp luật
  repName: string; 
  repDob: string; 
  repNationality: string; 
  repTitle: string; 
  repContactAddress: string;

  // 3. Danh mục thiết bị
  machineList: MachineItem[];

  // 4. Quy trình sản xuất
  productionImage: File | null;
  productionImageUrl?: string; // For displaying existing images
  productionDescription: string;

  // 5. Xử lý nước thải
  hasWastewaterTreatment: boolean;
  wastewaterTreatmentImage: File | null;
  wastewaterTreatmentImageUrl?: string;
  wastewaterTreatmentDescription: string;
  
  // ========== REPORT-LEVEL DATA (reset each year) ==========
  // 6. Quy mô & Ranh giới
  landArea: string;
  boundaryMethod: 'OPERATIONAL_CONTROL' | 'FINANCIAL_CONTROL';
  projectLocation: string;
  reportBoundaryDescription: string;
  emissionSources: EmissionSourceItem[]; // Phạm vi nhận diện nguồn phát thải
  workerCount: string;
  designCapacity: string;
  initialCapital: string;

  // 7. Ranh giới địa lý
  boundaryEast: string; 
  boundaryWest: string; 
  boundarySouth: string; 
  boundaryNorth: string;
  
  // 8. Hạ tầng
  infrastructureList: InfrastructureItem[];

  // 9. Scope 1 Data
  fixedCombustion: CombustionItem[];
  mobileCombustion: CombustionItem[];
  fugitiveEmissions: FugitiveItem[];
  wastewater: MonthlyData[];

  // 10. Scope 2 Data
  electricity: MonthlyData[];

  // 11. Scope 3 Data
  scope3Emissions: Scope3EmissionItem[];
}

// Tab Navigation
export type TabType = 'general' | 'scope1' | 'scope2' | 'scope3' | 'overview' | 'output';

// Emission Results
export interface EmissionResults {
  fixed: number;
  mobile: number;
  fugitive: number;
  wastewater: number;
  scope1Total: number;
  scope2Total: number;
  scope3Total: number;
  total: number;
}
