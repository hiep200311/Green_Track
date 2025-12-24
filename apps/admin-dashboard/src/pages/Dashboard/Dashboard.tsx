import React from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Zap,
  Download,
  BrainCircuit,
  Factory,
  BarChart3,
  Activity,
  Layers,
  ArrowUpRight,
  ShieldCheck,
  AlertCircle,
  Calculator,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import {
  InteractiveLineChart,
  InteractiveBarChart,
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
      {/* --- TOP ROW: PREMIUM KPIs --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Overall Emissions - High Impact Design */}
        <Card className="group relative overflow-hidden p-8 border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_50px_rgba(79,70,229,0.1)] transition-all duration-500 bg-white h-full rounded-3xl">
          {/* Background Decorative Pattern */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-50/50 rounded-full -mr-24 -mt-24 transition-transform duration-700 group-hover:scale-150" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-50/30 rounded-full -ml-16 -mb-16 blur-2xl" />

          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-indigo-600 rounded-full" />
                  <h3 className="font-bold text-slate-800 text-lg uppercase tracking-tight">
                    Tổng phát thải
                  </h3>
                </div>
                <p className="text-xs text-slate-400 font-semibold ml-3.5 uppercase tracking-widest">
                  Tất cả cơ sở (YTD)
                </p>
              </div>
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl shadow-sm shadow-indigo-100 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <TrendingUp size={20} strokeWidth={2.5} />
              </div>
            </div>

            <div className="mt-8">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter animate-in slide-in-from-bottom-2 duration-700">
                  {totalEmissions.toLocaleString('vi-VN', {
                    maximumFractionDigits: 2,
                  })}
                </span>
                <span className="text-xl font-bold bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-lg">
                  tCO₂e
                </span>
              </div>

              <div className="mt-8 space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Ước tính ngân sách
                  </span>
                  <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">
                    65%
                  </span>
                </div>
                <div className="w-full bg-slate-100/80 h-3 rounded-full overflow-hidden p-0.5 shadow-inner">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 shadow-[0_0_10px_rgba(79,70,229,0.4)] transition-all duration-1000 ease-out"
                    style={{ width: '65%' }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Icon Overlay for creative touch */}
          <div className="absolute -bottom-8 -right-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-500">
            <Factory className="w-48 h-48 rotate-[-15deg]" />
          </div>
        </Card>

        {/* 2. Unified Stats Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full font-sans">
          <Link to="/facilities" className="contents">
            <Card className="group relative flex flex-col justify-center items-center text-center p-6 border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl hover:bg-slate-50/50 transition-all duration-300 bg-white h-full rounded-3xl overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-transform duration-500">
                <Layers className="w-20 h-20" />
              </div>
              <div className="flex flex-col items-center gap-4 relative z-10 w-full">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:rotate-12 transition-transform shadow-sm">
                  <Layers size={24} />
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-5xl font-black text-slate-900 tracking-tighter">
                    {facilities.length.toString()}
                  </span>
                  <span className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">
                    Tổng cơ sở
                  </span>
                </div>
                <div className="px-3 py-1.5 bg-emerald-100/50 text-emerald-700 text-[10px] rounded-full font-black border border-emerald-200 uppercase tracking-wider">
                  {activeFacilities} Hoạt động
                </div>
              </div>
            </Card>
          </Link>

          <Link to="/carbon-calculator" className="contents">
            <Card className="group relative flex flex-col justify-center items-center text-center p-6 border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl hover:bg-slate-50/50 transition-all duration-300 bg-white h-full rounded-3xl overflow-hidden cursor-pointer">
              <div className="absolute top-0 left-0 p-4 opacity-5 group-hover:-rotate-12 transition-transform duration-500">
                <Calculator className="w-20 h-20" />
              </div>
              <div className="flex flex-col items-center gap-4 relative z-10 w-full">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl group-hover:scale-110 transition-transform shadow-sm">
                  <Calculator size={24} />
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.2em]">
                    Tính toán KNK
                  </span>
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight mt-1">
                    Công cụ Carbon
                  </h3>
                </div>
                <div className="px-4 py-1.5 bg-indigo-600 text-white text-[10px] rounded-full font-black shadow-lg shadow-indigo-200 uppercase tracking-widest group-hover:bg-indigo-700 transition-colors">
                  Sử dụng ngay
                </div>
              </div>
            </Card>
          </Link>
        </div>
      </div>

      {/* --- NEW SECTION: INSIGHTS & SOURCES --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Emission Sources List - Premium Sidebar Style */}
        <Card className="lg:col-span-1 p-6 border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white rounded-3xl flex flex-col min-h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <div className="w-1 h-5 bg-indigo-500 rounded-full" />
              <h3 className="font-bold text-slate-800 text-base uppercase tracking-tight">
                Nguồn phát thải
              </h3>
            </div>
            <Link
              to="/emissions"
              className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md uppercase tracking-widest hover:bg-indigo-100 transition-colors"
            >
              Chi tiết
            </Link>
          </div>

          <div className="space-y-4 flex-1">
            {emissionSources.length > 0 ? (
              emissionSources.slice(0, 5).map((source, index) => {
                const percentage = (
                  (source.value / totalEmissions) *
                  100
                ).toFixed(1);
                return (
                  <div key={index} className="group cursor-default">
                    <div className="flex justify-between items-center mb-1.5">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: source.color }}
                        />
                        <span className="text-xs font-bold text-slate-600 group-hover:text-indigo-600 transition-colors">
                          {source.label}
                        </span>
                      </div>
                      <span className="text-xs font-black text-slate-900">
                        {percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-50 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-1000 ease-out group-hover:brightness-110"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: source.color,
                          boxShadow: `0 0 8px ${source.color}40`,
                        }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-2 opacity-50">
                <AlertCircle size={32} strokeWidth={1} />
                <p className="text-[10px] font-bold uppercase tracking-widest">
                  Chưa có dữ liệu
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* 2. Top Facilities Scoreboard */}
        <Card className="lg:col-span-1 p-6 border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white rounded-3xl overflow-hidden relative min-h-[400px]">
          <div className="absolute top-0 right-0 p-4 opacity-[0.03]">
            <Factory size={120} />
          </div>
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-1 h-5 bg-emerald-500 rounded-full" />
                <h3 className="font-bold text-slate-800 text-base uppercase tracking-tight">
                  Xếp hạng cơ sở
                </h3>
              </div>
              <Link
                to="/facilities"
                className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md uppercase tracking-widest hover:bg-emerald-100 transition-colors"
              >
                Xem tất cả
              </Link>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto max-h-[300px] pr-1 custom-scrollbar">
              {[...facilities]
                .sort((a, b) => (b.totalCo2e || 0) - (a.totalCo2e || 0))
                .slice(0, 10)
                .map((facility, index) => (
                  <div
                    key={facility.id}
                    className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50/50 transition-all border border-transparent hover:border-emerald-100 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center font-black text-xs text-slate-400 border border-slate-100 group-hover:text-emerald-600 group-hover:border-emerald-200 transition-all shrink-0">
                        {index + 1}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-700 truncate max-w-[120px]">
                          {facility.name}
                        </p>
                        <p className="text-[10px] text-slate-400 font-medium truncate">
                          {facility.address}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-black text-slate-900">
                        {(facility.totalCo2e || 0).toLocaleString('vi-VN', {
                          maximumFractionDigits: 1,
                        })}{' '}
                        <span className="text-[9px] text-slate-400 font-bold">
                          tCO₂e
                        </span>
                      </p>
                    </div>
                  </div>
                ))}
              {facilities.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-2 opacity-50 py-10">
                  <AlertCircle size={32} strokeWidth={1} />
                  <p className="text-[10px] font-bold uppercase tracking-widest">
                    Không tìm thấy cơ sở
                  </p>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* 3. Decorative Sustainability Insights */}
        <Card className="lg:col-span-1 p-6 border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-gradient-to-br from-slate-900 to-indigo-950 rounded-3xl relative overflow-hidden text-white min-h-[400px]">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl" />

          <div className="relative z-10 flex flex-col h-full">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400 backdrop-blur-sm border border-indigo-500/20">
                <BrainCircuit size={16} />
              </div>
              <h3 className="font-bold text-slate-100 text-base uppercase tracking-tight">
                ESG Insights
              </h3>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                <div className="flex items-center gap-3 mb-2">
                  <ShieldCheck className="text-emerald-400" size={18} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                    Tuân thủ
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed font-medium mt-1">
                  Dữ liệu phát thải T12 của bạn đã được kiểm chứng. Độ tin cậy
                  báo cáo đạt mức cao nhất (Loại A).
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-400/20">
                <div className="flex items-center gap-3 mb-2">
                  <Zap className="text-amber-400" size={18} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                    Đề xuất
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed font-medium mt-1">
                  Chuyển đổi sang hệ thống làm mát trung tâm tại Cơ sở A có thể
                  giảm 12% phát thải Phạm vi 2.
                </p>
              </div>
            </div>

            <button className="mt-auto w-full py-3 bg-white text-indigo-950 rounded-xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-indigo-900/40 hover:scale-[1.02] active:scale-95 transition-all">
              Khám phá giải pháp giảm phát thải
            </button>
          </div>
        </Card>
      </div>

      {/* --- MIDDLE ROW: CHARTS (3 Columns) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Chart 1: Bar */}
        <Card className="group flex flex-col p-6 border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl transition-all duration-300 bg-white h-full rounded-2xl">
          <div className="flex justify-between items-start mb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-1 h-4 bg-red-500 rounded-full" />
                <h3 className="font-bold text-slate-800 text-base uppercase tracking-tight">
                  Theo Phạm vi
                </h3>
              </div>
              <p className="text-[10px] text-slate-400 font-bold ml-3 uppercase tracking-wider">
                Phân tích phát thải
              </p>
            </div>
            <div className="p-2 bg-slate-50 text-slate-400 rounded-xl group-hover:bg-red-50 group-hover:text-red-500 transition-colors">
              <BarChart3 size={18} />
            </div>
          </div>
          <div className="relative flex-1 min-h-[200px]">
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
          </div>
        </Card>

        {/* Chart 2: Line Trend */}
        <Card className="group flex flex-col p-6 border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl transition-all duration-300 bg-white h-full rounded-2xl">
          <div className="flex justify-between items-start mb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-1 h-4 bg-indigo-500 rounded-full" />
                <h3 className="font-bold text-slate-800 text-base uppercase tracking-tight">
                  Nước thải
                </h3>
              </div>
              <p className="text-[10px] text-slate-400 font-bold ml-3 uppercase tracking-wider">
                12 tháng gần nhất (tCO₂e)
              </p>
            </div>
            <div className="p-2 bg-slate-50 text-slate-400 rounded-xl group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-colors">
              <Activity size={18} />
            </div>
          </div>
          <div className="relative flex-1 min-h-[200px]">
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
          </div>
        </Card>

        {/* Chart 3: Intensity Trend */}
        <Card className="group flex flex-col p-6 border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl transition-all duration-300 bg-white h-full rounded-2xl">
          <div className="flex justify-between items-start mb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-1 h-4 bg-emerald-500 rounded-full" />
                <h3 className="font-bold text-slate-800 text-base uppercase tracking-tight">
                  Điện năng
                </h3>
              </div>
              <p className="text-[10px] text-slate-400 font-bold ml-3 uppercase tracking-wider">
                12 tháng gần nhất (tCO₂e)
              </p>
            </div>
            <div className="p-2 bg-slate-50 text-slate-400 rounded-xl group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">
              <Zap size={18} />
            </div>
          </div>
          <div className="relative flex-1 min-h-[200px]">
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
          </div>
        </Card>
      </div>
    </main>
  );
};

export default Dashboard;
