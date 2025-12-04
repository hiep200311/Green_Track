import { useState, useRef } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StandardReportDocument } from '@/components/report/StandardReportDocument';
import { CompanyReportView } from '@/components/report/views/CompanyReportView';
import { FacilityReportView } from '@/components/report/views/FacilityReportView';
import { HistoryReportView } from '@/components/report/views/HistoryReportView';
import { PageHeader } from '@/components/layout/PageHeader';
import { FileText } from 'lucide-react';

const ReportPage = () => {
  const [selectedYear, setSelectedYear] = useState<string>(
    new Date().getFullYear().toString(),
  );
  const [isExporting, setIsExporting] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState<string | null>(null);
  const componentRef = useRef<HTMLDivElement>(null);

  const exportToPDF = async () => {
    const element = componentRef.current;
    if (!element) {
      console.error('Element ref is null');
      alert('Không tìm thấy nội dung báo cáo. Vui lòng thử lại.');
      return;
    }

    setIsExporting(true);
    console.log('Starting PDF export via Puppeteer service...');

    try {
      // 1. Get styles
      // We'll try to extract current styles, but also include Tailwind CDN as a fallback/base
      let styles = '';
      try {
        Array.from(document.styleSheets).forEach((sheet) => {
          try {
            if (sheet.cssRules) {
              Array.from(sheet.cssRules).forEach((rule) => {
                styles += rule.cssText;
              });
            }
          } catch (e) {
            // Access to stylesheet might be denied (CORS)
            console.warn('Cannot access stylesheet rules:', e);
          }
        });
      } catch (e) {
        console.warn('Error collecting styles:', e);
      }

      // 2. Construct HTML payload
      // We wrap the content in a complete HTML structure
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <script src="https://cdn.tailwindcss.com"></script>
            <style>
              /* Base styles from current page */
              ${styles}
              
              /* Print overrides */
              @page {
                size: A4;
                margin: 20mm;
              }
              body {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
                background-color: white;
              }
              /* Ensure text is black for better readability if needed, or keep original */
            </style>
          </head>
          <body>
            <div class="p-4">
              ${element.innerHTML}
            </div>
          </body>
        </html>
      `;

      // 3. Send to PDF Service
      const response = await fetch('http://localhost:3001/api/export-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ html: htmlContent }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error: ${response.status} - ${errorText}`);
      }

      // 4. Download the blob
      const blob = await response.blob();
      const { saveAs } = await import('file-saver');
      const fileName = `Bao_cao_kiem_ke_KNK_${selectedYear}.pdf`;
      saveAs(blob, fileName);

      console.log('PDF saved successfully:', fileName);
      alert('Xuất PDF thành công!');
    } catch (err: any) {
      console.error('PDF Export Error:', err);
      alert(
        `Có lỗi khi xuất PDF: ${
          err.message || 'Unknown error'
        }. \n\nVui lòng đảm bảo bạn đã chạy server PDF Service (npm start trong apps/pdf-service).`,
      );
    } finally {
      setIsExporting(false);
    }
  };

  const exportToWord = async () => {
    const element = componentRef.current;
    if (!element) {
      console.error('Element ref is null');
      alert('Không tìm thấy nội dung báo cáo. Vui lòng thử lại.');
      return;
    }

    setIsExporting(true);
    console.log('Starting Word export...');

    try {
      const { asBlob } = await import('html-docx-js-typescript');
      const { saveAs } = await import('file-saver');

      // Get styles
      let styles = '';
      try {
        Array.from(document.styleSheets).forEach((sheet) => {
          try {
            if (sheet.cssRules) {
              Array.from(sheet.cssRules).forEach((rule) => {
                styles += rule.cssText;
              });
            }
          } catch (e) {}
        });
      } catch (e) {}

      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <style>
              ${styles}
              body { font-family: 'Times New Roman', serif; font-size: 12pt; }
              table { width: 100%; border-collapse: collapse; }
              td, th { border: 1px solid black; padding: 5px; }
            </style>
          </head>
          <body>
            ${element.innerHTML}
          </body>
        </html>
      `;

      const blob = await asBlob(htmlContent, {
        orientation: 'portrait',
        margins: { top: 720, right: 720, bottom: 720, left: 1080 },
      });

      const fileName = `Bao_cao_kiem_ke_KNK_${selectedYear}.docx`;
      saveAs(blob as Blob, fileName);

      alert('Xuất Word thành công!');
    } catch (err: any) {
      console.error('Word Export Error:', err);
      alert(`Có lỗi khi xuất Word: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExport = (format: 'pdf' | 'docx') => {
    if (format === 'pdf') {
      exportToPDF();
    } else {
      exportToWord();
    }
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto min-h-screen bg-slate-50/50 font-sans text-slate-900">
      <PageHeader
        title="Báo cáo & Kiểm kê"
        description="Tạo và quản lý các báo cáo phát thải"
        icon={FileText}
        iconClassName="bg-blue-600 shadow-blue-600/20"
      />

      <Tabs defaultValue="company" className="space-y-4">
        <div className="flex items-center">
          <TabsList>
            <TabsTrigger value="company">Toàn doanh nghiệp</TabsTrigger>
            <TabsTrigger value="facility">Theo cơ sở</TabsTrigger>
            <TabsTrigger value="history">Lịch sử báo cáo</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="company">
          <CompanyReportView
            selectedYear={selectedYear}
            setSelectedYear={setSelectedYear}
            isExporting={isExporting}
            onExport={handleExport}
          />
        </TabsContent>

        <TabsContent value="facility">
          <FacilityReportView
            selectedYear={selectedYear}
            setSelectedYear={setSelectedYear}
            selectedFacility={selectedFacility}
            setSelectedFacility={setSelectedFacility}
            isExporting={isExporting}
            onExport={handleExport}
          />
        </TabsContent>

        <TabsContent value="history">
          <HistoryReportView />
        </TabsContent>
      </Tabs>

      {/* Hidden print component - positioned off-screen for html2canvas */}
      <div
        style={{
          position: 'fixed',
          left: '-10000px',
          top: 0,
          width: '794px', // A4 width in pixels (210mm at 96 DPI)
          minHeight: '1123px', // A4 height in pixels (297mm at 96 DPI)
          backgroundColor: '#ffffff',
          pointerEvents: 'none',
          zIndex: -9999,
          overflow: 'visible',
        }}
      >
        <StandardReportDocument
          ref={componentRef}
          selectedYear={selectedYear}
        />
      </div>
    </div>
  );
};

export default ReportPage;
