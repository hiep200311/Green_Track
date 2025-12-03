import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface ReportSection4Props {
  selectedYear: string;
}

export const ReportSection4: React.FC<ReportSection4Props> = ({
  selectedYear,
}) => {
  return (
    <section className="mb-8 font-sans">
      <h3 className="text-lg font-bold uppercase mb-4 text-slate-800">
        4. TÀI LIỆU THAM KHẢO
      </h3>
      <Card className="border-none shadow-none bg-transparent">
        <CardContent className="px-0 py-4">
          <ul className="list-decimal pl-5 space-y-3 text-sm text-slate-600 marker:text-slate-500 marker:font-medium">
            <li className="pl-2">
              <span className="font-medium text-slate-900">
                Tiêu chuẩn ISO 14064-1:2018
              </span>{' '}
              - Phần 1: Quy định kỹ thuật và hướng dẫn để định lượng và báo cáo
              các phát thải và loại bỏ khí nhà kính ở cấp độ tổ chức.
            </li>
            <li className="pl-2">
              <span className="font-medium text-slate-900">
                GHG Protocol Corporate Accounting and Reporting Standard
              </span>
              .
            </li>
            <li className="pl-2">
              <span className="font-medium text-slate-900">
                Quyết định số 2626/QĐ-BTNMT
              </span>{' '}
              ngày 10/10/2022 của Bộ Tài nguyên và Môi trường về việc công bố
              danh mục hệ số phát thải phục vụ kiểm kê khí nhà kính.
            </li>
            <li className="pl-2">
              Các tài liệu, hồ sơ hoạt động của Công ty năm{' '}
              <span className="font-medium text-slate-900">{selectedYear}</span>
              .
            </li>
          </ul>
        </CardContent>
      </Card>
    </section>
  );
};
