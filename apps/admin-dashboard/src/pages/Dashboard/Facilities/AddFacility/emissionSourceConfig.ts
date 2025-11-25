// Emission Source Categories và mapping GHG
export const EMISSION_SOURCE_CONFIG = {
  scope1: {
    label: 'Phạm vi 1 (Phát thải trực tiếp)',
    categories: {
      'combustion': {
        label: 'Phát thải do nhiên liệu hóa thạch',
        sources: [
          { value: 'diesel', label: 'Dầu DO', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'gasoline', label: 'Xăng', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'lpg', label: 'Gas LPG', ghg: 'CO₂, CH₄, N₂O' },
          { value: 'coal', label: 'Than đá', ghg: 'CO₂, CH₄, N₂O' },
        ]
      },
      'fugitive': {
        label: 'Nguồn phát thải phân tán (rò rỉ)',
        sources: [
          { value: 'refrigerant', label: 'Khí sinh học', ghg: 'CH₄' },
          { value: 'fire-extinguisher', label: 'Chất chữa cháy', ghg: 'CO₂' },
          { value: 'ac-system', label: 'Hệ thống điều hòa', ghg: 'HFCs' },
        ]
      }
    }
  },
  scope2: {
    label: 'Phạm vi 2 (Phát thải từ năng lượng gián tiếp)',
    categories: {
      'electricity': {
        label: 'Điện mua',
        sources: [
          { value: 'grid-electricity', label: 'Điện', ghg: 'CO₂' },
        ]
      }
    }
  }
};
