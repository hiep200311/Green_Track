import React from "react";
import { EmissionsTable } from "./EmissionsTable";
import { Methodology } from "./Methodology";
import { ReportInfo } from "./ReportInfo";
import { ScopeBreakdown } from "./ScopeBreakdown";

interface ReportDocumentProps {
  selectedYear: string;
  facilityName?: string | null;
}

export const ReportDocument = React.forwardRef<
  HTMLDivElement,
  ReportDocumentProps
>(({ selectedYear, facilityName }, ref) => {
  return (
    <div
      ref={ref}
      className="bg-white text-black p-8 md:p-12 max-w-[210mm] mx-auto min-h-[297mm] shadow-lg print:shadow-none print:w-full print:max-w-none print:p-0 print:m-0"
      style={{ fontFamily: "Arial, sans-serif" }}
    >
      <style type="text/css" media="print">
        {`
          @page { 
            size: A4; 
            margin: 20mm; 
          }
          body { 
            -webkit-print-color-adjust: exact; 
            print-color-adjust: exact;
            font-family: Arial, sans-serif;
          }
          .no-page-break {
            page-break-inside: avoid;
            break-inside: avoid;
          }
        `}
      </style>
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-green-600 pb-4 mb-8 no-page-break">
        <div className="flex items-center gap-2">
          {/* Replace icon with text for better PDF compatibility */}
          <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
            <span className="text-green-600 font-bold text-xl">🌿</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-green-800 uppercase tracking-wide">
              Green Track
            </h1>
            <p className="text-xs text-gray-500">
              Hệ thống quản lý & Báo cáo Khí nhà kính
            </p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-bold uppercase">
            {facilityName ? `Báo cáo: ${facilityName}` : "Báo cáo kiểm kê KNK"}
          </h2>
          <p className="text-sm text-gray-600">Năm báo cáo: {selectedYear}</p>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-8">
        <section className="no-page-break">
          <h3 className="text-lg font-bold border-l-4 border-green-600 pl-3 mb-4 uppercase">
            1. Thông tin chung
          </h3>
          <ReportInfo selectedYear={selectedYear} />
        </section>

        <section className="no-page-break">
          <h3 className="text-lg font-bold border-l-4 border-green-600 pl-3 mb-4 uppercase">
            2. Tổng hợp phát thải
          </h3>
          <EmissionsTable />
        </section>

        <section className="no-page-break">
          <h3 className="text-lg font-bold border-l-4 border-green-600 pl-3 mb-4 uppercase">
            3. Chi tiết theo phạm vi
          </h3>
          <ScopeBreakdown />
        </section>

        <section className="no-page-break">
          <h3 className="text-lg font-bold border-l-4 border-green-600 pl-3 mb-4 uppercase">
            4. Phương pháp luận
          </h3>
          <Methodology />
        </section>
      </div>

      {/* Footer */}
      <div className="mt-12 pt-4 border-t text-center text-xs text-gray-400 flex justify-between">
        <span>Được tạo bởi Green Track System</span>
        <span>Ngày xuất: {new Date().toLocaleDateString("vi-VN")}</span>
      </div>
    </div>
  );
});

ReportDocument.displayName = "ReportDocument";
