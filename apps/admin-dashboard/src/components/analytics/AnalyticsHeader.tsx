import { Button } from '@/components/ui/button';
import { Calendar, Filter, Download, BarChart3 } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';

export const AnalyticsHeader = () => {
  return (
    <PageHeader
      title="Phân tích dữ liệu"
      description="Theo dõi hiệu suất môi trường và xu hướng phát thải của doanh nghiệp."
      icon={BarChart3}
      iconClassName="bg-purple-600 shadow-purple-600/20"
    >
      <Button variant="outline" className="bg-white shadow-sm gap-2">
        <Calendar className="h-4 w-4 text-slate-500" />
        <span>Năm nay</span>
      </Button>
      <Button variant="outline" className="bg-white shadow-sm gap-2">
        <Filter className="h-4 w-4 text-slate-500" />
        <span>Bộ lọc</span>
      </Button>
      <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm gap-2">
        <Download className="h-4 w-4" />
        <span>Xuất báo cáo</span>
      </Button>
    </PageHeader>
  );
};
