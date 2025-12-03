export interface Scope3Data {
  id: number;
  category:
    | 'cat3_transport'
    | 'cat4_external_use'
    | 'cat5_org_products'
    | 'cat6_other';
  item_name: string;
  emission_value: number;
  unit: string;
  facility?: string;
}

export const scope3Data: Scope3Data[] = [
  {
    id: 1,
    category: 'cat3_transport',
    item_name: 'Vận tải thuê ngoài - Xe tải 5 tấn',
    emission_value: 15.5,
    unit: 'tCO2e',
    facility: 'Nhà máy 1',
  },
  {
    id: 2,
    category: 'cat3_transport',
    item_name: 'Vận chuyển hàng không',
    emission_value: 45.2,
    unit: 'tCO2e',
    facility: 'Văn phòng Chính HCM',
  },
  {
    id: 3,
    category: 'cat4_external_use',
    item_name: 'Dịch vụ lưu trữ đám mây',
    emission_value: 5.8,
    unit: 'tCO2e',
    facility: 'Văn phòng Chính HCM',
  },
  {
    id: 4,
    category: 'cat4_external_use',
    item_name: 'Xử lý rác thải thuê ngoài',
    emission_value: 12.3,
    unit: 'tCO2e',
    facility: 'Nhà máy 2',
  },
  {
    id: 5,
    category: 'cat5_org_products',
    item_name: 'Sử dụng bao bì giấy',
    emission_value: 8.4,
    unit: 'tCO2e',
    facility: 'Nhà máy 1',
  },
  {
    id: 6,
    category: 'cat6_other',
    item_name: 'Công tác phí',
    emission_value: 3.2,
    unit: 'tCO2e',
    facility: 'Văn phòng Chính HCM',
  },
];
