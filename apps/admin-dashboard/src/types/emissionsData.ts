import {
  Factory,
  Car,
  Snowflake,
  Droplets,
  Zap,
  CircleDashed,
} from 'lucide-react';

export interface EmissionCategory {
  id: string;
  title: string;
  description: string;
  value: string;
  icon: React.ElementType;
  scopeId: string;
}

export interface ScopeData {
  id: string;
  title: string;
  color: string; // Tailwind color class for header bg
  badgeColor: string; // Tailwind color class for badge
  categories: EmissionCategory[];
}

export const scopes: ScopeData[] = [
  {
    id: 'scope-1',
    title: 'SCOPE 1: PHÁT THẢI TRỰC TIẾP',
    color: 'bg-red-500',
    badgeColor: 'bg-red-500 hover:bg-red-600',
    categories: [
      {
        id: 'stationary',
        title: 'PHÁT THẢI TỪ QUÁ TRÌNH ĐỐT CỐ ĐỊNH',
        description:
          'Phát thải từ quá trình đốt cháy nhiên liệu tại từ các thiết bị đốt cố định.',
        value: '0.00t CO₂e',
        icon: Factory,
        scopeId: 'scope-1',
      },
      {
        id: 'transport',
        title: 'PHÁT THẢI TỪ QUÁ TRÌNH ĐỐT DI ĐỘNG',
        description:
          'Phát thải từ tất cả các phương tiện giao thông thuộc cơ sở sử dụng nhiên liệu hóa thạch.',
        value: '-',
        icon: Car,
        scopeId: 'scope-1',
      },
      {
        id: 'refrigerant',
        title: 'PHÁT THẢI RÒ RỈ MÔI CHẤT LẠNH',
        description:
          'Phát thải do rò rỉ, thất thoát hoặc nạp bổ sung môi chất lạnh từ hệ thống điều hóa, kho lạnh và các thiết bị làm lạnh khí làm lạnh .',
        value: '-',
        icon: Snowflake,
        scopeId: 'scope-1',
      },
      {
        id: 'wastewater',
        title: 'PHÁT THẢI TỪ QUÁ TRÌNH XỬ LÝ NƯỚC THẢI',
        description: 'Phát thải khí nhà kính từ quá trình xử lý nước thải.',
        value: '-',
        icon: Droplets,
        scopeId: 'scope-1',
      },
    ],
  },
  {
    id: 'scope-2',
    title: 'SCOPE 2: PHÁT THẢI GIÁN TIẾP',
    color: 'bg-purple-500',
    badgeColor: 'bg-purple-500 hover:bg-purple-600',
    categories: [
      {
        id: 'electricity',
        title: 'ĐIỆN',
        description:
          'Phát thải gián tiếp từ việc tiêu thụ điện năng mua ngoài.',
        value: '-',
        icon: Zap,
        scopeId: 'scope-2',
      },
    ],
  },
  {
    id: 'scope-3',
    title: 'SCOPE 3: PHÁT THẢI GIÁN TIẾP KHÁC',
    color: 'bg-blue-600',
    badgeColor: 'bg-blue-600 hover:bg-blue-700',
    categories: [
      {
        id: 'scope3_indirect',
        title: 'PHÁT THẢI GIÁN TIẾP KHÁC',
        description:
          'Bao gồm: Dịch vụ vận tải, Sử dụng sản phẩm bên ngoài, Sản phẩm của tổ chức, và các nguồn khác.',
        value: '-',
        icon: CircleDashed,
        scopeId: 'scope-3',
      },
    ],
  },
];
