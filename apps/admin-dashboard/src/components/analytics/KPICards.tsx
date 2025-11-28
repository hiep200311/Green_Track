import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart3,
  TrendingUp,
  PieChart as PieChartIcon,
  Activity,
  ArrowUpRight,
} from "lucide-react";

export const KPICards = () => {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {/* Card 1: Total Emissions */}
      <Card className="border-slate-100 shadow-sm hover:shadow-md transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-600">
            Tổng phát thải
          </CardTitle>
          <div className="h-9 w-9 bg-blue-50 rounded-full flex items-center justify-center ring-1 ring-blue-100">
            <BarChart3 className="h-5 w-5 text-blue-600" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-slate-900">
            10.00{" "}
            <span className="text-lg font-medium text-slate-400">tCO₂e</span>
          </div>
          <div className="flex items-center gap-1 mt-2 text-xs font-medium text-emerald-600 bg-emerald-50 w-fit px-2 py-1 rounded-full">
            <ArrowUpRight className="h-3 w-3" />
            <span>+12.5% vs last month</span>
          </div>
        </CardContent>
      </Card>

      {/* Card 2: Monthly Trend */}
      <Card className="border-slate-100 shadow-sm hover:shadow-md transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-600">
            Hiệu suất tháng
          </CardTitle>
          <div className="h-9 w-9 bg-emerald-50 rounded-full flex items-center justify-center ring-1 ring-emerald-100">
            <TrendingUp className="h-5 w-5 text-emerald-600" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-slate-900">
            98.2 <span className="text-lg font-medium text-slate-400">%</span>
          </div>
          <div className="flex items-center gap-1 mt-2 text-xs font-medium text-slate-500 bg-slate-100 w-fit px-2 py-1 rounded-full">
            <span>Stable</span>
          </div>
        </CardContent>
      </Card>

      {/* Card 3: Scope Distribution */}
      <Card className="border-slate-100 shadow-sm hover:shadow-md transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-600">
            Phạm vi theo dõi
          </CardTitle>
          <div className="h-9 w-9 bg-violet-50 rounded-full flex items-center justify-center ring-1 ring-violet-100">
            <PieChartIcon className="h-5 w-5 text-violet-600" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-slate-900">
            3 <span className="text-lg font-medium text-slate-400">Scopes</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Full coverage (1, 2 & 3)
          </p>
        </CardContent>
      </Card>

      {/* Card 4: Recent Activity */}
      <Card className="border-slate-100 shadow-sm hover:shadow-md transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-600">
            Hoạt động mới
          </CardTitle>
          <div className="h-9 w-9 bg-orange-50 rounded-full flex items-center justify-center ring-1 ring-orange-100">
            <Activity className="h-5 w-5 text-orange-600" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-slate-900">24</div>
          <div className="flex items-center gap-1 mt-2 text-xs font-medium text-orange-600 bg-orange-50 w-fit px-2 py-1 rounded-full">
            <span>Active today</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
