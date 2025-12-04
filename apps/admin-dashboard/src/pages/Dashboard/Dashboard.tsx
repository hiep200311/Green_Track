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
import { facilitiesData } from '@/mocks/facilitiesData';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  InteractiveLineChart,
  InteractiveBarChart,
  InteractiveDonutChart,
} from '../../components/dashboard/DashboardCharts';
import { activityData, alerts } from '../../mocks/constants';
import { PageHeader } from '@/components/layout/PageHeader';

const Dashboard: React.FC = () => {
  const totalEmissions = facilitiesData.reduce(
    (acc, curr) => acc + curr.emissions,
    0,
  );
  const activeFacilities = facilitiesData.filter(
    (f) => f.status === 'Active',
  ).length;
  const primaryFacility = facilitiesData[0];

  return (
    <div className="w-full bg-[#F8F9FB] font-sans text-slate-900 p-6 min-h-screen">
      <div className="w-full space-y-6">
        {/* --- HEADER --- */}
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
          <Card className="flex flex-col justify-between relative overflow-hidden p-6 border-slate-100 shadow-sm hover:shadow-md transition-all">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <Factory className="w-32 h-32" />
            </div>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-slate-700 text-lg">
                  Tổng phát thải
                </h3>
                <p className="text-xs text-slate-400 font-medium mt-1">
                  Từ đầu năm (YTD)
                </p>
              </div>
              <Badge className="bg-red-50 text-red-600 hover:bg-red-100 border-0">
                <TrendingUp className="w-3 h-3 mr-1" /> +12.5%
              </Badge>
            </div>
            <div className="mt-6">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-extrabold text-slate-900 tracking-tight">
                  {totalEmissions.toLocaleString()}
                </span>
                <span className="text-lg font-bold text-slate-500">tCO₂e</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
                <div
                  className="bg-indigo-600 h-full rounded-full"
                  style={{ width: '65%' }}
                ></div>
              </div>
              <p className="text-xs text-slate-400 mt-2 font-medium">
                65% ngân sách năm đã sử dụng
              </p>
            </div>
          </Card>

          {/* 2. Stats Grid (Sources & Score) */}
          <div className="grid grid-cols-2 gap-6">
            <Card className="flex flex-col justify-center items-center text-center relative group hover:border-indigo-200 cursor-default p-6 border-slate-100 shadow-sm hover:shadow-md transition-all">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-full mb-3 group-hover:scale-110 transition-transform">
                <Layers className="w-6 h-6" />
              </div>
              <span className="text-3xl font-extrabold text-slate-900">
                {facilitiesData.length}
              </span>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">
                Cơ sở
              </span>
              <div className="mt-2 px-2 py-1 bg-slate-100 text-slate-500 text-[10px] rounded-md font-bold">
                {activeFacilities} Hoạt động
              </div>
            </Card>
            <Card className="flex flex-col justify-center items-center text-center relative group hover:border-emerald-200 cursor-default p-6 border-slate-100 shadow-sm hover:shadow-md transition-all">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-full mb-3 group-hover:scale-110 transition-transform">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <span className="text-3xl font-extrabold text-slate-900">
                86%
              </span>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">
                Điểm dữ liệu
              </span>
              <div className="mt-2 px-2 py-1 bg-emerald-100 text-emerald-700 text-[10px] rounded-md font-bold">
                Xuất sắc
              </div>
            </Card>
          </div>

          {/* 3. Breakdown Donut */}
          <Card className="flex flex-col p-6 border-slate-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold text-slate-700 text-lg">Phân bổ</h3>
              <MoreHorizontal className="w-5 h-5 text-slate-300 cursor-pointer hover:text-slate-500 transition-colors" />
            </div>
            <div className="flex-1">
              <InteractiveDonutChart />
            </div>
          </Card>
        </div>

        {/* --- MIDDLE ROW: CHARTS (3 Columns) --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart 1: Bar */}
          <Card className="flex flex-col p-6 border-slate-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">
                  Theo Phạm vi
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  Phân tích phát thải
                </p>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg">
                <BarChart3 className="w-5 h-5 text-slate-400" />
              </div>
            </div>
            <InteractiveBarChart />
          </Card>

          {/* Chart 2: Line Trend */}
          <Card className="flex flex-col p-6 border-slate-100 shadow-sm hover:shadow-md transition-all">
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
            <InteractiveLineChart
              color="#6366f1"
              id="chart1"
              yLabels={['100', '75', '50', '25', '0']}
              data={[15, 35, 25, 45, 30, 60, 55, 40, 20]}
              xLabels={['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9']}
            />
          </Card>

          {/* Chart 3: Intensity Trend */}
          <Card className="flex flex-col p-6 border-slate-100 shadow-sm hover:shadow-md transition-all">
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
            <InteractiveLineChart
              color="#10b981"
              id="chart2"
              yLabels={['1.5', '1.0', '0.5', '0.0']}
              data={[80, 70, 65, 60, 55, 45, 40, 35, 30]}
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
          <Card className="p-6 border-slate-100 shadow-sm hover:shadow-md transition-all">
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
            <h3 className="font-bold text-slate-800 text-lg mb-5">
              Cơ sở chính
            </h3>
            <div className="space-y-6">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                  Địa điểm
                </span>
                <div className="flex items-start gap-2 text-slate-800 text-sm font-medium bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                  <MapPin className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
                  <div>
                    {primaryFacility
                      ? primaryFacility.location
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
                    <span className="font-bold">100k m²</span>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                    Tòa nhà
                  </span>
                  <div className="flex items-center gap-2 text-sm text-slate-700 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                    <Factory className="w-4 h-4 text-slate-400" />
                    <span className="font-bold">03</span>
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
              {alerts.map((alert, i) => (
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
      </div>
    </div>
  );
};

export default Dashboard;
