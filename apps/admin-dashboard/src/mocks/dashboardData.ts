export interface EmissionGas {
  total: string;
  co2: string;
  ch4: string;
  n2o: string;
  hfcs: string;
  pfcs: string;
  sf6: string;
}

export const emissionsData: Record<string, EmissionGas> = {
  "Tổng CO₂e": {
    total: "1,250.75",
    co2: "1,100.50",
    ch4: "100.25",
    n2o: "50.00",
    hfcs: "0.00",
    pfcs: "0.00",
    sf6: "0.00",
  },
  "CO₂": {
    total: "1,100.50",
    co2: "1,100.50",
    ch4: "0.00",
    n2o: "0.00",
    hfcs: "0.00",
    pfcs: "0.00",
    sf6: "0.00",
  },
  "CH₄": {
    total: "100.25",
    co2: "0.00",
    ch4: "100.25",
    n2o: "0.00",
    hfcs: "0.00",
    pfcs: "0.00",
    sf6: "0.00",
  },
  "N₂O": {
    total: "50.00",
    co2: "0.00",
    ch4: "0.00",
    n2o: "50.00",
    hfcs: "0.00",
    pfcs: "0.00",
    sf6: "0.00",
  },
  HFCs: {
    total: "0.00",
    co2: "0.00",
    ch4: "0.00",
    n2o: "0.00",
    hfcs: "0.00",
    pfcs: "0.00",
    sf6: "0.00",
  },
  PFCs: {
    total: "0.00",
    co2: "0.00",
    ch4: "0.00",
    n2o: "0.00",
    hfcs: "0.00",
    pfcs: "0.00",
    sf6: "0.00",
  },
  "SF₆": {
    total: "0.00",
    co2: "0.00",
    ch4: "0.00",
    n2o: "0.00",
    hfcs: "0.00",
    pfcs: "0.00",
    sf6: "0.00",
  },
};

export const currentUser = {
  name: "Admin User",
  email: "admin@greentrack.com",
  phone: "0123-456-789",
};

export const scopeData = [
  {
    scope: "Phạm vi 1",
    description:
      "Phát thải trực tiếp từ các nguồn thuộc sở hữu hoặc kiểm soát của tổ chức.",
    total: 450.25,
    categories: [
      { name: "Đốt nhiên liệu tĩnh (Máy phát điện, Lò hơi)", value: 300.5 },
      { name: "Đốt nhiên liệu động (Xe cộ)", value: 149.75 },
      { name: "Rò rỉ khí làm lạnh", value: 0.0 },
    ],
  },
  {
    scope: "Phạm vi 2",
    description: "Phát thải gián tiếp từ việc tiêu thụ điện năng mua ngoài.",
    total: 600.5,
    categories: [
      { name: "Điện năng tiêu thụ (Lưới điện quốc gia)", value: 600.5 },
    ],
  },
  {
    scope: "Phạm vi 3",
    description: "Các phát thải gián tiếp khác trong chuỗi giá trị.",
    total: 200.0,
    categories: [
      { name: "Vận chuyển và phân phối (Upstream)", value: 80.0 },
      { name: "Đi lại của nhân viên", value: 50.0 },
      { name: "Xử lý rác thải", value: 70.0 },
    ],
  },
];
