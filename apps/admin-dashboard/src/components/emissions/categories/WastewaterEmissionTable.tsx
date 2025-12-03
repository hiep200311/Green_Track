import { wastewaterData } from '@/mocks/wastewaterData';

import { WastewaterTable } from '@/components/emissions/tables/WastewaterTable';

import { WastewaterBarChart } from '@/components/emissions/charts/WastewaterBarChart';

const WastewaterEmissionTable = () => {
  return (
    <div className="space-y-6">
      {/* Chart Section */}
      <WastewaterBarChart data={wastewaterData} />

      {/* Table Section */}
      <WastewaterTable data={wastewaterData} />
    </div>
  );
};

export default WastewaterEmissionTable;
