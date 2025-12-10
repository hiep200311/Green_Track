import React from 'react';
import { ReportActions } from '@/components/report/ReportActions';
import { ReportDocument } from '@/components/report/ReportDocument';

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
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Actions Bar */}
      <div>
        <ReportActions
          selectedYear={selectedYear}
          setSelectedYear={setSelectedYear}
          onExport={onExport}
          onSave={onSave}
          isExporting={isExporting}
        />
      </div>

      {/* Document View Container */}
      {/* Providing a gray background to simulate a desk/preview area */}
      <div className="bg-slate-100/50 p-4 md:p-8 rounded-xl border border-slate-200/60 shadow-inner flex justify-center min-h-[calc(100vh-200px)] overflow-x-auto">
        {/* The simulated paper document - constrained to A4 width (approx 210mm ~ 794px at 96dpi) */}
        <div className="w-full max-w-[794px] shrink-0">
          <ReportDocument selectedYear={selectedYear} />
        </div>
      </div>
    </div>
  );
};
