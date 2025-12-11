import React from 'react';
import { ReportData } from '@/types/reportData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ReportSection1Props {
  data: ReportData['facilityInfo'];
}

export const ReportSection1: React.FC<ReportSection1Props> = ({ data }) => {
  return (
    <section className="mb-8 font-sans">
      <h3 className="text-lg font-bold uppercase mb-4 text-slate-800">
        1. THÔNG TIN CƠ SỞ THỰC HIỆN KIỂM KÊ KHÍ NHÀ KÍNH
      </h3>
      <Card className="border-none shadow-none bg-transparent">
        <CardHeader className="px-0 pb-3 pt-0 border-b border-slate-200">
          <CardTitle className="text-base font-bold text-slate-800">
            Thông tin chung
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 pt-4">
          <table className="w-full text-sm text-left">
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="pr-6 py-3 font-semibold text-slate-700 w-1/3 align-top">
                  Tên cơ sở
                </td>
                <td className="px-0 py-3 text-slate-900">{data.name}</td>
              </tr>
              <tr>
                <td className="pr-6 py-3 font-semibold text-slate-700 align-top">
                  Địa chỉ
                </td>
                <td className="px-0 py-3 text-slate-900">{data.address}</td>
              </tr>
              <tr>
                <td className="pr-6 py-3 font-semibold text-slate-700 align-top">
                  Mã số thuế
                </td>
                <td className="px-0 py-3 text-slate-900">{data.taxCode}</td>
              </tr>
              <tr>
                <td className="pr-6 py-3 font-semibold text-slate-700 align-top">
                  Lĩnh vực hoạt động
                </td>
                <td className="px-0 py-3 text-slate-900">{data.field}</td>
              </tr>
              <tr>
                <td className="pr-6 py-3 font-semibold text-slate-700 align-top">
                  Người đại diện pháp luật
                </td>
                <td className="px-0 py-3 text-slate-900">
                  {data.representative}
                </td>
              </tr>
              <tr>
                <td className="pr-6 py-3 font-semibold text-slate-700 align-top">
                  Thông tin liên hệ
                </td>
                <td className="px-0 py-3 text-slate-900">{data.contact}</td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>
    </section>
  );
};
