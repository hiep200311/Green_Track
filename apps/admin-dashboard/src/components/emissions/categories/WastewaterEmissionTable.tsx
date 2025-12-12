import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { WastewaterTable } from '@/components/emissions/tables/WastewaterTable';
import { WastewaterBarChart } from '@/components/emissions/charts/WastewaterBarChart';
import { getWastewaterEmissionByReport, WastewaterEmissionData } from '@/services/emission-detail.service';

interface WastewaterEmissionTableProps {
  reportId: string;
}

const WastewaterEmissionTable = ({ reportId }: WastewaterEmissionTableProps) => {
  const [data, setData] = useState<WastewaterEmissionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        if (!reportId) {
          setError('Không có ID báo cáo');
          setData([]);
          return;
        }
        const result = await getWastewaterEmissionByReport(reportId);
        setData(result || []);
      } catch (err: any) {
        console.error('Error fetching wastewater emission data:', err);
        setError(err?.message || 'Không thể tải dữ liệu xử lý nước thải');
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [reportId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        <span className="ml-3 text-slate-600">Đang tải dữ liệu...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        <p className="font-medium">Lỗi tải dữ liệu</p>
        <p className="text-sm mt-1">{error}</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-8 text-center">
        <p className="text-slate-600">Chưa có dữ liệu xử lý nước thải</p>
      </div>
    );
  }

  // Transform API data to table format - map từ DomesticWastewaterEmission
  const tableData = data.map((item) => {
    // Format tháng từ month number
    const monthLabel = `Tháng ${String(item.month || 1).padStart(2, '0')}`;
    
    return {
      month: monthLabel,
      working_days: item.workingDays || 0,
      employees: item.employeeCount || 0,
      volume: item.wastewaterVolume || 0,
      total_co2e: item.emissionCo2e || 0,
    };
  });

  return (
    <div className="space-y-6">
      {/* Chart Section */}
      <WastewaterBarChart data={tableData} />

      {/* Table Section */}
      <WastewaterTable data={tableData} />
    </div>
  );
};

export default WastewaterEmissionTable;
