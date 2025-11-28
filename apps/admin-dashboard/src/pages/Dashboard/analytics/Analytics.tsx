import { AnalyticsHeader } from "../../../components/analytics/AnalyticsHeader";
import { KPICards } from "../../../components/analytics/KPICards";
import { EmissionTrendsChart } from "../../../components/analytics/EmissionTrendsChart";
import { SourceBreakdownChart } from "../../../components/analytics/SourceBreakdownChart";
import { DetailedAnalysis } from "../../../components/analytics/DetailedAnalysis";

const Analytics = () => {
  return (
    <main className="flex flex-col gap-8 p-6 bg-slate-50/50 min-h-screen font-sans">
      {/* Header Section */}
      <AnalyticsHeader />

      {/* KPI Cards Row */}
      <KPICards />

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-7">
        {/* Main Area Chart */}
        <EmissionTrendsChart />

        {/* Donut Chart */}
        <SourceBreakdownChart />
      </div>

      {/* Detailed Analysis Section */}
      <DetailedAnalysis />
    </main>
  );
};

export default Analytics;
