import React from 'react';

interface ReportSection4Props {
  selectedYear: string;
}

export const ReportSection4: React.FC<ReportSection4Props> = ({
  selectedYear,
}) => {
  return (
    <section className="mb-8 no-page-break">
      <h3 className="text-lg font-bold uppercase mb-4">
        4. TÀI LIỆU THAM KHẢO
      </h3>
      <ul className="list-decimal pl-6 space-y-2">
        <li>
          Tiêu chuẩn ISO 14064-1:2018 - Phần 1: Quy định kỹ thuật và hướng dẫn
          để định lượng và báo cáo các phát thải và loại bỏ khí nhà kính ở cấp
          độ tổ chức.
        </li>
        <li>GHG Protocol Corporate Accounting and Reporting Standard.</li>
        <li>
          Quyết định số 2626/QĐ-BTNMT ngày 10/10/2022 của Bộ Tài nguyên và Môi
          trường về việc công bố danh mục hệ số phát thải phục vụ kiểm kê khí
          nhà kính.
        </li>
        <li>Các tài liệu, hồ sơ hoạt động của Công ty năm {selectedYear}.</li>
      </ul>
    </section>
  );
};
