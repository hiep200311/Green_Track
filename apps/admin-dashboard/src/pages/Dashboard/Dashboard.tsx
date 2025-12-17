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
  PieChart,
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
            <Download className="w-4 h-4" />{' '}
            <span className="hidden sm:inline">Xuất báo cáo</span>
            <span className="sm:hidden">Xuất</span>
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

        {/* 3. Breakdown Donut - Creative Modern Design */}
        <Card className="relative flex flex-col p-6 border-0 shadow-lg hover:shadow-xl transition-all bg-gradient-to-br from-white via-slate-50/30 to-indigo-50/20 h-full rounded-2xl overflow-hidden group">
          {/* Animated Background Gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {/* Decorative Elements */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-indigo-400/10 to-purple-400/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-gradient-to-tr from-pink-400/10 to-orange-400/10 rounded-full blur-2xl" />

          <div className="relative z-10">
            {/* Header with Gradient Accent */}
            <div className="flex justify-between items-start mb-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-1 h-6 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full" />
                  <h3 className="text-xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                    Phân bổ phát thải
                  </h3>
                </div>
                <p className="text-xs text-slate-500 ml-3 font-medium">
                  Phân tích theo nguồn
                </p>
              </div>
              <button className="p-2 hover:bg-white/80 rounded-xl transition-all shadow-sm backdrop-blur-sm border border-slate-100/50">
                <MoreHorizontal className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {/* Chart Section */}
            {emissionSources.length > 0 ? (
              <div className="flex flex-col items-center">
                {/* Enhanced Chart Container */}
                <div className="relative mb-6">
                  {/* Glow Effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-400/20 to-purple-400/20 rounded-full blur-2xl scale-110 opacity-50" />

                  {/* Chart */}
                  <div className="relative">
                    <InteractiveDonutChart data={emissionSources} />
                  </div>
                </div>

                {/* Top 3 Sources - Card Style */}
                <div className="w-full space-y-2">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Nguồn phát thải chính
                    </p>
                    {emissionSources.length > 3 && (
                      <Link
                        to="/emissions"
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors flex items-center gap-1"
                      >
                        Xem thêm ({emissionSources.length - 3})
                      </Link>
                    )}
                  </div>
                  <div className="space-y-2">
                    {emissionSources
                      .sort((a, b) => b.value - a.value)
                      .slice(0, 3)
                      .map((source, index) => {
                        const percentage = (
                          (source.value / totalEmissions) *
                          100
                        ).toFixed(1);
                        const isTop = index === 0;

                        return (
                          <div
                            key={index}
                            className={`relative p-3 rounded-xl transition-all duration-300 hover:scale-[1.02] ${
                              isTop
                                ? 'bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 shadow-sm'
                                : 'bg-white/60 backdrop-blur-sm border border-slate-100/50'
                            }`}
                          >
                            {isTop && (
                              <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                                <span className="text-[10px] font-bold text-white">
                                  1
                                </span>
                              </div>
                            )}

                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                <div
                                  className="w-3 h-3 rounded-full shadow-md ring-2 ring-white"
                                  style={{ backgroundColor: source.color }}
                                />
                                <span
                                  className={`text-sm font-semibold truncate ${
                                    isTop ? 'text-indigo-900' : 'text-slate-700'
                                  }`}
                                >
                                  {source.label}
                                </span>
                              </div>
                              <div className="flex items-baseline gap-1.5 ml-3">
                                <span
                                  className={`text-lg font-bold ${
                                    isTop ? 'text-indigo-600' : 'text-slate-900'
                                  }`}
                                >
                                  {percentage}
                                </span>
                                <span className="text-xs font-semibold text-slate-400">
                                  %
                                </span>
                              </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  isTop
                                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500'
                                    : 'bg-slate-300'
                                }`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-12">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-400/20 to-purple-400/20 rounded-full blur-xl" />
                  <div className="relative w-16 h-16 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl flex items-center justify-center shadow-lg">
                    <PieChart className="w-8 h-8 text-slate-400" />
                  </div>
                </div>
                <p className="text-sm font-semibold text-slate-700 mt-4 mb-1">
                  Chưa có dữ liệu
                </p>
                <p className="text-xs text-slate-400">
                  Thêm dữ liệu để xem phân tích chi tiết
                </p>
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
            xLabels={[
              'T1',
              'T2',
              'T3',
              'T4',
              'T5',
              'T6',
              'T7',
              'T8',
              'T9',
              'T10',
              'T11',
              'T12',
            ]}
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
            xLabels={[
              'T1',
              'T2',
              'T3',
              'T4',
              'T5',
              'T6',
              'T7',
              'T8',
              'T9',
              'T10',
              'T11',
              'T12',
            ]}
          />
        </Card>
      </div>
    </main>
  );
};

export default Dashboard;
