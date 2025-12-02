import React from 'react';
import { ReportData } from '@/mocks/reportData';

interface ReportSection1Props {
  data: ReportData['facilityInfo'];
}

export const ReportSection1: React.FC<ReportSection1Props> = ({ data }) => {
  return (
    <section className="mb-8 no-page-break">
      <h3 className="text-lg font-bold uppercase mb-4">
        1. THÔNG TIN CƠ SỞ THỰC HIỆN KIỂM KÊ KHÍ NHÀ KÍNH
      </h3>
      <table className="w-full mb-4">
        <tbody>
          <tr>
            <td className="font-bold w-1/3 bg-gray-50">Tên cơ sở</td>
            <td>{data.name}</td>
          </tr>
          <tr>
            <td className="font-bold bg-gray-50">Địa chỉ</td>
            <td>{data.address}</td>
          </tr>
          <tr>
            <td className="font-bold bg-gray-50">Mã số thuế</td>
            <td>{data.taxCode}</td>
          </tr>
          <tr>
            <td className="font-bold bg-gray-50">Lĩnh vực hoạt động</td>
            <td>{data.field}</td>
          </tr>
          <tr>
            <td className="font-bold bg-gray-50">Người đại diện pháp luật</td>
            <td>{data.representative}</td>
          </tr>
          <tr>
            <td className="font-bold bg-gray-50">Thông tin liên hệ</td>
            <td>{data.contact}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
};
