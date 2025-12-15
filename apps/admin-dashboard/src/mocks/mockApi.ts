import { api } from '@/services/api';
import { AxiosRequestConfig } from 'axios';

// Mock Data
const facilities = [
  {
    id: 'fac-1',
    name: 'Nhà máy Hà Nội',
    location: 'KCN Bắc Thăng Long, Hà Nội',
    area: 5000,
    employees: 250,
    ghgReports: [{ id: 'rep-1' }],
  },
  {
    id: 'fac-2',
    name: 'Nhà máy Hồ Chí Minh',
    location: 'KCN Tân Bình, TP.HCM',
    area: 7500,
    employees: 400,
    ghgReports: [{ id: 'rep-2' }],
  },
];

const emissionSummaries = {
  'fac-1': {
    facilityId: 'fac-1',
    facilityName: 'Nhà máy Hà Nội',
    totalEmissionCo2e: 1850.5,
    scopes: [
      {
        scopeId: 'scope-1',
        scopeName: 'Phạm vi 1',
        totalEmissionCo2e: 650,
        categories: [
          { categoryName: 'Khí đốt', totalEmissionCo2e: 350 },
          { categoryName: 'Dầu Diesel', totalEmissionCo2e: 300 },
        ],
      },
      {
        scopeId: 'scope-2',
        scopeName: 'Phạm vi 2',
        totalEmissionCo2e: 900,
        categories: [{ categoryName: 'Điện', totalEmissionCo2e: 900 }],
      },
      {
        scopeId: 'scope-3',
        scopeName: 'Phạm vi 3',
        totalEmissionCo2e: 300.5,
        categories: [{ categoryName: 'Nước', totalEmissionCo2e: 300.5 }],
      },
    ],
  },
  'fac-2': {
    facilityId: 'fac-2',
    facilityName: 'Nhà máy Hồ Chí Minh',
    totalEmissionCo2e: 2400.0,
    scopes: [
      {
        scopeId: 'scope-1',
        scopeName: 'Phạm vi 1',
        totalEmissionCo2e: 1200,
        categories: [
          { categoryName: 'Khí đốt', totalEmissionCo2e: 600 },
          { categoryName: 'Hoạt động SX', totalEmissionCo2e: 600 },
        ],
      },
      {
        scopeId: 'scope-2',
        scopeName: 'Phạm vi 2',
        totalEmissionCo2e: 1000,
        categories: [{ categoryName: 'Điện', totalEmissionCo2e: 1000 }],
      },
      {
        scopeId: 'scope-3',
        scopeName: 'Phạm vi 3',
        totalEmissionCo2e: 200.0,
        categories: [{ categoryName: 'Chất thải', totalEmissionCo2e: 200.0 }],
      },
    ],
  },
};

const dashboardMetrics = {
  emissionsTrend: [
    { period: 'T1', value: 34 },
    { period: 'T2', value: 48 },
    { period: 'T3', value: 42 },
    { period: 'T4', value: 56 },
    { period: 'T5', value: 45 },
    { period: 'T6', value: 68 },
    { period: 'T7', value: 63 },
    { period: 'T8', value: 52 },
    { period: 'T9', value: 38 },
  ],
  emissionIntensity: [
    { period: 'Q1', value: 1.25 },
    { period: 'Q2', value: 1.1 },
    { period: 'Q3', value: 1.05 },
    { period: 'Q4', value: 0.98 },
    { period: 'Q1', value: 0.9 },
    { period: 'Q2', value: 0.78 },
    { period: 'Q3', value: 0.7 },
    { period: 'Q4', value: 0.65 },
    { period: 'HIỆN TẠI', value: 0.57 },
  ],
  totalBudget: 6500,
  budgetUsed: 4250.5,
  renewableEnergyRatio: 32,
  equipmentEfficiency: 94,
  operatingHours: 1200,
  safetyIncidents: 0,
  activityLog: [
    { type: 'electricity', label: 'Điện năng', value: 580000, unit: 'kWh' },
    { type: 'gas', label: 'Khí tự nhiên', value: 220000, unit: 'm³' },
    { type: 'fuel', label: 'Dầu Diesel', value: 55000, unit: 'L' },
    { type: 'waste', label: 'Nước thải', value: 30000, unit: 'm³' },
    { type: 'other', label: 'Môi chất lạnh', value: 120, unit: 'kg' },
  ],
  renewableEnergyTrend: '+5% so với T11',
  efficiencyStatus: 'Ổn định',
  operatingHoursStatus: 'Đạt mục tiêu',
  safetyStatus: 'An toàn tuyệt đối',
};

export const setupMocks = () => {
  console.log('⚠️ Mock API setup is disabled. Using direct API requests.');
  // Mock logic disabled to prevent interference with auth/login
};
