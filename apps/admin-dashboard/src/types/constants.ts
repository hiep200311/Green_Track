import { Zap, Fuel, Droplets, Wind } from 'lucide-react';
import { FlameIcon } from '../components/dashboard/CustomIcons';
import { ActivityData, AlertData } from './types';

export const activityData: ActivityData[] = [
  {
    icon: Zap,
    label: 'Điện năng',
    val: '580k',
    unit: 'kWh',
    color: 'text-yellow-600 bg-yellow-100',
  },
  {
    icon: FlameIcon,
    label: 'Khí tự nhiên',
    val: '220k',
    unit: 'm³',
    color: 'text-blue-600 bg-blue-100',
  },
  {
    icon: Fuel,
    label: 'Dầu Diesel',
    val: '55k',
    unit: 'L',
    color: 'text-indigo-600 bg-indigo-100',
  },
  {
    icon: Droplets,
    label: 'Nước thải',
    val: '30k',
    unit: 'm³',
    color: 'text-teal-600 bg-teal-100',
  },
  {
    icon: Wind,
    label: 'Môi chất lạnh',
    val: '120',
    unit: 'kg',
    color: 'text-slate-600 bg-slate-100',
  },
];

export const alerts: AlertData[] = [
  { text: 'Thiếu dữ liệu Logistics (Tháng 5)', type: 'critical' },
  { text: 'Tiêu thụ Diesel tăng cao (+15%)', type: 'warning' },
  { text: 'Chưa thiết lập hệ số phát thải', type: 'critical' },
  { text: 'Cần nạp bổ sung môi chất lạnh', type: 'warning' },
];
