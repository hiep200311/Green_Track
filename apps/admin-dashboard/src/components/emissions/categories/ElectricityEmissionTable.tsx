import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { ElectricityBarChart } from '@/components/emissions/charts/ElectricityBarChart';
import { ElectricityTable } from '@/components/emissions/tables/ElectricityTable';
import { getElectricityEmissionByReport, ElectricityEmissionData } from '@/services/emission-detail.service';

interface ElectricityEmissionTableProps {
  reportId: string;
}

const ElectricityEmissionTable = ({ reportId }: ElectricityEmissionTableProps) => {
  const [data, setData] = useState<ElectricityEmissionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await getElectricityEmissionByReport(Number(reportId));
        setData(result);
      } catch (err: any) {
        console.error('Error fetching electricity emission data:', err);
        setError('Không thể tải dữ liệu điện năng');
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
        <p className="text-slate-600">Chưa có dữ liệu điện năng</p>
      </div>
    );
  }

  // Transform API data to table format
  const tableData = data.map(item => ({
    month: `Tháng ${item.month}`,
    consumption: parseFloat(item.electricityAmount) || 0,
    unit: item.unit,
    emission_factor: parseFloat(item.efCo2PerKwh || '0') || 0,
    total_co2e: parseFloat(item.emissionCo2e || '0') || 0,
    source: item.dataSource || '',
  }));

  return (
    <div className="space-y-6">
      {/* Chart Section */}
      <ElectricityBarChart data={tableData} />

      {/* Table Section */}
      <ElectricityTable data={tableData} />
    </div>
  );
};

export default ElectricityEmissionTable;
