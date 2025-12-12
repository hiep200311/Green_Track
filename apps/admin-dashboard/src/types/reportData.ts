import { FacilityFormData } from '../pages/Dashboard/Facilities/AddFacility/types';

// Mock Facility Data matching the FacilityFormData interface
export const mockFacilityData: FacilityFormData = {
  // New Report Fields
  reportYear: 2025,
  reportPeriodStart: '2025-01-01',
  reportPeriodEnd: '2025-12-31',
  reportControlMethod: 'control',
  reportDescription: 'Báo cáo kiểm kê khí nhà kính năm 2025',

  // 1. Thông tin chung
  facilityName: 'Nhà máy Sản xuất Green Track Hà Nội',
  capacity: '5.000.000 sản phẩm/năm',
  address: 'Khu Công nghiệp Thăng Long, Huyện Đông Anh, Thành phố Hà Nội',
  businessLicense: '0101234567',

  // 2. Đại diện pháp luật
  repName: 'Nguyễn Văn A',
  repDob: '01/01/1980',
  repNationality: 'Việt Nam',
  repTitle: 'Giám đốc Nhà máy',
  repContactAddress: 'Số 1, Đường Hùng Vương, Ba Đình, Hà Nội',

  // 3. Quy mô & Ranh giới
  landArea: '10.000 m2',
  boundaryMethod: 'OPERATIONAL_CONTROL',
  projectLocation: 'Lô B2, KCN Thăng Long',
  reportBoundaryDescription:
    'Báo cáo bao gồm toàn bộ các hoạt động sản xuất, kinh doanh tại trụ sở chính và các chi nhánh nhà máy trực thuộc Công ty Cổ phần Green Track Việt Nam. Các nguồn phát thải được xác định trong phạm vi kiểm soát hoạt động và tài chính của công ty.',
  emissionSources: [
    {
      scope: 'scope1',
      category: 'Phát thải do đốt nhiên liệu',
      source: 'Máy phát điện dự phòng',
      activity: 'Chạy thử định kỳ & mất điện',
      ghg: 'CO₂, CH₄, N₂O',
    },
    {
      scope: 'scope1',
      category: 'Phát thải do đốt nhiên liệu',
      source: 'Xe nâng hàng',
      activity: 'Vận chuyển nội bộ',
      ghg: 'CO₂, CH₄, N₂O',
    },
    {
      scope: 'scope1',
      category: 'Phát thải do đốt nhiên liệu',
      source: 'Xe tải giao hàng',
      activity: 'Vận chuyển hàng hóa',
      ghg: 'CO₂, CH₄, N₂O',
    },
    {
      scope: 'scope1',
      category: 'Phát thải rò rỉ',
      source: 'Hệ thống điều hòa trung tâm',
      activity: 'Làm mát nhà xưởng',
      ghg: 'HFCs',
    },
    {
      scope: 'scope1',
      category: 'Phát thải khác',
      source: 'Hệ thống xử lý nước thải',
      activity: 'Xử lý nước thải sinh hoạt & sản xuất',
      ghg: 'CH₄, N₂O',
    },
    {
      scope: 'scope2',
      category: 'Điện năng tiêu thụ',
      source: 'Lưới điện quốc gia',
      activity: 'Sản xuất & Chiếu sáng',
      ghg: 'CO₂',
    },
  ],
  workerCount: '250',
  designCapacity: '100%',
  initialCapital: '50.000.000.000 VNĐ',

  // Additional required fields
  workHoursPerShift: '8',
  shiftsPerDay: '2',
  workingDaysPerMonth: '26',
  orgChartImage: null,

  // Product Outputs
  productOutputs: [
    {
      sortOrder: 1,
      productName: 'Sản phẩm A',
      unit: 'tấn/năm',
      outputAmount: '1000',
    },
    {
      sortOrder: 2,
      productName: 'Sản phẩm B',
      unit: 'tấn/năm',
      outputAmount: '500',
    },
  ],

  // Carbon Sinks
  carbonSinks: [
    {
      areaHa: '2.5',
      absorptionFactor: 2.0,
      isDisplayed: true,
    },
  ],

  // 4. Ranh giới địa lý
  boundaryEast: 'Giáp đường nội bộ KCN',
  boundaryWest: 'Giáp Công ty TNHH ABC',
  boundarySouth: 'Giáp Công ty CP XYZ',
  boundaryNorth: 'Giáp đường gom Đại lộ Thăng Long',

  // 5. Hạ tầng
  infrastructureList: [
    { name: 'Văn phòng điều hành trung tâm (Hà Nội)', area: '500 m2' },
    { name: 'Nhà máy sản xuất A (KCN Thăng Long)', area: '5000 m2' },
    { name: 'Nhà máy sản xuất B (Bình Dương)', area: '3000 m2' },
  ],

  // 6. Danh mục thiết bị
  machineList: [
    {
      name: 'Máy phát điện Cummins',
      capacity: '500 kVA',
      brand: 'Cummins',
      fuelType: 'Dầu DO',
      quantity: '1',
    },
    {
      name: 'Xe nâng Toyota',
      capacity: '2.5 tấn',
      brand: 'Toyota',
      fuelType: 'Dầu DO',
      quantity: '3',
    },
    {
      name: 'Xe tải Isuzu',
      capacity: '5 tấn',
      brand: 'Isuzu',
      fuelType: 'Dầu DO',
      quantity: '2',
    },
    {
      name: 'Lò hơi công nghiệp',
      capacity: '1 tấn hơi/h',
      brand: 'Việt Nam',
      fuelType: 'LPG',
      quantity: '1',
    },
  ],

  // Production Processes replacement for productionDescription
  productionProcesses: [
    {
      description:
        'Quy trình sản xuất bao gồm: Nhập nguyên liệu -> Sơ chế -> Gia công -> Lắp ráp -> Kiểm tra -> Đóng gói -> Xuất kho.',
      image: null,
    },
  ],

  // Wastewater Processes (Required)
  wastewaterProcesses: [],

  // 7. Scope 1 Data
  fixedCombustion: [
    {
      fuelType: 'Dầu DO',
      unit: 'Lít',
      activityData: '5000',
      dataSource: 'Hóa đơn mua hàng',
      factor: 2.68,
    },
    {
      fuelType: 'LPG',
      unit: 'kg',
      activityData: '2000',
      dataSource: 'Hóa đơn mua hàng',
      factor: 2.9,
    },
  ],
  mobileCombustion: [
    {
      fuelType: 'Xăng',
      unit: 'Lít',
      activityData: '12000',
      dataSource: 'Nhật ký hành trình',
      factor: 2.3,
    },
    {
      fuelType: 'Dầu DO',
      unit: 'Lít',
      activityData: '8000',
      dataSource: 'Hóa đơn nhiên liệu',
      factor: 2.68,
    },
  ],
  fugitiveEmissions: [
    {
      sourceName: 'Điều hòa trung tâm VRV',
      refrigerant: 'R410A',
      topUpAmount: '0',
      quantity: '1',
      dataSource: 'Biên bản bảo dưỡng',
      gwp: 2088,
    },
  ],
  wastewater: [
    { month: 1, val1: '500', val2: '0.5', dataSource: 'Đồng hồ nước' },
    { month: 2, val1: '480', val2: '0.5', dataSource: 'Đồng hồ nước' },
    { month: 3, val1: '520', val2: '0.5', dataSource: 'Đồng hồ nước' },
    { month: 4, val1: '510', val2: '0.5', dataSource: 'Đồng hồ nước' },
    { month: 5, val1: '530', val2: '0.5', dataSource: 'Đồng hồ nước' },
    { month: 6, val1: '550', val2: '0.5', dataSource: 'Đồng hồ nước' },
    { month: 7, val1: '540', val2: '0.5', dataSource: 'Đồng hồ nước' },
    { month: 8, val1: '560', val2: '0.5', dataSource: 'Đồng hồ nước' },
    { month: 9, val1: '550', val2: '0.5', dataSource: 'Đồng hồ nước' },
    { month: 10, val1: '570', val2: '0.5', dataSource: 'Đồng hồ nước' },
    { month: 11, val1: '580', val2: '0.5', dataSource: 'Đồng hồ nước' },
    { month: 12, val1: '590', val2: '0.5', dataSource: 'Đồng hồ nước' },
  ],

  // 8. Scope 2 Data
  electricity: [
    { month: 1, val1: '150000', val2: '0', dataSource: 'Hóa đơn điện lực' },
    { month: 2, val1: '145000', val2: '0', dataSource: 'Hóa đơn điện lực' },
    { month: 3, val1: '160000', val2: '0', dataSource: 'Hóa đơn điện lực' },
    { month: 4, val1: '155000', val2: '0', dataSource: 'Hóa đơn điện lực' },
    { month: 5, val1: '170000', val2: '0', dataSource: 'Hóa đơn điện lực' },
    { month: 6, val1: '180000', val2: '0', dataSource: 'Hóa đơn điện lực' },
    { month: 7, val1: '185000', val2: '0', dataSource: 'Hóa đơn điện lực' },
    { month: 8, val1: '190000', val2: '0', dataSource: 'Hóa đơn điện lực' },
    { month: 9, val1: '175000', val2: '0', dataSource: 'Hóa đơn điện lực' },
    { month: 10, val1: '165000', val2: '0', dataSource: 'Hóa đơn điện lực' },
    { month: 11, val1: '160000', val2: '0', dataSource: 'Hóa đơn điện lực' },
    { month: 12, val1: '155000', val2: '0', dataSource: 'Hóa đơn điện lực' },
  ],

  // 9. Scope 3 Data
  scope3Emissions: [],
};

