import React from 'react';
import { initialReportData } from './reportData';
import { ReportTitlePage } from './sections/ReportTitlePage';
import { ReportTableOfContents } from './sections/ReportTableOfContents';
import { ReportSection1 } from './sections/ReportSection1';
import { ReportSection2 } from './sections/ReportSection2';
import { ReportSection3 } from './sections/ReportSection3';
import { ReportSection4 } from './sections/ReportSection4';
import { ReportFooter } from './sections/ReportFooter';

interface ReportDocumentProps {
  selectedYear: string;
  facilityName?: string | null;
}

export const ReportDocument = React.forwardRef<
  HTMLDivElement,
  ReportDocumentProps
>(({ selectedYear, facilityName }, ref) => {
  const data = initialReportData;
  const currentFacilityName = facilityName || data.facilityInfo.name;

  return (
    <div
      ref={ref}
      className="bg-white text-black p-8 md:p-12 w-full mx-auto shadow-lg print:shadow-none print:w-full print:max-w-none print:p-0 print:m-0"
      style={{ fontFamily: 'Times New Roman, serif', lineHeight: '1.5' }}
    >
      <style type="text/css" media="print">
        {`
          @page { 
            size: A4; 
            margin: 20mm 20mm 20mm 20mm; 
          }
          body { 
            -webkit-print-color-adjust: exact; 
            print-color-adjust: exact;
            font-family: "Times New Roman", serif;
          }
          .no-page-break {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .page-break {
            page-break-before: always;
          }
          h1, h2, h3, h4 {
            font-weight: bold;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 1rem;
          }
          th, td {
            border: 1px solid #000;
            padding: 6px;
            text-align: left;
            font-size: 14px;
          }
          th {
            background-color: #f0f0f0;
            text-align: center;
          }
        `}
      </style>

      {/* Title Page */}
      <ReportTitlePage
        selectedYear={selectedYear}
        facilityName={currentFacilityName}
      />

      <div className="page-break"></div>

      {/* Table of Contents */}
      <ReportTableOfContents />

      <div className="page-break"></div>

      {/* Section 1 */}
      <ReportSection1 data={data.facilityInfo} />

      {/* Section 2 */}
      <ReportSection2 data={data} />

      <div className="page-break"></div>

      {/* Section 3 */}
      <ReportSection3 data={data.inventoryResults} />

      {/* Section 4 */}
      <ReportSection4 selectedYear={selectedYear} />

      {/* Footer */}
      <ReportFooter data={data.facilityInfo} />
    </div>
  );
});

ReportDocument.displayName = 'ReportDocument';
