import { wastewaterData } from '@/mocks/wastewaterData';
import { EmissionSummaryCards } from '@/components/emissions/EmissionSummaryCards';
import { WastewaterTable } from '@/components/emissions/tables/WastewaterTable';

const WastewaterEmissionTable = () => {
  return (
    <div className="space-y-6">
      {/* Summary Section */}
      <EmissionSummaryCards data={wastewaterData} />

      {/* Table Section */}
      <WastewaterTable data={wastewaterData} />
    </div>
  );
};

export default WastewaterEmissionTable;
