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
  
  // 3. Quy mô & Ranh giới
  landArea: string;
  boundaryMethod: 'control' | 'financial';
  projectLocation: string;
  reportBoundaryDescription: string;
  emissionSources: EmissionSourceItem[]; // Phạm vi nhận diện nguồn phát thải
  workerCount: string;
  designCapacity: string;
  initialCapital: string;

  // 4. Ranh giới địa lý
  boundaryEast: string; 
  boundaryWest: string; 
  boundarySouth: string; 
  boundaryNorth: string;
  
  // 5. Hạ tầng
  infrastructureList: InfrastructureItem[];
  
  // 6. Danh mục thiết bị
  machineList: MachineItem[];
  productionImage: File | null;
  productionDescription: string;

  // 7. Scope 1 Data
  fixedCombustion: CombustionItem[];
  mobileCombustion: CombustionItem[];
  fugitiveEmissions: FugitiveItem[];
  wastewater: MonthlyData[];

  // 8. Scope 2 Data
  electricity: MonthlyData[];
}

// Tab Navigation
export type TabType = 'general' | 'scope1' | 'scope2' | 'output';

// Emission Results
export interface EmissionResults {
  fixed: number;
  mobile: number;
  fugitive: number;
  wastewater: number;
  scope1Total: number;
  scope2Total: number;
  total: number;
}
