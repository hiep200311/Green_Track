import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { EmissionPieChart } from '@/components/emissions/charts/EmissionPieChart';
import { EmissionBreakdown } from '@/components/emissions/charts/EmissionBreakdown';
import { FugitiveTable } from '@/components/emissions/tables/FugitiveTable';
import { getRefrigerantLeakageByReport, RefrigerantLeakageData } from '@/services/emission-detail.service';

interface FugitiveEmissionTableProps {
  reportId: string;
}

const FugitiveEmissionTable = ({ reportId }: FugitiveEmissionTableProps) => {
  const [data, setData] = useState<RefrigerantLeakageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await getRefrigerantLeakageByReport(Number(reportId));
        setData(result);
      } catch (err: any) {
        console.error('Error fetching refrigerant leakage data:', err);
        setError('Không thể tải dữ liệu rò rỉ ga lạnh');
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
        <p className="text-slate-600">Chưa có dữ liệu rò rỉ ga lạnh</p>
      </div>
    );
  }

  // Transform API data to table format
  const tableData = data.map(item => ({
    name: item.refrigerantType,
    input: item.amount,
    initial_stock: 0, // Not provided by API
    final_stock: 0, // Not provided by API
    emission_factor: 0, // Not provided by API
    total_co2e: item.emissionCo2e,
    facility: '',
    color: '',
  }));

  const chartData = data.reduce((acc, item) => {
    const existing = acc.find(d => d.name === item.refrigerantType);
    if (existing) {
      existing.total_co2e += item.emissionCo2e;
    } else {
      acc.push({
        name: item.refrigerantType,
        total_co2e: item.emissionCo2e,
        color: '#10b981', // Default emerald color
      });
    }
    return acc;
  }, [] as Array<{ name: string; total_co2e: number; color: string }>);

  const totalEmissions = data.reduce((sum, item) => sum + item.emissionCo2e, 0);

  return (
    <div className="space-y-6">
      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <EmissionPieChart data={chartData} totalEmissions={totalEmissions} />
        <EmissionBreakdown
          data={chartData}
          totalEmissions={totalEmissions}
        />
      </div>

      {/* Table Section */}
      <FugitiveTable data={tableData} />
    </div>
  );
};

export default FugitiveEmissionTable;
