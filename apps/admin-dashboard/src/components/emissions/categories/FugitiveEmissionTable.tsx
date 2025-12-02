import { fugitiveData } from '@/mocks/fugitiveData';
import { EmissionPieChart } from '@/components/emissions/charts/EmissionPieChart';
import { EmissionBreakdown } from '@/components/emissions/charts/EmissionBreakdown';
import { FugitiveTable } from '@/components/emissions/tables/FugitiveTable';

const FugitiveEmissionTable = () => {
  const totalEmissions = fugitiveData.reduce(
    (sum, item) => sum + item.total_co2e,
    0,
  );

  return (
    <div className="space-y-6">
      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <EmissionPieChart data={fugitiveData} totalEmissions={totalEmissions} />
        <EmissionBreakdown
          data={fugitiveData}
          totalEmissions={totalEmissions}
        />
      </div>

      {/* Table Section */}
      <FugitiveTable data={fugitiveData} />
    </div>
  );
};

export default FugitiveEmissionTable;
