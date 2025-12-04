// Emission Source Categories và mapping GHG
export const EMISSION_SOURCE_CONFIG = {
  scope1: {
    label: 'Phạm vi 1 (Phát thải trực tiếp)',
    categories: {
      'stationary-combustion': {
        label: 'Đốt cháy cố định',
        hasSourceName: true,
        sources: [
          { value: 'gasoline', label: 'Xăng', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'diesel', label: 'Dầu DO', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'fuel-oil', label: 'Dầu FO', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'anthracite', label: 'Antraxit', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'lpg', label: 'Khí hóa lỏng', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'natural-gas', label: 'Khí tự nhiên', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'sub-bituminous-coal', label: 'Than sub-bitum', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'crude-oil', label: 'Dầu thô', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'biomass', label: 'Sinh Khối', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'firewood', label: 'Than củi', ghg: 'CO₂, CH₄, N₂O' },
        ]
      },
      'mobile-combustion': {
        label: 'Đốt cháy trực tiếp',
        hasSourceName: true,
        sources: [
          { value: 'gasoline', label: 'Xăng', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'diesel', label: 'Dầu DO', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'natural-gas', label: 'Khí tự nhiên', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'lpg', label: 'Khí hóa lỏng', ghg: 'CO₂, CH₄, N₂O' },
        ]
      },
      'wastewater': {
        label: 'Nước thải',
        hasSourceName: false,
        sources: [
          { value: 'domestic-wastewater', label: 'Nước thải sinh hoạt', ghg: 'CH₄, N₂O' },
        ]
      },
      'fugitive': {
        label: 'Rò rỉ phân tán',
        hasSourceName: true,
        sources: [
          { value: 'r23', label: 'R23', ghg: 'HFCs' },
          { value: 'r32', label: 'R32', ghg: 'HFCs' },
          { value: 'r134a', label: 'R(134a)', ghg: 'HFCs' },
          { value: 'r22', label: 'R22', ghg: 'HFCs' },
          { value: 'r123', label: 'R123', ghg: 'HFCs' },
          { value: 'r410a', label: 'R410A', ghg: 'HFCs' },
          { value: 'r404a', label: 'R404A', ghg: 'HFCs' },
          { value: 'r407c', label: 'R407C', ghg: 'HFCs' },
          { value: 'co2-ref', label: 'CO2', ghg: 'HFCs' },
          { value: 'r125', label: 'R125', ghg: 'HFCs' },
          { value: 'r143a', label: 'R(143a)', ghg: 'HFCs' },
          { value: 'r41', label: 'R41', ghg: 'HFCs' },
          { value: 'r152a', label: 'R152A', ghg: 'HFCs' },
        ]
      }
    }
  },
  scope2: {
    label: 'Phạm vi 2 (Phát thải từ năng lượng gián tiếp)',
    categories: {
      'electricity': {
        label: 'Điện mua',
        hasSourceName: false,
        sources: [
          { value: 'grid-electricity', label: 'Điện', ghg: 'CO₂' },
        ]
      }
    }
  },
  scope3: {
    label: 'Phạm vi 3 (Phát thải gián tiếp khác)',
    categories: {
      'transportation-services': {
        label: 'Dịch vụ vận tải',
        hasSourceName: false,
        sources: [
          { value: 'co2', label: 'CO₂', ghg: 'CO₂' },
          { value: 'ch4', label: 'CH₄', ghg: 'CH₄' },
          { value: 'n2o', label: 'N₂O', ghg: 'N₂O' },
          { value: 'co2-ch4-n2o', label: 'CO₂, CH₄, N₂O', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'hfc', label: 'HFC', ghg: 'HFC' },
          { value: 'ch4-n2o', label: 'CH₄, N₂O', ghg: 'CH₄, N₂O' },
        ]
      },
      'org-products': {
        label: 'Sử dụng sản phẩm của tổ chức',
        hasSourceName: false,
        sources: [
          { value: 'co2', label: 'CO₂', ghg: 'CO₂' },
          { value: 'ch4', label: 'CH₄', ghg: 'CH₄' },
          { value: 'n2o', label: 'N₂O', ghg: 'N₂O' },
          { value: 'co2-ch4-n2o', label: 'CO₂, CH₄, N₂O', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'hfc', label: 'HFC', ghg: 'HFC' },
          { value: 'ch4-n2o', label: 'CH₄, N₂O', ghg: 'CH₄, N₂O' },
        ]
      },
      'external-products': {
        label: 'Sử dụng sản phẩm bên ngoài',
        hasSourceName: false,
        sources: [
          { value: 'co2', label: 'CO₂', ghg: 'CO₂' },
          { value: 'ch4', label: 'CH₄', ghg: 'CH₄' },
          { value: 'n2o', label: 'N₂O', ghg: 'N₂O' },
          { value: 'co2-ch4-n2o', label: 'CO₂, CH₄, N₂O', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'hfc', label: 'HFC', ghg: 'HFC' },
          { value: 'ch4-n2o', label: 'CH₄, N₂O', ghg: 'CH₄, N₂O' },
        ]
      },
      'other-sources': {
        label: 'Các nguồn khác',
        hasSourceName: false,
        sources: [
          { value: 'co2', label: 'CO₂', ghg: 'CO₂' },
          { value: 'ch4', label: 'CH₄', ghg: 'CH₄' },
          { value: 'n2o', label: 'N₂O', ghg: 'N₂O' },
          { value: 'co2-ch4-n2o', label: 'CO₂, CH₄, N₂O', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'hfc', label: 'HFC', ghg: 'HFC' },
          { value: 'ch4-n2o', label: 'CH₄, N₂O', ghg: 'CH₄, N₂O' },
        ]
      }
    }
  }
};
