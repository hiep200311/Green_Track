import { scope3Data } from '@/mocks/scope3Data';
import { Scope3Table } from '@/components/emissions/tables/Scope3Table';

import { EmissionPieChart } from '@/components/emissions/charts/EmissionPieChart';
import { EmissionBreakdown } from '@/components/emissions/charts/EmissionBreakdown';

const Scope3EmissionTable = () => {
  // Show all data for Scope 3
  const filteredData = scope3Data;

  const categoryNames: Record<string, string> = {
    cat3_transport: 'Dịch vụ vận tải',
    cat4_external_use: 'Sử dụng sản phẩm bên ngoài',
    cat5_org_products: 'Sử dụng sản phẩm của tổ chức',
    cat6_other: 'Các nguồn khác',
  };

  const categoryColors: Record<string, string> = {
    cat3_transport: '#3b82f6', // blue-500
    cat4_external_use: '#10b981', // emerald-500
    cat5_org_products: '#f97316', // orange-500
    cat6_other: '#64748b', // slate-500
  };

  // Aggregate data for chart
  const aggregatedChartData = Object.values(
    filteredData.reduce(
      (acc, item) => {
        if (!acc[item.category]) {
          acc[item.category] = {
            name: categoryNames[item.category] || item.category,
            total_co2e: 0,
            color: categoryColors[item.category] || '#cbd5e1',
          };
        }
        acc[item.category].total_co2e += item.emission_value;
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
      <Scope3Table data={filteredData} />
    </div>
  );
};

export default Scope3EmissionTable;
