import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Zap,
  AlertTriangle,
  MapPin,
  MoreHorizontal,
  Download,
  BrainCircuit,
  Factory,
  BarChart3,
  Activity,
  Flame,
  Droplets,
  Wind,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import {
  InteractiveLineChart,
  InteractiveBarChart,
  InteractiveDonutChart,
} from '../../components/dashboard/DashboardCharts';
import { alerts } from '../../types/constants';
import { PageHeader } from '@/components/layout/PageHeader';
import { useDashboardData } from '@/hooks/useDashboardData';
import LoadingScreen from '@/components/ui/loading-screen';

const Dashboard: React.FC = () => {
  const {
    facilities,
    loading,
    totalEmissions,
    scopeBreakdown,
    emissionSources,
    dashboardMetrics,
  } = useDashboardData();

  if (loading) {
    return <LoadingScreen />;
  }

  const trendData = dashboardMetrics?.emissionsTrend.map((t) => t.value) || [];
  const trendLabels =
    dashboardMetrics?.emissionsTrend.map((t) => t.period) || [];

  const intensityData =
    dashboardMetrics?.emissionIntensity.map((t) => t.value) || [];
  const intensityLabels =
    dashboardMetrics?.emissionIntensity.map((t) => t.period) || [];

  return (
    <main className="flex-1 space-y-4 p-4 md:p-8 pt-6 bg-[#F8F9FB] min-h-screen animate-in fade-in duration-500">
      {/* --- HEADER --- */}
      <PageHeader
        title="Bảng điều khiển ESG"
        description="Theo dõi tác động môi trường"
        icon={BrainCircuit}
        iconClassName="bg-indigo-900 shadow-indigo-900/20"
      >
        <Link to="/reports">
          <button className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-indigo-600/20 hover:bg-indigo-700 transition-all active:scale-95 flex items-center gap-2">
            <Download className="w-4 h-4" /> Xuất báo cáo
          </button>
        </Link>
      </PageHeader>

      {/* --- TOP ROW: KPIs (New Stacked Layout) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT COLUMN: Stacked Statistics */}
        <div className="flex flex-col h-full gap-8">
          {/* 1. Total Emissions */}
          <Card className="flex-1 flex flex-col justify-center p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Tổng phát thải
                </h3>
                <p className="text-sm text-slate-500 font-medium">
                  Tất cả cơ sở (YTD)
                </p>
              </div>
              <div className="bg-indigo-50/50 p-3 rounded-2xl">
                <Factory className="w-6 h-6 text-indigo-500" />
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-5xl font-extrabold text-slate-900 tracking-tight">
                  {totalEmissions.toLocaleString('vi-VN', {
                    maximumFractionDigits: 1,
                  })}
                </span>
                <span className="text-lg font-bold text-slate-400">tCO₂e</span>
              </div>
              {/* Progress */}
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-500 h-full rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: `${dashboardMetrics ? (dashboardMetrics.budgetUsed / dashboardMetrics.totalBudget) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </Card>

          {/* 2. Main Facility Details */}
          <Link to="/facilities" className="contents">
            <Card className="flex-1 flex flex-col p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white group cursor-pointer">
              <h3 className="text-xl font-bold text-slate-900 mb-6 group-hover:text-indigo-600 transition-colors">
                Cơ sở chính
              </h3>

              {facilities.length > 0 ? (
                <div className="space-y-6">
                  {/* Location */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                      Địa điểm
                    </label>
                    <div className="flex items-center gap-3 p-4 bg-slate-50/80 rounded-2xl border border-slate-100 group-hover:border-indigo-100 transition-colors">
                      <div className="p-2 bg-white rounded-full shadow-sm text-indigo-500">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-bold text-slate-700 truncate">
                        {facilities[0].location || 'Chưa cập nhật'}
                      </span>
                    </div>
                  </div>

                  {/* Area & Employees */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                        Diện tích
                      </label>
                      <div className="flex items-center gap-3 p-4 bg-slate-50/80 rounded-2xl border border-slate-100 group-hover:border-indigo-100 transition-colors">
                        <div className="p-2 bg-white rounded-full shadow-sm text-indigo-500">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-bold text-slate-700">
                          {facilities[0].area
                            ? `${facilities[0].area.toLocaleString()} m²`
                            : '--'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                        Nhân viên
                      </label>
                      <div className="flex items-center gap-3 p-4 bg-slate-50/80 rounded-2xl border border-slate-100 group-hover:border-indigo-100 transition-colors">
                        <div className="p-2 bg-white rounded-full shadow-sm text-indigo-500">
                          <Factory className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-bold text-slate-700">
                          {facilities[0].employees || '--'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-slate-400 italic">
                  Chưa có dữ liệu cơ sở
                </div>
              )}
            </Card>
          </Link>
        </div>

        {/* 3. Breakdown Donut (Right Side) */}
        <Card className="flex flex-col p-8 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white min-h-[340px]">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Phân bổ</h3>
              <p className="text-sm text-slate-500 mt-2 font-medium">
                Theo nguồn phát thải
              </p>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl cursor-pointer hover:bg-slate-100 transition-colors">
              <MoreHorizontal className="w-6 h-6 text-slate-400" />
            </div>
          </div>
          <div className="flex-1 min-h-[200px] flex items-center justify-center">
            {emissionSources.length > 0 ? (
              <InteractiveDonutChart data={emissionSources} />
            ) : (
              <div className="text-sm text-slate-400 text-center">
                Chưa có dữ liệu phân bổ
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* --- MIDDLE ROW: CHARTS (3 Columns) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Bar */}
        <Card className="flex flex-col p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Theo Phạm vi</h3>
              <p className="text-xs text-slate-400 font-medium">
                Phân tích phát thải
              </p>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg">
              <BarChart3 className="w-5 h-5 text-slate-400" />
            </div>
          </div>
          <InteractiveBarChart
            data={[
              {
                label: 'Phạm vi 1',
                value: scopeBreakdown.scope1,
                color: '#ef4444',
              },
              {
                label: 'Phạm vi 2',
                value: scopeBreakdown.scope2,
                color: '#a855f7',
              },
              {
                label: 'Phạm vi 3',
                value: scopeBreakdown.scope3,
                color: '#3b82f6',
              },
            ]}
          />
        </Card>

        {/* Chart 2: Line Trend */}
        <Card className="flex flex-col p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Xu hướng</h3>
              <p className="text-sm text-slate-500 mt-1 font-medium">
                Phát thải hàng tháng
              </p>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl cursor-pointer hover:bg-slate-100 transition-colors">
              <Activity className="w-6 h-6 text-slate-400" />
            </div>
          </div>
          {/* Mock data for trend as we don't have historical aggregation yet */}
          <InteractiveLineChart
            color="#6366f1"
            id="chart1"
            yLabels={['100', '75', '50', '25', '0']}
            data={trendData}
            xLabels={trendLabels}
          />
        </Card>

        {/* Chart 3: Intensity Trend */}
        <Card className="flex flex-col p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Cường độ</h3>
              <p className="text-sm text-slate-500 mt-1 font-medium">
                Trên đơn vị sản phẩm
              </p>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl cursor-pointer hover:bg-slate-100 transition-colors">
              <Zap className="w-6 h-6 text-slate-400" />
            </div>
          </div>
          {/* Mock data for intensity as we don't have production data aggregation yet */}
          <InteractiveLineChart
            color="#10b981"
            id="chart2"
            yLabels={['1.5', '1.0', '0.5', '0.0']}
            maxY={1.5}
            data={intensityData}
            xLabels={intensityLabels}
          />
        </Card>
      </div>

      {/* --- BOTTOM ROW: DETAILS (3 Columns) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Activity Data */}
        <Card className="p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white">
          <h3 className="font-bold text-slate-800 text-lg mb-6">
            Nhật ký hoạt động
          </h3>
          <div className="space-y-5">
            {dashboardMetrics?.activityLog?.map((item, i) => {
              const getConfig = (type: string) => {
                switch (type) {
                  case 'electricity':
                    return {
                      icon: Zap,
                      bg: 'bg-amber-100',
                      color: 'text-amber-600',
                    };
                  case 'gas':
                    return {
                      icon: Flame, // Natural Gas
                      bg: 'bg-blue-100',
                      color: 'text-blue-600',
                    };
                  case 'fuel':
                    return {
                      icon: Factory, // Diesel
                      bg: 'bg-indigo-100',
                      color: 'text-indigo-600',
                    };
                  case 'waste':
                    return {
                      icon: Droplets, // Wastewater
                      bg: 'bg-emerald-100',
                      color: 'text-emerald-600',
                    };
                  case 'other':
                    return {
                      icon: Wind, // Refrigerant
                      bg: 'bg-slate-100',
                      color: 'text-slate-600',
                    };
                  default:
                    return {
                      icon: Activity,
                      bg: 'bg-slate-100',
                      color: 'text-slate-600',
                    };
                }
              };

              const config = getConfig(item.type);
              const formatValue = (val: number) => {
                if (val >= 1000) {
                  return (
                    (val / 1000).toLocaleString('vi-VN', {
                      maximumFractionDigits: 0,
                    }) + 'k'
                  );
                }
                return val.toLocaleString('vi-VN');
              };

              return (
                <div
                  key={i}
                  className="flex items-center justify-between group cursor-default p-1"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`p-2.5 rounded-xl shadow-sm ${config.bg} ${config.color}`}
                    >
                      <config.icon className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-slate-700">
                      {item.label}
                    </span>
                  </div>
                  <div className="text-right flex items-baseline justify-end gap-1">
                    <span className="text-lg font-extrabold text-slate-900">
                      {formatValue(item.value)}
                    </span>
                    <span className="text-xs font-bold text-slate-400 uppercase">
                      {item.unit}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* 2. Operational Indices */}
        <Card className="p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white">
          <div className="flex items-center gap-3 mb-6">
            <h3 className="font-bold text-slate-800 text-lg">
              Chỉ số Vận hành
            </h3>
            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
              T12/2024
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Renewable Energy */}
            <div className="flex flex-col p-3 rounded-3xl border border-emerald-100 bg-emerald-50/30 hover:bg-emerald-50/60 transition-colors group cursor-default h-[140px]">
              <div className="flex items-center gap-2 mb-auto">
                <div className="p-1.5 bg-white rounded-lg border border-emerald-100 shadow-sm text-emerald-600">
                  <Zap className="w-3.5 h-3.5" />
                </div>
                <span className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-wider">
                  NL Tái tạo
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 tracking-tight mt-2">
                {dashboardMetrics?.renewableEnergyRatio || 0}
                <span className="text-sm font-bold text-slate-400 ml-1">%</span>
              </div>
              <div className="mt-auto pt-3 w-full">
                <div className="text-[10px] font-bold text-emerald-600 bg-emerald-100/50 px-2 py-1.5 rounded-lg text-center whitespace-nowrap overflow-hidden text-ellipsis">
                  {dashboardMetrics?.renewableEnergyTrend || '--'}
                </div>
              </div>
            </div>

            {/* Equipment Efficiency */}
            <div className="flex flex-col p-3 rounded-3xl border border-blue-100 bg-blue-50/30 hover:bg-blue-50/60 transition-colors group cursor-default h-[140px]">
              <div className="flex items-center gap-2 mb-auto">
                <div className="p-1.5 bg-white rounded-lg border border-blue-100 shadow-sm text-blue-600">
                  <Activity className="w-3.5 h-3.5" />
                </div>
                <span className="text-[10px] font-extrabold text-blue-700 uppercase tracking-wider">
                  Hiệu suất
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 tracking-tight mt-2">
                {dashboardMetrics?.equipmentEfficiency || 0}
                <span className="text-sm font-bold text-slate-400 ml-1">%</span>
              </div>
              <div className="mt-auto pt-3 w-full">
                <div className="text-[10px] font-bold text-blue-600 bg-blue-100/50 px-2 py-1.5 rounded-lg text-center whitespace-nowrap">
                  {dashboardMetrics?.efficiencyStatus || '--'}
                </div>
              </div>
            </div>

            {/* Operating Hours */}
            <div className="flex flex-col p-3 rounded-3xl border border-indigo-100 bg-indigo-50/30 hover:bg-indigo-50/60 transition-colors group cursor-default h-[140px]">
              <div className="flex items-center gap-2 mb-auto">
                <div className="p-1.5 bg-white rounded-lg border border-indigo-100 shadow-sm text-indigo-600">
                  <Factory className="w-3.5 h-3.5" />
                </div>
                <span className="text-[10px] font-extrabold text-indigo-700 uppercase tracking-wider">
                  Vận hành
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 tracking-tight mt-2">
                {dashboardMetrics
                  ? (dashboardMetrics.operatingHours / 1000).toFixed(1)
                  : 0}
                <span className="text-sm font-bold text-slate-400 ml-1">k</span>
                <span className="text-sm font-bold text-slate-400 ml-0.5">
                  h
                </span>
              </div>
              <div className="mt-auto pt-3 w-full">
                <div className="text-[10px] font-bold text-indigo-600 bg-indigo-100/50 px-2 py-1.5 rounded-lg text-center whitespace-nowrap">
                  {dashboardMetrics?.operatingHoursStatus || '--'}
                </div>
              </div>
            </div>

            {/* Safety Incidents */}
            <div className="flex flex-col p-3 rounded-3xl border border-amber-100 bg-amber-50/30 hover:bg-amber-50/60 transition-colors group cursor-default h-[140px]">
              <div className="flex items-center gap-2 mb-auto">
                <div className="p-1.5 bg-white rounded-lg border border-amber-100 shadow-sm text-amber-600">
                  <AlertTriangle className="w-3.5 h-3.5" />
                </div>
                <span className="text-[10px] font-extrabold text-amber-700 uppercase tracking-wider">
                  Sự cố
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 tracking-tight mt-2">
                {dashboardMetrics?.safetyIncidents || 0}
                <span className="text-sm font-bold text-slate-400 ml-1">
                  vụ
                </span>
              </div>
              <div className="mt-auto pt-3 w-full">
                <div className="text-[10px] font-bold text-emerald-600 bg-emerald-100/50 px-2 py-1.5 rounded-lg text-center whitespace-nowrap overflow-hidden text-ellipsis">
                  {dashboardMetrics?.safetyStatus || '--'}
                </div>
              </div>
            </div>
          </div>
        </Card>

        
      </div>
    </main>
  );
};

export default Dashboard;
