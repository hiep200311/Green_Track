import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Scope3Table } from '@/components/emissions/tables/Scope3Table';
import { EmissionPieChart } from '@/components/emissions/charts/EmissionPieChart';
import { EmissionBreakdown } from '@/components/emissions/charts/EmissionBreakdown';
import { getScope3IndirectEmissionByReport, Scope3IndirectEmissionData } from '@/services/emission-detail.service';

interface Scope3EmissionTableProps {
  reportId: string;
}

const Scope3EmissionTable = ({ reportId }: Scope3EmissionTableProps) => {
  const [data, setData] = useState<Scope3IndirectEmissionData[]>([]);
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
        const result = await getScope3IndirectEmissionByReport(reportId);
        setData(result || []);
      } catch (err: any) {
        console.error('Error fetching scope3 indirect emission data:', err);
        setError(err?.message || 'Không thể tải dữ liệu phát thải gián tiếp Scope 3');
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
        <p className="text-slate-600">Chưa có dữ liệu phát thải gián tiếp Scope 3</p>
      </div>
    );
  }

  // Transform API data to table format (keep original structure as Scope3Data)
  const tableData = data.map(item => ({
    id: parseInt(item.id) || 0,
    category: item.category.toLowerCase() as any, // Convert CAT3_TRANSPORT -> cat3_transport
    item_name: item.itemName,
    emission_value: parseFloat(item.emissionValue) || 0,
    unit: item.unit,
  }));

  const categoryNames: Record<string, string> = {
    CAT3_TRANSPORT: 'Dịch vụ vận tải',
    CAT4_EXTERNAL_USE: 'Sử dụng sản phẩm bên ngoài',
    CAT5_ORG_PRODUCTS: 'Sử dụng sản phẩm của tổ chức',
    CAT6_OTHER: 'Các nguồn khác',
    cat3_transport: 'Dịch vụ vận tải',
    cat4_external_use: 'Sử dụng sản phẩm bên ngoài',
    cat5_org_products: 'Sử dụng sản phẩm của tổ chức',
    cat6_other: 'Các nguồn khác',
  };

  const categoryColors: Record<string, string> = {
    CAT3_TRANSPORT: '#3b82f6', // blue-500
    CAT4_EXTERNAL_USE: '#10b981', // emerald-500
    CAT5_ORG_PRODUCTS: '#f97316', // orange-500
    CAT6_OTHER: '#64748b', // slate-500
    cat3_transport: '#3b82f6',
    cat4_external_use: '#10b981',
    cat5_org_products: '#f97316',
    cat6_other: '#64748b',
  };

  // Aggregate data for chart by category
  const aggregatedChartData = Object.values(
    data.reduce(
      (acc, item) => {
        if (!acc[item.category]) {
          acc[item.category] = {
            name: categoryNames[item.category] || item.categoryLabel || item.category,
            total_co2e: 0,
            color: categoryColors[item.category] || '#cbd5e1',
          };
        }
        acc[item.category].total_co2e += parseFloat(item.emissionValue) || 0;
        return acc;
      },
      {} as Record<string, { name: string; total_co2e: number; color: string }>,
    ),
  );

  const totalEmissions = aggregatedChartData.reduce(
    (sum, item) => sum + item.total_co2e,
    0,
  );

  return (
    <div className="space-y-6">
      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <EmissionPieChart
          data={aggregatedChartData}
          totalEmissions={totalEmissions}
        />
        <EmissionBreakdown
          data={aggregatedChartData}
          totalEmissions={totalEmissions}
        />
      </div>

      {/* Table Section */}
      <Scope3Table data={tableData} />
    </div>
  );
};

export default Scope3EmissionTable;
