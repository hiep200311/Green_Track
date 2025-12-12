import React, { useMemo } from 'react';
import { createSampleInput, calculateEmissions } from '@/lib/standardReport';
import { ReportTitlePage } from './sections/ReportTitlePage';
import { StandardReportTableOfContents } from './standard/StandardReportTableOfContents';
import { StandardReportSection1 } from './standard/StandardReportSection1';
import { StandardReportSection2 } from './standard/StandardReportSection2';
import { StandardReportSection3 } from './standard/StandardReportSection3';
import { StandardReportSection4 } from './standard/StandardReportSection4';
import { StandardReportReferences } from './standard/StandardReportReferences';
import { ReportFooter } from './sections/ReportFooter';

interface Props {
  selectedYear: string;
}

export const StandardReportDocument = React.forwardRef<HTMLDivElement, Props>(
  ({ selectedYear }, ref) => {
    const input = useMemo(() => {
      const data = createSampleInput();
      data.thong_tin_chung.nam_bao_cao = selectedYear;
      return data;
    }, [selectedYear]);

    const results = useMemo(() => calculateEmissions(input), [input]);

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

        <ReportTitlePage
          selectedYear={selectedYear}
          facilityName={input.thong_tin_chung.ten_cong_ty}
        />

        <div className="page-break"></div>

        <StandardReportTableOfContents />

        <div className="page-break"></div>

        <StandardReportSection1 data={input.thong_tin_chung} />
        <StandardReportSection2 data={input.thong_tin_chung} />

        <div className="page-break"></div>

        <StandardReportSection3 input={input} results={results} />
        <StandardReportSection4 input={input} results={results} />

        <StandardReportReferences
          selectedYear={input.thong_tin_chung.nam_bao_cao}
        />

        <ReportFooter
          data={{
            name: input.thong_tin_chung.ten_cong_ty,
            address: input.thong_tin_chung.dia_chi,
            taxCode: input.thong_tin_chung.ma_so_thue,
            field: input.thong_tin_chung.nganh_nghe,
            representative: input.thong_tin_chung.nguoi_dai_dien,
            contact: '',
          }}
        />
      </div>
    );
  },
);

StandardReportDocument.displayName = 'StandardReportDocument';
