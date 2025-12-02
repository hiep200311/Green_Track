import { mobileData } from '@/mocks/mobileData';
import { EmissionPieChart } from '@/components/emissions/charts/EmissionPieChart';
import { EmissionBreakdown } from '@/components/emissions/charts/EmissionBreakdown';
import { MobileTable } from '@/components/emissions/tables/MobileTable';

const MobileEmissionTable = () => {
  const totalEmissions = mobileData.reduce(
    (sum, item) => sum + item.total_co2e,
    0,
  );

  return (
    <div className="space-y-6">
      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <EmissionPieChart data={mobileData} totalEmissions={totalEmissions} />
        <EmissionBreakdown data={mobileData} totalEmissions={totalEmissions} />
      </div>

      {/* Table Section */}
      <MobileTable data={mobileData} />
    </div>
  );
};

export default MobileEmissionTable;
