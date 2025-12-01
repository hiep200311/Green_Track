import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { ReportActions } from '@/components/report/ReportActions';
import { ReportInfo } from '@/components/report/ReportInfo';
import { EmissionsTable } from '@/components/report/EmissionsTable';
import { ScopeBreakdown } from '@/components/report/ScopeBreakdown';

interface CompanyReportViewProps {
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  isExporting: boolean;
  onExport: (format: 'pdf' | 'docx') => void;
}

export const CompanyReportView: React.FC<CompanyReportViewProps> = ({
  selectedYear,
  setSelectedYear,
  isExporting,
  onExport,
}) => {
  return (
    <div className="space-y-8">
      {/* Report Actions */}
      <ReportActions
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        onExport={onExport}
        isExporting={isExporting}
      />

      {/* Section 1: Facility Info */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold uppercase text-primary">
          1. Thông tin cơ sở thực hiện kiểm kê
        </h2>
        <ReportInfo selectedYear={selectedYear} />
      </div>

      {/* Section 2: Activity Data */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold uppercase text-primary">
          2. Thông tin hoạt động & Số liệu
        </h2>
        <Card>
          <CardHeader>
            <CardTitle>Tổng quan hoạt động sản xuất kinh doanh</CardTitle>
            <CardDescription>
              Thông tin về ranh giới, cơ sở hạ tầng và các nguồn phát thải.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="font-semibold mb-2 text-base">
                  2.1. Ranh giới hoạt động
                </h3>
                <p className="text-sm text-muted-foreground text-justify">
                  Báo cáo bao gồm toàn bộ các hoạt động sản xuất, kinh doanh tại
                  trụ sở chính và các chi nhánh nhà máy trực thuộc Công ty Cổ
                  phần Green Track Việt Nam. Các nguồn phát thải được xác định
                  trong phạm vi kiểm soát hoạt động và tài chính của công ty.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2 text-base">
                  2.2. Cơ sở hạ tầng chính
                </h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>Văn phòng điều hành trung tâm (Hà Nội)</li>
                  <li>Nhà máy sản xuất A (KCN Thăng Long)</li>
                  <li>Nhà máy sản xuất B (Bình Dương)</li>
                  <li>Hệ thống kho bãi và logistics</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Section 3: Inventory Results */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold uppercase text-primary">
          3. Kết quả kiểm kê khí nhà kính
        </h2>
        <EmissionsTable />
        <ScopeBreakdown />
      </div>
    </div>
  );
};
