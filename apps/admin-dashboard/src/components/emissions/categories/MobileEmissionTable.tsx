import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { EmissionPieChart } from '@/components/emissions/charts/EmissionPieChart';
import { EmissionBreakdown } from '@/components/emissions/charts/EmissionBreakdown';
import { MobileTable } from '@/components/emissions/tables/MobileTable';
import { getMobileCombustionByReport, MobileCombustionData } from '@/services/emission-detail.service';

interface MobileEmissionTableProps {
  reportId: string;
}

const MobileEmissionTable = ({ reportId }: MobileEmissionTableProps) => {
  const [data, setData] = useState<MobileCombustionData[]>([]);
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
        const result = await getMobileCombustionByReport(reportId);
        setData(result || []);
      } catch (err: any) {
        console.error('Error fetching mobile combustion data:', err);
        setError(err?.message || 'Không thể tải dữ liệu đốt cháy di động');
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
        <p className="text-slate-600">Chưa có dữ liệu đốt cháy di động</p>
      </div>
    );
  }

  // Transform API data to table format
  const tableData = data.map(item => ({
    name: item.fuelType,
    unit: item.unit,
    amount: item.amount,
    density: 0,
    mass: 0,
    lhv: 0,
    energy: 0,
    ef_co2: 0,
    ef_ch4: 0,
    ef_n2o: 0,
    e_co2: item.emissionCo2,
    e_ch4: item.emissionCh4,
    e_n2o: item.emissionN2o,
    total_co2e: item.emissionCo2e,
    dataSource: item.dataSource,
  }));

  const chartData = data.reduce((acc, item) => {
    const existing = acc.find(d => d.name === item.fuelType);
    if (existing) {
      existing.total_co2e += item.emissionCo2e;
    } else {
      acc.push({
        name: item.fuelType,
        total_co2e: item.emissionCo2e,
        color: '#10b981',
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
        <EmissionBreakdown data={chartData} totalEmissions={totalEmissions} />
      </div>

      {/* Table Section */}
      <MobileTable data={tableData} />
    </div>
  );
};

export default MobileEmissionTable;
