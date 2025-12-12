import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { ElectricityBarChart } from '@/components/emissions/charts/ElectricityBarChart';
import { ElectricityTable } from '@/components/emissions/tables/ElectricityTable';
import { EmissionPieChart } from '@/components/emissions/charts/EmissionPieChart';
import { EmissionBreakdown } from '@/components/emissions/charts/EmissionBreakdown';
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
        if (!reportId) {
          setError('Không có ID báo cáo');
          setData([]);
          return;
        }
        const result = await getElectricityEmissionByReport(reportId);
        setData(result || []);
      } catch (err: any) {
        console.error('Error fetching electricity emission data:', err);
        setError(err?.message || 'Không thể tải dữ liệu điện năng');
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
        <p className="text-slate-600">Chưa có dữ liệu điện năng</p>
      </div>
    );
  }

  // Transform API data to table format
  const tableData = data.map(item => {
    const monthLabel = item.month 
      ? `Tháng ${String(item.month).padStart(2, '0')}`
      : 'Không xác định';
    
    return {
      month: monthLabel,
      consumption: parseFloat(String(item.electricityAmount || '0')) || 0,
      emission_factor: parseFloat(String(item.efCo2PerKwh || '0')) || 0,
      total_co2e: parseFloat(String(item.emissionCo2e || '0')) || 0,
    };
  });

  // Calculate total emissions for charts
  const totalEmissions = tableData.reduce((sum, item) => sum + item.total_co2e, 0);
  const breakdownData = data.map((item, index) => ({
    name: `Tháng ${String(item.month || index + 1).padStart(2, '0')}`,
    total_co2e: parseFloat(String(item.emissionCo2e || '0')) || 0,
    color: '#8b5cf6',
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie Chart */}
        <EmissionPieChart 
          data={breakdownData.length > 0 ? breakdownData : [{ name: 'Chưa có dữ liệu', total_co2e: 0, color: '#e2e8f0' }]} 
          totalEmissions={totalEmissions} 
        />
        
        {/* Breakdown Table */}
        <EmissionBreakdown 
          data={breakdownData} 
          totalEmissions={totalEmissions > 0 ? totalEmissions : 1} 
        />
      </div>

      {/* Chart Section */}
      <ElectricityBarChart data={tableData} />

      {/* Table Section */}
      <ElectricityTable data={tableData} />
    </div>
  );
};

export default ElectricityEmissionTable;
