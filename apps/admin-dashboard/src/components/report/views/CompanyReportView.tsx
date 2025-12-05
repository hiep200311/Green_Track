import React from 'react';
import { ReportActions } from '@/components/report/ReportActions';
import { mockReportData } from '@/mocks/reportData';
import { ReportSection1 } from '../sections/ReportSection1';
import { ReportSection2 } from '../sections/ReportSection2';
import { ReportSection3 } from '../sections/ReportSection3';
import { ReportSection4 } from '../sections/ReportSection4';

interface CompanyReportViewProps {
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  isExporting: boolean;
  onExport: (format: 'pdf' | 'docx' | 'google-docs') => void;
  onSave: () => void;
}

export const CompanyReportView: React.FC<CompanyReportViewProps> = ({
  selectedYear,
  setSelectedYear,
  isExporting,
  onExport,
  onSave,
}) => {
  const data = mockReportData;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Report Actions */}
      <ReportActions
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        onExport={onExport}
        onSave={onSave}
        isExporting={isExporting}
      />

      {/* Section 1: Facility Info */}
      <ReportSection1 data={data.facilityInfo} />

      {/* Section 2: Activity Data */}
      <ReportSection2 data={data} />

      {/* Section 3: Inventory Results */}
      <ReportSection3 data={data.inventoryResults} />

      {/* Section 4: References */}
      <ReportSection4 selectedYear={selectedYear} />
    </div>
  );
};
