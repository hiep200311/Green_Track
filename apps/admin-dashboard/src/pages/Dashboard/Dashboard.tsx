import React from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Zap,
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
    wastewaterMonthly,
    electricityMonthly,
  } = useDashboardData();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <main className="flex-1 space-y-3 sm:space-y-4 p-3 sm:p-4 md:p-6 lg:p-8 bg-[#F8F9FB] min-h-screen animate-in fade-in duration-500">
      {/* --- HEADER --- */}
      <PageHeader
        title="Bảng điều khiển ESG"
        description="Theo dõi tác động môi trường"
        icon={BrainCircuit}
        iconClassName="bg-indigo-900 shadow-indigo-900/20"
      >
        <Link to="/reports" className="w-full sm:w-auto">
          <button className="w-full sm:w-auto bg-indigo-600 text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-md shadow-indigo-600/20 hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center gap-2">
            <Download className="w-4 h-4" /> <span className="hidden sm:inline">Xuất báo cáo</span><span className="sm:hidden">Xuất</span>
          </button>
        </Link>
      </PageHeader>

      {/* --- TOP ROW: KPIs (3 Equal Columns) --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {/* 1. Overall Emissions */}
        <Card className="flex flex-col justify-between relative overflow-hidden p-4 sm:p-5 md:p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white h-full">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Factory className="w-32 h-32" />
          </div>
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-bold text-slate-700 text-base md:text-lg">
                Tổng phát thải
              </h3>
              <p className="text-[10px] sm:text-xs text-slate-400 font-medium mt-1">
                Tất cả cơ sở (YTD)
              </p>
            </div>
            <Badge className="bg-red-50 text-red-600 hover:bg-red-100 border-0">
              <TrendingUp className="w-3 h-3 mr-1" /> {/* Placeholder trend */}
            </Badge>
          </div>
          <div className="mt-4 sm:mt-6">
            <div className="flex items-baseline gap-1 sm:gap-2">
              <span className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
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
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-6 h-full">
          <Link to="/facilities" className="contents">
            <Card className="flex flex-col justify-center items-center text-center relative group hover:border-blue-200 cursor-pointer p-3 sm:p-4 md:p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white h-full">
              <div className="p-2 sm:p-3 md:p-4 bg-blue-50 text-blue-600 rounded-full mb-2 sm:mb-3 md:mb-4 group-hover:scale-110 transition-transform shadow-sm shadow-blue-100">
                <Layers className="w-6 sm:w-7 md:w-8 h-6 sm:h-7 md:h-8" />
              </div>
              <span className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                {facilities.length.toString()}
              </span>
              <span className="text-[9px] sm:text-[10px] md:text-[11px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1 sm:mt-2 mb-2 sm:mb-3 md:mb-4">
                Cơ sở
              </span>
              <div className="px-3 py-1.5 bg-slate-100 text-slate-600 text-xs rounded-lg font-bold">
                {activeFacilities} Hoạt động
              </div>
            </Card>
          </Link>

          <Card className="flex flex-col justify-center items-center text-center relative group hover:border-emerald-200 cursor-default p-3 sm:p-4 md:p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white h-full">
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
        <Card className="flex flex-col p-4 sm:p-5 md:p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white h-full">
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
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Chart 1: Bar */}
        <Card className="flex flex-col p-4 sm:p-5 md:p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white h-full">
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
        <Card className="flex flex-col p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white h-full">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Nước thải</h3>
              <p className="text-xs text-slate-400 font-medium">
                12 tháng gần nhất (tCO₂e)
              </p>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg">
              <Activity className="w-5 h-5 text-slate-400" />
            </div>
          </div>
          <InteractiveLineChart
            color="#6366f1"
            id="chart1"
            yLabels={['6', '4.5', '3', '1.5', '0']}
            data={wastewaterMonthly}
            xLabels={['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12']}
          />
        </Card>

        {/* Chart 3: Intensity Trend */}
        <Card className="flex flex-col p-6 border-slate-100 shadow-sm hover:shadow-md transition-all bg-white h-full">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Điện năng</h3>
              <p className="text-xs text-slate-400 font-medium">
                12 tháng gần nhất (tCO₂e)
              </p>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg">
              <Zap className="w-5 h-5 text-slate-400" />
            </div>
          </div>
          <InteractiveLineChart
            color="#10b981"
            id="chart2"
            yLabels={['50', '37.5', '25', '12.5', '0']}
            data={electricityMonthly}
            xLabels={['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12']}
          />
        </Card>
      </div>

      
    </main>
  );
};

export default Dashboard;
