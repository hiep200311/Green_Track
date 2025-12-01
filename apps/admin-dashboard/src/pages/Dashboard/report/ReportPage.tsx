import { useState, useRef } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ReportDocument } from '@/components/report/ReportDocument';
import { CompanyReportView } from '@/components/report/views/CompanyReportView';
import { FacilityReportView } from '@/components/report/views/FacilityReportView';
import { HistoryReportView } from '@/components/report/views/HistoryReportView';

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
    console.log('Starting PDF export...');

    try {
      // Wait for element to fully render
      console.log('Waiting for element to render...');
      await new Promise((resolve) => setTimeout(resolve, 1000));

      console.log('Element dimensions:', {
        scrollWidth: element.scrollWidth,
        scrollHeight: element.scrollHeight,
        offsetWidth: element.offsetWidth,
        offsetHeight: element.offsetHeight,
        clientWidth: element.clientWidth,
        clientHeight: element.clientHeight,
      });

      console.log('Importing libraries...');
      // Dynamically import jsPDF and html2canvas
      const { default: jsPDF } = await import('jspdf');
      const html2canvas = (await import('html2canvas')).default;
      console.log('Libraries loaded successfully');

      console.log('Capturing element as canvas...');
      // Capture the element as canvas with improved settings
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: true,
        backgroundColor: '#ffffff',
        windowWidth: element.scrollWidth || 794,
        windowHeight: element.scrollHeight || 1123,
        onclone: () => {
          console.log('Document cloned for rendering');
        },
      });

      console.log('Canvas captured:', canvas.width, 'x', canvas.height);

      // Validate canvas dimensions
      if (
        !canvas.width ||
        !canvas.height ||
        canvas.width <= 0 ||
        canvas.height <= 0
      ) {
        throw new Error(
          `Canvas has invalid dimensions: ${canvas.width}x${canvas.height}`,
        );
      }

      // Calculate PDF dimensions
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Validate calculated dimensions
      if (!isFinite(imgHeight) || imgHeight <= 0) {
        throw new Error('Invalid image height calculation');
      }

      console.log('PDF dimensions:', { imgWidth, imgHeight, pageHeight });

      console.log('Creating PDF...');
      // Create PDF
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

      // Convert canvas to image data
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      console.log('Image data created, adding to PDF...');

      // Add first page
      pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);

      // Add more pages if content is longer than one page
      let heightLeft = imgHeight - pageHeight;
      let pageCount = 1;

      while (heightLeft > 0) {
        pdf.addPage();
        pageCount++;
        const position = -(pageHeight * (pageCount - 1));
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      console.log(`PDF created with ${pageCount} page(s)`);

      // Save PDF
      const fileName = `Bao_cao_kiem_ke_KNK_${selectedYear}.pdf`;
      pdf.save(fileName);
      console.log('PDF saved successfully:', fileName);

      setIsExporting(false);
    } catch (err: any) {
      console.error('PDF Export Error:', err);
      console.error('Error stack:', err.stack);
      setIsExporting(false);
      alert(
        `Có lỗi khi xuất PDF: ${
          err.message || 'Unknown error'
        }. Vui lòng kiểm tra console để biết thêm chi tiết.`,
      );
    }
  };

  const exportToDOCX = async () => {
    alert('Tính năng xuất báo cáo Word (.docx) đang được phát triển.');
  };

  const handleExport = (format: 'pdf' | 'docx') => {
    if (format === 'pdf') {
      exportToPDF();
    } else {
      exportToDOCX();
    }
  };

  return (
    <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Báo cáo & Kiểm kê</h1>
      </div>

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
        <ReportDocument ref={componentRef} selectedYear={selectedYear} />
      </div>
    </main>
  );
};

export default ReportPage;
