import { electricityData } from '@/mocks/electricityData';
import { ElectricityBarChart } from '@/components/emissions/charts/ElectricityBarChart';
import { ElectricityTable } from '@/components/emissions/tables/ElectricityTable';

const ElectricityEmissionTable = () => {
  return (
    <div className="space-y-6">
      {/* Chart Section */}
      <ElectricityBarChart data={electricityData} />

      {/* Table Section */}
      <ElectricityTable data={electricityData} />
    </div>
  );
};

export default ElectricityEmissionTable;
