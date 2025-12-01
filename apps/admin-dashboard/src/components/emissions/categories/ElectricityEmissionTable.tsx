import { electricityData } from '@/mocks/electricityData';
import { EmissionPieChart } from '@/components/emissions/charts/EmissionPieChart';
import { EmissionBreakdown } from '@/components/emissions/charts/EmissionBreakdown';
import { ElectricityTable } from '@/components/emissions/tables/ElectricityTable';

const ElectricityEmissionTable = () => {
  const totalEmissions = electricityData.reduce(
    (sum, item) => sum + item.total_co2e,
    0,
  );

  return (
    <div className="space-y-6">
      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <EmissionPieChart
          data={electricityData}
          totalEmissions={totalEmissions}
        />
        <EmissionBreakdown
          data={electricityData}
          totalEmissions={totalEmissions}
        />
      </div>

      {/* Table Section */}
      <ElectricityTable data={electricityData} />
    </div>
  );
};

export default ElectricityEmissionTable;
