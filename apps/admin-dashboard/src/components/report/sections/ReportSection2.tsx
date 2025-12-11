import React from 'react';
import { ReportData } from '@/types/reportData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import productionProcessImg from '../../../assets/production_process.png';

interface ReportSection2Props {
  data: Pick<
    ReportData,
    'operationalBoundaries' | 'infrastructure' | 'emissionSources'
  >;
}

export const ReportSection2: React.FC<ReportSection2Props> = ({ data }) => {
  return (
    <section className="mb-8 font-sans space-y-6">
      <h3 className="text-lg font-bold uppercase text-slate-800">
        2. THÔNG TIN VỀ HOẠT ĐỘNG SẢN XUẤT KINH DOANH VÀ SỐ LIỆU HOẠT ĐỘNG CỦA
        CƠ SỞ
      </h3>

      {/* 2.1. Ranh giới phạm vi hoạt động của cơ sở */}
      <Card className="border-none shadow-none bg-transparent">
        <CardHeader className="px-0 pb-2 pt-0 border-b border-slate-200">
          <CardTitle className="text-base font-bold text-slate-800">
            2.1. Ranh giới phạm vi hoạt động của cơ sở
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 py-4 space-y-6">
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-slate-800">
              2.1.1. Ranh giới
            </h4>
            <p className="text-sm text-slate-600 text-justify leading-relaxed">
              {data.operationalBoundaries.description}
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-slate-800">2.1.2. Phạm vi</h4>
            <p className="text-sm text-slate-600">
              Các phạm vi phát thải được tính toán bao gồm:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600 marker:text-slate-400">
              {data.operationalBoundaries.scopes.map((scope, idx) => (
                <li key={idx}>{scope}</li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* 2.2. Cơ sở hạ tầng, công nghệ và hoạt động */}
      <Card className="border-none shadow-none bg-transparent">
        <CardHeader className="px-0 pb-2 pt-0 border-b border-slate-200">
          <CardTitle className="text-base font-bold text-slate-800">
            2.2. Cơ sở hạ tầng, công nghệ và hoạt động của cơ sở thực hiện kiểm
            kê khí nhà kính
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 py-4 space-y-8">
          {/* 2.2.1 Thông tin về cơ sở hạ tầng */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-800">
              2.2.1. Thông tin về cơ sở hạ tầng
            </h4>
            <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600 marker:text-slate-400">
              {data.infrastructure.buildings.map((b, idx) => (
                <li key={idx}>
                  <span className="font-medium">{b.name}</span>
                  {b.area && <span> - Diện tích: {b.area}</span>}
                </li>
              ))}
              <li>Hệ thống kho bãi và logistics đồng bộ.</li>
            </ul>
          </div>

          {/* 2.2.2 Thông tin về công nghệ */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-800">
              2.2.2. Thông tin về công nghệ
            </h4>
            <p className="text-sm text-slate-600 text-justify">
              Nhà máy sử dụng dây chuyền công nghệ hiện đại, tự động hóa cao
              trong các khâu sản xuất chính. Quy trình công nghệ được tối ưu hóa
              để giảm thiểu tiêu hao năng lượng và phát thải.
            </p>
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-100 flex flex-col items-center">
              <img
                src={productionProcessImg}
                alt="Sơ đồ quy trình sản xuất"
                className="max-h-[300px] w-auto object-contain mix-blend-multiply mb-2"
              />
              <p className="text-xs text-slate-500 italic">
                Hình 2.1: Sơ đồ quy trình công nghệ sản xuất
              </p>
            </div>
            <div className="text-sm text-slate-600">
              <p className="font-medium mb-1">Các thiết bị chính bao gồm:</p>
              <ul className="list-disc pl-5 space-y-1 marker:text-slate-400">
                {data.infrastructure.technologies.map((t, idx) => (
                  <li key={idx}>{t}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 2.2.3 Thông tin về các hoạt động */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-800">
              2.2.3. Thông tin về các hoạt động của cơ sở
            </h4>
            <p className="text-sm text-slate-600 text-justify">
              Hoạt động chính của cơ sở là sản xuất và kinh doanh các sản phẩm
              công nghiệp. Các hoạt động phát sinh khí nhà kính bao gồm: vận
              hành máy móc thiết bị (tiêu thụ điện), vận tải nội bộ và giao nhận
              hàng hóa (tiêu thụ nhiên liệu), và xử lý chất thải.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 2.3. Các nguồn phát thải */}
      <Card className="border-none shadow-none bg-transparent">
        <CardHeader className="px-0 pb-2 pt-0 border-b border-slate-200">
          <CardTitle className="text-base font-bold text-slate-800">
            2.3. Các nguồn phát thải, bể hấp thụ khí nhà kính trong phạm vi hoạt
            động
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 py-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-700 font-bold">
                <tr>
                  <th className="px-4 py-3 border-b border-slate-200 first:pl-0">
                    Phạm vi
                  </th>
                  <th className="px-4 py-3 border-b border-slate-200">
                    Nguồn phát thải
                  </th>
                  <th className="px-4 py-3 border-b border-slate-200 last:pr-0">
                    Loại khí nhà kính
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-4 py-3 font-medium text-slate-900 first:pl-0">
                    Phạm vi 1
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <ul className="list-disc pl-4 space-y-1">
                      {data.emissionSources.scope1.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </td>
                  <td className="px-4 py-3 text-slate-600 last:pr-0">
                    CO₂, CH₄, N₂O
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-slate-900 first:pl-0">
                    Phạm vi 2
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <ul className="list-disc pl-4 space-y-1">
                      {data.emissionSources.scope2.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </td>
                  <td className="px-4 py-3 text-slate-600 last:pr-0">CO₂</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-slate-900 first:pl-0">
                    Phạm vi 3
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <ul className="list-disc pl-4 space-y-1">
                      {data.emissionSources.scope3.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </td>
                  <td className="px-4 py-3 text-slate-600 last:pr-0">-</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* 2.4. Hệ thống thông tin */}
      <Card className="border-none shadow-none bg-transparent">
        <CardHeader className="px-0 pb-2 pt-0 border-b border-slate-200">
          <CardTitle className="text-base font-bold text-slate-800">
            2.4. Hệ thống thông tin, dữ liệu về phát thải khí nhà kính của cơ sở
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 py-4">
          <p className="text-sm text-slate-600 text-justify leading-relaxed">
            Cơ sở đã thiết lập hệ thống thu thập và quản lý dữ liệu hoạt động
            phục vụ kiểm kê KNK. Dữ liệu được thu thập định kỳ hàng tháng từ các
            hóa đơn, nhật ký vận hành và được lưu trữ trên hệ thống phần mềm
            Green Track. Quy trình kiểm soát chất lượng dữ liệu (QA/QC) được
            thực hiện nghiêm ngặt để đảm bảo tính chính xác, minh bạch và tin
            cậy của số liệu. Các hạn chế về dữ liệu (nếu có) được ghi nhận và có
            kế hoạch khắc phục trong kỳ kiểm kê tiếp theo.
          </p>
        </CardContent>
      </Card>
    </section>
  );
};
