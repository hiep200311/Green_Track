export interface Facility {
  id: string;
  name: string;
  type: string;
  location: string;
  manager: string;
  emissions: number;
  emissionTrend: string;
  status: string;
  utilization: number;
}

export const facilitiesData: Facility[] = [
  {
    id: 'FAC-001',
    name: 'Nhà máy Sản xuất A',
    type: 'Factory',
    location: 'KCN VSIP 1, Bình Dương',
    manager: 'Nguyễn Văn Hùng',
    emissions: 450.5, // tCO2e
    emissionTrend: '+2.4%',
    status: 'Active',
    utilization: 85,
  },
  {
    id: 'FAC-002',
    name: 'Văn phòng Chính HCM',
    type: 'Office',
    location: 'Quận 1, TP. Hồ Chí Minh',
    manager: 'Trần Thị Mai',
    emissions: 45.2,
    emissionTrend: '-1.2%',
    status: 'Active',
    utilization: 92,
  },
  {
    id: 'FAC-003',
    name: 'Kho vận Logistics B',
    type: 'Warehouse',
    location: 'Biên Hòa, Đồng Nai',
    manager: 'Lê Quốc Bảo',
    emissions: 120.8,
    emissionTrend: '+0.5%',
    status: 'Maintenance',
    utilization: 40,
  },
  {
    id: 'FAC-004',
    name: 'Nhà máy Chế biến C',
    type: 'Factory',
    location: 'KCN Long Hậu, Long An',
    manager: 'Phạm Minh Tuấn',
    emissions: 380.1,
    emissionTrend: '-5.0%',
    status: 'Active',
    utilization: 78,
  },
  {
    id: 'FAC-005',
    name: 'Chi nhánh Hà Nội',
    type: 'Office',
    location: 'Cầu Giấy, Hà Nội',
    manager: 'Hoàng Thùy Linh',
    emissions: 32.4,
    emissionTrend: '+1.1%',
    status: 'Active',
    utilization: 65,
  },
];
