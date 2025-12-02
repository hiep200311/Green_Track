import React from 'react';
import { ReportData } from '@/mocks/reportData';

interface ReportSection2Props {
  data: Pick<
    ReportData,
    'operationalBoundaries' | 'infrastructure' | 'emissionSources'
  >;
}

export const ReportSection2: React.FC<ReportSection2Props> = ({ data }) => {
  return (
    <section className="mb-8">
      <h3 className="text-lg font-bold uppercase mb-4">
        2. THÔNG TIN VỀ HOẠT ĐỘNG SẢN XUẤT KINH DOANH VÀ SỐ LIỆU HOẠT ĐỘNG CỦA
        CƠ SỞ
      </h3>

      <div className="mb-6 no-page-break">
        <h4 className="text-md font-bold mb-2">
          2.1. Ranh giới phạm vi hoạt động của cơ sở
        </h4>
        <p className="mb-2 text-justify">
          {data.operationalBoundaries.description}
        </p>
        <p className="mb-2">Các phạm vi phát thải được tính toán bao gồm:</p>
        <ul className="list-disc pl-6 mb-2">
          {data.operationalBoundaries.scopes.map((scope, idx) => (
            <li key={idx}>{scope}</li>
          ))}
        </ul>
      </div>

      <div className="mb-6 no-page-break">
        <h4 className="text-md font-bold mb-2">
          2.2. Cơ sở hạ tầng, công nghệ và hoạt động của cơ sở
        </h4>
        <p className="font-bold mb-1">Cơ sở hạ tầng chính:</p>
        <ul className="list-disc pl-6 mb-2">
          {data.infrastructure.buildings.map((b, idx) => (
            <li key={idx}>
              {b.name} (Diện tích: {b.area})
            </li>
          ))}
        </ul>
        <p className="font-bold mb-1">Công nghệ sản xuất:</p>
        <ul className="list-disc pl-6 mb-2">
          {data.infrastructure.technologies.map((t, idx) => (
            <li key={idx}>{t}</li>
          ))}
        </ul>
      </div>

      <div className="mb-6 no-page-break">
        <h4 className="text-md font-bold mb-2">
          2.3. Các nguồn phát thải, bể hấp thụ khí nhà kính trong phạm vi hoạt
          động
        </h4>
        <table className="w-full">
          <thead>
            <tr>
              <th>Phạm vi</th>
              <th>Nguồn phát thải</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="font-bold text-center">Phạm vi 1</td>
              <td>
                <ul className="list-disc pl-4">
                  {data.emissionSources.scope1.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </td>
            </tr>
            <tr>
              <td className="font-bold text-center">Phạm vi 2</td>
              <td>
                <ul className="list-disc pl-4">
                  {data.emissionSources.scope2.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </td>
            </tr>
            <tr>
              <td className="font-bold text-center">Phạm vi 3</td>
              <td>
                <ul className="list-disc pl-4">
                  {data.emissionSources.scope3.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mb-6 no-page-break">
        <h4 className="text-md font-bold mb-2">
          2.4. Hệ thống thông tin, dữ liệu về phát thải khí nhà kính của cơ sở
        </h4>
        <p className="text-justify">
          Cơ sở đã thiết lập hệ thống thu thập và quản lý dữ liệu hoạt động phục
          vụ kiểm kê KNK. Dữ liệu được thu thập định kỳ hàng tháng từ các hóa
          đơn, nhật ký vận hành và được lưu trữ trên hệ thống phần mềm Green
          Track. Quy trình kiểm soát chất lượng dữ liệu (QA/QC) được thực hiện
          để đảm bảo tính chính xác và tin cậy.
        </p>
      </div>
    </section>
  );
};
