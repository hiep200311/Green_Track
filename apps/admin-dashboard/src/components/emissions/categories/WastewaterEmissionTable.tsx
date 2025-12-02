import { wastewaterData } from '@/mocks/wastewaterData';
import { EmissionPieChart } from '@/components/emissions/charts/EmissionPieChart';
import { EmissionBreakdown } from '@/components/emissions/charts/EmissionBreakdown';
import { WastewaterTable } from '@/components/emissions/tables/WastewaterTable';

const WastewaterEmissionTable = () => {
  const totalEmissions = wastewaterData.reduce(
    (sum, item) => sum + item.total_co2e,
    0,
  );

  return (
    <div className="space-y-6">
      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <EmissionPieChart
          data={wastewaterData}
          totalEmissions={totalEmissions}
        />
        <EmissionBreakdown
          data={wastewaterData}
          totalEmissions={totalEmissions}
        />
      </div>

      {/* Table Section */}
      <WastewaterTable data={wastewaterData} />
    </div>
  );
};

export default WastewaterEmissionTable;