// Report Data Interface
export interface ReportData {
  facilityInfo: {
    name: string;
    address: string;
    taxCode: string;
    field: string;
    representative: string;
    contact: string;
  };
  operationalBoundaries: {
    description: string;
    scopes: string[];
  };
  infrastructure: {
    buildings: { name: string; area: string }[];
    technologies: string[];
  };
  emissionSources: {
    scope1: string[];
    scope2: string[];
    scope3: string[];
  };
  inventoryResults: {
    stationary: {
      fuel: string;
      amount: number;
      unit: string;
      emission: number;
    }[];
    mobile: {
      fuel: string;
      amount: number;
      unit: string;
      emission: number;
    }[];
    electricity: { month: number; amount: number; emission: number }[];
    wastewater: { month: number; volume: number; emission: number }[];
  };
}

// Helper to transform Facility Data to Report Data Structure
export const transformFacilityToReport = (
  facility: FacilityFormData,
): ReportData => {
  // Calculate emissions
  const stationaryEmissions = facility.fixedCombustion.map((item) => ({
    fuel: item.fuelType,
    amount: parseFloat(item.activityData) || 0,
    unit: item.unit,
    emission:
      ((parseFloat(item.activityData) || 0) * (item.factor || 0)) / 1000,
  }));

  const mobileEmissions = facility.mobileCombustion.map((item) => ({
    fuel: item.fuelType,
    amount: parseFloat(item.activityData) || 0,
    unit: item.unit,
    emission:
      ((parseFloat(item.activityData) || 0) * (item.factor || 0)) / 1000,
  }));

  const electricityEmissions = facility.electricity.map((item) => ({
    month: item.month,
    amount: parseFloat(item.val1) || 0,
    emission: ((parseFloat(item.val1) || 0) * 0.7221) / 1000, // Using 0.7221 as default grid factor
  }));

  const wastewaterEmissions = facility.wastewater.map((item) => ({
    month: item.month,
    volume: parseFloat(item.val1) || 0,
    emission:
      (parseFloat(item.val1) || 0) * (parseFloat(item.val2) || 0) * 0.001, // Simplified calculation
  }));

  return {
    facilityInfo: {
      name: facility.facilityName,
      address: facility.address,
      taxCode: facility.businessLicense,
      field: 'Sản xuất công nghiệp', // This field is not in FacilityFormData, using default
      representative: `${facility.repName} - ${facility.repTitle}`,
      contact: facility.repContactAddress,
    },
    operationalBoundaries: {
      description: facility.reportBoundaryDescription,
      scopes: ['Phạm vi 1', 'Phạm vi 2'], // Simplified
    },
    infrastructure: {
      buildings: facility.infrastructureList,
      technologies: facility.machineList.map(
        (m) => `${m.name} (${m.capacity})`,
      ),
    },
    emissionSources: {
      scope1: facility.emissionSources
        .filter((s) => s.scope === 'scope1')
        .map((s) => `${s.source} - ${s.activity}`),
      scope2: facility.emissionSources
        .filter((s) => s.scope === 'scope2')
        .map((s) => `${s.source} - ${s.activity}`),
      scope3: ['Vận chuyển nguyên vật liệu (chưa tính toán chi tiết)'],
    },
    inventoryResults: {
      stationary: stationaryEmissions,
      mobile: mobileEmissions,
      electricity: electricityEmissions,
      wastewater: wastewaterEmissions,
    },
  };
};

export const mockReportData = transformFacilityToReport(mockFacilityData);
