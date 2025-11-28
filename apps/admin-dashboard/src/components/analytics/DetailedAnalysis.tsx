import { Button } from "@/components/ui/button";
import { Factory, Zap, Truck } from "lucide-react";

export const DetailedAnalysis = () => {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-slate-900">
          Phân tích chi tiết (Detailed Analysis)
        </h2>
        <Button
          variant="ghost"
          className="text-blue-600 hover:text-blue-700 text-sm"
        >
          View Full Report &rarr;
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Scope 1 Card */}
        <div className="group bg-white rounded-xl p-6 border border-slate-100 shadow-sm hover:shadow-md hover:border-rose-200 transition-all duration-300">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-rose-50 rounded-lg group-hover:bg-rose-100 transition-colors">
              <Factory className="h-6 w-6 text-rose-600" />
            </div>
            <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-1 rounded-full">
              Direct
            </span>
          </div>
          <h3 className="text-slate-500 font-medium text-sm">
            Scope 1 Emissions
          </h3>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">400.00</span>
            <span className="text-sm text-slate-500">tCO₂e</span>
          </div>
          <div className="mt-4 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-rose-500 h-full rounded-full"
              style={{ width: "40%" }}
            ></div>
          </div>
          <p className="text-xs text-slate-400 mt-2">40% of total emissions</p>
        </div>

        {/* Scope 2 Card */}
        <div className="group bg-white rounded-xl p-6 border border-slate-100 shadow-sm hover:shadow-md hover:border-violet-200 transition-all duration-300">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-violet-50 rounded-lg group-hover:bg-violet-100 transition-colors">
              <Zap className="h-6 w-6 text-violet-600" />
            </div>
            <span className="text-xs font-semibold text-violet-600 bg-violet-50 px-2 py-1 rounded-full">
              Energy
            </span>
          </div>
          <h3 className="text-slate-500 font-medium text-sm">
            Scope 2 Emissions
          </h3>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">300.00</span>
            <span className="text-sm text-slate-500">tCO₂e</span>
          </div>
          <div className="mt-4 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-violet-500 h-full rounded-full"
              style={{ width: "30%" }}
            ></div>
          </div>
          <p className="text-xs text-slate-400 mt-2">30% of total emissions</p>
        </div>

        {/* Scope 3 Card */}
        <div className="group bg-white rounded-xl p-6 border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all duration-300">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
              <Truck className="h-6 w-6 text-blue-600" />
            </div>
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
              Indirect
            </span>
          </div>
          <h3 className="text-slate-500 font-medium text-sm">
            Scope 3 Emissions
          </h3>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">300.00</span>
            <span className="text-sm text-slate-500">tCO₂e</span>
          </div>
          <div className="mt-4 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-blue-500 h-full rounded-full"
              style={{ width: "30%" }}
            ></div>
          </div>
          <p className="text-xs text-slate-400 mt-2">30% of total emissions</p>
        </div>
      </div>
    </div>
  );
};
