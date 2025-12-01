import { stationaryData } from '@/mocks/stationaryData';
import { EmissionPieChart } from '@/components/emissions/charts/EmissionPieChart';
import { EmissionBreakdown } from '@/components/emissions/charts/EmissionBreakdown';
import { StationaryTable } from '@/components/emissions/tables/StationaryTable';

const StationaryEmissionTable = () => {
  // Calculate total emissions for percentage calculation
  const totalEmissions = stationaryData.reduce(
    (sum, item) => sum + item.total_co2e,
    0,
  );

  return (
    <div className="space-y-6">
      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <EmissionPieChart data={stationaryData} totalEmissions={totalEmissions} />
        <EmissionBreakdown data={stationaryData} totalEmissions={totalEmissions} />
      </div>

      {/* Table Section */}
      <StationaryTable data={stationaryData} />
    </div>
  );
};

export default StationaryEmissionTable;
