import { Button } from "@/components/ui/button";
import { Calendar, Filter, Download } from "lucide-react";

export const AnalyticsHeader = () => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Analytics Dashboard
        </h1>
        <p className="text-slate-500 mt-1">
          Theo dõi hiệu suất môi trường và xu hướng phát thải của doanh nghiệp.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" className="bg-white shadow-sm gap-2">
          <Calendar className="h-4 w-4 text-slate-500" />
          <span>This Year</span>
        </Button>
        <Button variant="outline" className="bg-white shadow-sm gap-2">
          <Filter className="h-4 w-4 text-slate-500" />
          <span>Filter</span>
        </Button>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm gap-2">
          <Download className="h-4 w-4" />
          <span>Export Report</span>
        </Button>
      </div>
    </div>
  );
};
