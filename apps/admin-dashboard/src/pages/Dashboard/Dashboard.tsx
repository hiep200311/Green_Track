import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  TrendingUp,
  Zap,
  AlertTriangle,
  MapPin,
  MoreHorizontal,
  Download,
  BrainCircuit,
  Factory,
  BarChart3,
  Activity,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  InteractiveLineChart,
  InteractiveBarChart,
  InteractiveDonutChart,
} from '../../components/dashboard/DashboardCharts';
import { activityData, alerts } from '../../types/constants';
import { PageHeader } from '@/components/layout/PageHeader';
import { useDashboardData } from '@/hooks/useDashboardData';
import LoadingScreen from '@/components/ui/loading-screen';

const Dashboard: React.FC = () => {
  const {
    facilities,
    loading,
    totalEmissions,
    activeFacilities,
    scopeBreakdown,
    emissionSources,
  } = useDashboardData();

  if (loading) {
    return <LoadingScreen />;
  }

  const primaryFacility = facilities[0];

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

      {/* --- TOP ROW: KPIs (3 Equal Columns) --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* 1. Overall Emissions */}
        <Card className="flex flex-col justify-between relative overflow-hidden p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Factory className="w-32 h-32" />
          </div>
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-bold text-slate-700 text-lg">
                Tổng phát thải
              </h3>
              <p className="text-xs text-slate-400 font-medium mt-1">
                Tất cả cơ sở (YTD)
              </p>
            </div>
            <Badge className="bg-red-50 text-red-600 hover:bg-red-100 border-0">
              <TrendingUp className="w-3 h-3 mr-1" /> {/* Placeholder trend */}
            </Badge>
          </div>
          <div className="mt-6">
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-extrabold text-slate-900 tracking-tight">
                {totalEmissions.toLocaleString('vi-VN', {
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="text-lg font-bold text-slate-500">tCO₂e</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
              {/* Mock progress for now as we don't have a budget yet */}
              <div
                className="bg-indigo-600 h-full rounded-full"
                style={{ width: '65%' }}
              ></div>
            </div>
            <p className="text-xs text-slate-400 mt-2 font-medium">
              Ước tính ngân sách năm
            </p>
          </div>
        </Card>

        {/* 2. Stats Grid (Sources & Score) */}
        <div className="grid grid-cols-2 gap-6">
          <Link to="/facilities" className="contents">
            <Card className="flex flex-col justify-center items-center text-center relative group hover:border-blue-200 cursor-pointer p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white">
              <div className="p-4 bg-blue-50 text-blue-600 rounded-full mb-4 group-hover:scale-110 transition-transform shadow-sm shadow-blue-100">
                <Layers className="w-8 h-8" />
              </div>
              <span className="text-5xl font-extrabold text-slate-900 tracking-tight">
                {facilities.length.toString()}
              </span>
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-2 mb-4">
                Cơ sở
              </span>
              <div className="px-3 py-1.5 bg-slate-100 text-slate-600 text-xs rounded-lg font-bold">
                {activeFacilities} Hoạt động
              </div>
            </Card>
          </Link>

          <Card className="flex flex-col justify-center items-center text-center relative group hover:border-emerald-200 cursor-default p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white">
            <div className="p-4 bg-emerald-50 text-emerald-600 rounded-full mb-4 group-hover:scale-110 transition-transform shadow-sm shadow-emerald-100">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            {/* TODO: Calculate Score based on data completeness */}
            <span className="text-5xl font-extrabold text-slate-900 tracking-tight">
              86%
            </span>
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-2 mb-4">
              Điểm dữ liệu
            </span>
            <div className="px-3 py-1.5 bg-emerald-100 text-emerald-700 text-xs rounded-lg font-bold">
              Xuất sắc
            </div>
          </Card>
        </div>

        {/* 3. Breakdown Donut */}
        <Card className="flex flex-col p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-slate-700 text-lg">Phân bổ</h3>
            <MoreHorizontal className="w-5 h-5 text-slate-300 cursor-pointer hover:text-slate-500 transition-colors" />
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
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Xu hướng</h3>
              <p className="text-xs text-slate-400 font-medium">
                Phát thải hàng tháng
              </p>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg">
              <Activity className="w-5 h-5 text-slate-400" />
            </div>
          </div>
          {/* Mock data for trend as we don't have historical aggregation yet */}
          <InteractiveLineChart
            color="#6366f1"
            id="chart1"
            yLabels={['100', '75', '50', '25', '0']}
            data={[15, 35, 25, 45, 30, 60, 55, 40, 20]} // Placeholder
            xLabels={['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9']}
          />
        </Card>

        {/* Chart 3: Intensity Trend */}
        <Card className="flex flex-col p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Cường độ</h3>
              <p className="text-xs text-slate-400 font-medium">
                Trên đơn vị sản phẩm
              </p>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg">
              <Zap className="w-5 h-5 text-slate-400" />
            </div>
          </div>
          {/* Mock data for intensity as we don't have production data aggregation yet */}
          <InteractiveLineChart
            color="#10b981"
            id="chart2"
            yLabels={['1.5', '1.0', '0.5', '0.0']}
            data={[80, 70, 65, 60, 55, 45, 40, 35, 30]} // Placeholder
            xLabels={[
              'Q1',
              'Q2',
              'Q3',
              'Q4',
              'Q1',
              'Q2',
              'Q3',
              'Q4',
              'Hiện tại',
            ]}
          />
        </Card>
      </div>

      {/* --- BOTTOM ROW: DETAILS (3 Columns) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Activity Data */}
        <Card className="p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white">
          <h3 className="font-bold text-slate-800 text-lg mb-5">
            Nhật ký hoạt động
          </h3>
          <div className="space-y-3">
            {activityData.map((item, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${item.color}`}>
                    <item.icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">
                    {item.label}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-slate-900">
                    {item.val}
                  </span>
                  <span className="text-[10px] text-slate-400 ml-1">
                    {item.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* 2. Facility Info */}
        <Card className="bg-slate-50 border-slate-200 p-6 shadow-sm hover:shadow-md transition-all">
          <h3 className="font-bold text-slate-800 text-lg mb-5">Cơ sở chính</h3>
          <div className="space-y-6">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Địa điểm
              </span>
              <div className="flex items-start gap-2 text-slate-800 text-sm font-medium bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                <MapPin className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
                <div>
                  {primaryFacility
                    ? primaryFacility.location || 'Chưa cập nhật địa chỉ'
                    : 'Chưa có dữ liệu'}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                  Diện tích
                </span>
                <div className="flex items-center gap-2 text-sm text-slate-700 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <span className="font-bold">
                    {primaryFacility?.area || 'N/A'} m²
                  </span>
                </div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                  Nhân viên
                </span>
                <div className="flex items-center gap-2 text-sm text-slate-700 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                  {/* Using Factory icon as placeholder for employees count if needed, or Building for structure */}
                  <Factory className="w-4 h-4 text-slate-400" />
                  <span className="font-bold">
                    {primaryFacility?.employees || '0'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* 3. Alerts */}
        <Card className="bg-red-50/40 border-red-100 p-6 shadow-sm hover:shadow-md transition-all">
          <h3 className="font-bold text-slate-900 text-lg mb-5 flex items-center gap-2">
            <div className="bg-red-100 p-1.5 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-red-600" />
            </div>
            Cảnh báo
          </h3>
          <div className="space-y-3">
            {alerts.slice(0, 3).map((alert, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3 bg-white rounded-xl border border-red-50 shadow-sm"
              >
                <div
                  className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${alert.type === 'critical' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'bg-amber-500'}`}
                ></div>
                <p className="text-sm text-slate-700 font-medium leading-tight">
                  {alert.text}
                </p>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-2.5 text-xs font-bold text-red-600 bg-white border border-red-100 rounded-xl hover:bg-red-50 transition-colors shadow-sm">
            Mở trung tâm xử lý
          </button>
        </Card>
      </div>
    </main>
  );
};

export default Dashboard;
