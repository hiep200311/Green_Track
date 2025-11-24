import { useState, useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReportActions } from "@/components/report/ReportActions";
import { ReportInfo } from "@/components/report/ReportInfo";
import { EmissionsTable } from "@/components/report/EmissionsTable";
import { ScopeBreakdown } from "@/components/report/ScopeBreakdown";
import { Methodology } from "@/components/report/Methodology";
import { Button } from "@/components/ui/button";
import { FileText, Download, Printer } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useReactToPrint } from "react-to-print";
import { ReportDocument } from "@/components/report/ReportDocument";

const ReportPage = () => {
  const [selectedYear, setSelectedYear] = useState<string>(
    new Date().getFullYear().toString()
  );
  const [isExporting, setIsExporting] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState<string | null>(null);

  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    // @ts-ignore
    content: () => componentRef.current,
    documentTitle: `Bao_cao_kiem_ke_KNK_${selectedYear}`,
    onBeforeGetContent: () => {
      setIsExporting(true);
    },
    onAfterPrint: () => {
      setIsExporting(false);
    },
    onPrintError: () => {
      setIsExporting(false);
    },
  });

  const handleDownload = async () => {
    const element = componentRef.current;
    if (!element) {
      console.error("Element ref is null");
      alert("Không tìm thấy nội dung báo cáo. Vui lòng thử lại.");
      return;
    }

    setIsExporting(true);
    console.log("Starting PDF export...");

    try {
      // Wait for element to fully render
      console.log("Waiting for element to render...");
      await new Promise((resolve) => setTimeout(resolve, 1000));

      console.log("Element dimensions:", {
        scrollWidth: element.scrollWidth,
        scrollHeight: element.scrollHeight,
        offsetWidth: element.offsetWidth,
        offsetHeight: element.offsetHeight,
        clientWidth: element.clientWidth,
        clientHeight: element.clientHeight,
      });

      console.log("Importing libraries...");
      // Dynamically import jsPDF and html2canvas
      const { default: jsPDF } = await import("jspdf");
      const html2canvas = (await import("html2canvas")).default;
      console.log("Libraries loaded successfully");

      console.log("Capturing element as canvas...");
      // Capture the element as canvas with improved settings
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: true,
        backgroundColor: "#ffffff",
        windowWidth: element.scrollWidth || 794,
        windowHeight: element.scrollHeight || 1123,
        onclone: () => {
          console.log("Document cloned for rendering");
        },
      });

      console.log("Canvas captured:", canvas.width, "x", canvas.height);

      // Validate canvas dimensions
      if (
        !canvas.width ||
        !canvas.height ||
        canvas.width <= 0 ||
        canvas.height <= 0
      ) {
        throw new Error(
          `Canvas has invalid dimensions: ${canvas.width}x${canvas.height}`
        );
      }

      // Calculate PDF dimensions
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Validate calculated dimensions
      if (!isFinite(imgHeight) || imgHeight <= 0) {
        throw new Error("Invalid image height calculation");
      }

      console.log("PDF dimensions:", { imgWidth, imgHeight, pageHeight });

      console.log("Creating PDF...");
      // Create PDF
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      // Convert canvas to image data
      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      console.log("Image data created, adding to PDF...");

      // Add first page
      pdf.addImage(imgData, "JPEG", 0, 0, imgWidth, imgHeight);

      // Add more pages if content is longer than one page
      let heightLeft = imgHeight - pageHeight;
      let pageCount = 1;

      while (heightLeft > 0) {
        pdf.addPage();
        pageCount++;
        const position = -(pageHeight * (pageCount - 1));
        pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      console.log(`PDF created with ${pageCount} page(s)`);

      // Save PDF
      const fileName = `Bao_cao_kiem_ke_KNK_${selectedYear}.pdf`;
      pdf.save(fileName);
      console.log("PDF saved successfully:", fileName);

      setIsExporting(false);
    } catch (err: any) {
      console.error("PDF Export Error:", err);
      console.error("Error stack:", err.stack);
      setIsExporting(false);
      alert(
        `Có lỗi khi xuất PDF: ${
          err.message || "Unknown error"
        }. Vui lòng kiểm tra console để biết thêm chi tiết.`
      );
    }
  };

  const handlePreview = (facilityName?: string) => {
    setSelectedFacility(facilityName || null);
    setIsPreviewOpen(true);
  };

  const handleExport = () => {
    handleDownload();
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

        <TabsContent value="company" className="space-y-6">
          {/* Report Actions */}
          <ReportActions
            selectedYear={selectedYear}
            setSelectedYear={setSelectedYear}
            onExport={handleExport}
            onPreview={handlePreview}
            isExporting={isExporting}
          />

          {/* General Info and Mandatory Details */}
          <ReportInfo selectedYear={selectedYear} />

          {/* GHG Emissions Summary Section */}
          <EmissionsTable />

          {/* Detailed Scope Breakdown */}
          <ScopeBreakdown />

          {/* Methodology and Standards */}
          <Methodology />
        </TabsContent>

        <TabsContent value="facility">
          <Card>
            <CardHeader>
              <CardTitle>Báo cáo cấp Cơ sở</CardTitle>
              <CardDescription>
                Chọn cơ sở để xem báo cáo chi tiết.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[
                  "Nhà máy A (Hà Nội)",
                  "Nhà máy B (Bình Dương)",
                  "Văn phòng Chính",
                ].map((facility, index) => (
                  <Card
                    key={index}
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">{facility}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground pb-4">
                      <div className="flex justify-between mb-2">
                        <span>Phát thải năm nay:</span>
                        <span className="font-medium text-foreground">
                          {(Math.random() * 500).toFixed(2)} tCO₂e
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Trạng thái:</span>
                        <span className="text-green-600 font-medium">
                          Đang hoạt động
                        </span>
                      </div>
                    </CardContent>
                    <div className="px-6 pb-4 pt-0">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full gap-2"
                        onClick={() => handlePreview(facility)}
                      >
                        <FileText className="h-3.5 w-3.5" /> Xem báo cáo
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Lịch sử xuất báo cáo</CardTitle>
              <CardDescription>
                Danh sách các báo cáo đã được tạo và tải xuống gần đây.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-muted rounded">
                        <FileText className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">
                          Báo cáo kiểm kê khí nhà kính 202{4 - i}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Được tạo bởi Admin vào {10 + i}/05/2024
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-[90vw] w-full h-[90vh] flex flex-col p-0 gap-0">
          <DialogHeader className="p-6 border-b">
            <DialogTitle>Xem trước báo cáo năm {selectedYear}</DialogTitle>
            <DialogDescription>
              Kiểm tra lại nội dung trước khi xuất bản chính thức.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto bg-gray-100 p-4 md:p-8">
            <ReportDocument
              selectedYear={selectedYear}
              facilityName={selectedFacility}
            />
          </div>

          <div className="flex justify-end gap-2 p-4 border-t bg-background">
            <Button variant="outline" onClick={() => setIsPreviewOpen(false)}>
              Đóng
            </Button>
            <Button
              variant="outline"
              onClick={handlePrint}
              disabled={isExporting}
              className="gap-2"
            >
              <Printer className="h-4 w-4" />
              In báo cáo
            </Button>
            <Button
              onClick={handleDownload}
              disabled={isExporting}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              {isExporting ? "Đang xử lý..." : "Tải xuống PDF"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Hidden print component - positioned off-screen for html2canvas */}
      <div
        style={{
          position: "fixed",
          left: "-10000px",
          top: 0,
          width: "794px", // A4 width in pixels (210mm at 96 DPI)
          minHeight: "1123px", // A4 height in pixels (297mm at 96 DPI)
          backgroundColor: "#ffffff",
          pointerEvents: "none",
          zIndex: -9999,
          overflow: "visible",
        }}
      >
        <ReportDocument
          ref={componentRef}
          selectedYear={selectedYear}
          facilityName={selectedFacility}
        />
      </div>
    </main>
  );
};

export default ReportPage;
