import React from 'react';
import { StandardReportInput, CalculatedEmissions } from '@/lib/standardReport';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface Props {
  input: StandardReportInput;
  results: CalculatedEmissions;
}

export const StandardReportSection3: React.FC<Props> = ({ input, results }) => {
  const formatNumber = (num: number) =>
    num.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  const formatEmission = (num: number) =>
    num.toLocaleString('vi-VN', {
      minimumFractionDigits: 4,
      maximumFractionDigits: 4,
    });

  // Recalculate for display text to match specific logic
  const doMass = input.pham_vi_1.dau_DO_lit * 0.84;
  const doEmission = (doMass * 43 * 1e-6 * 74100) / 1000;

  const gasMass = input.pham_vi_1.xang_lit * 0.75;
  const gasEmission = (gasMass * 44.3 * 1e-6 * 69300) / 1000;

  const lpgEmission = (input.pham_vi_1.gas_LPG_kg * 47.3 * 1e-6 * 63100) / 1000;

  return (
    <section className="mb-8 font-sans">
      <h3 className="text-lg font-bold uppercase mb-4 text-slate-800">
        CHƯƠNG 3: KẾT QUẢ KIỂM KÊ KHÍ NHÀ KÍNH (Năm{' '}
        {input.thong_tin_chung.nam_bao_cao})
      </h3>

      <div className="space-y-6">
        {/* 3.1 Scope 1 */}
        <Card className="border-none shadow-none bg-transparent">
          <CardContent className="p-0">
            <h4 className="font-bold text-slate-800 mb-2">
              3.1. Phát thải trực tiếp (Phạm vi 1)
            </h4>
            <div className="pl-4 space-y-4 text-sm text-slate-900">
              <div>
                <h5 className="font-semibold underline mb-1">
                  Đốt nhiên liệu cố định & di động:
                </h5>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    Dựa trên tổng lượng dầu DO là{' '}
                    <strong>{formatNumber(input.pham_vi_1.dau_DO_lit)}</strong>{' '}
                    lít.
                    {' -> '} <strong>{formatEmission(doEmission)}</strong>{' '}
                    tCO2e.
                  </li>
                  <li>
                    Dựa trên tổng lượng Xăng là{' '}
                    <strong>{formatNumber(input.pham_vi_1.xang_lit)}</strong>{' '}
                    lít.
                    {' -> '} <strong>{formatEmission(gasEmission)}</strong>{' '}
                    tCO2e.
                  </li>
                  <li>
                    Dựa trên tổng lượng Gas LPG là{' '}
                    <strong>{formatNumber(input.pham_vi_1.gas_LPG_kg)}</strong>{' '}
                    kg.
                    {' -> '} <strong>{formatEmission(lpgEmission)}</strong>{' '}
                    tCO2e.
                  </li>
                </ul>
              </div>

              <div>
                <h5 className="font-semibold underline mb-1">
                  Phát thải phân tán (Rò rỉ):
                </h5>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    Từ hệ thống lạnh (R22): Lượng nạp bù{' '}
                    <strong>
                      {formatNumber(input.pham_vi_1.moi_chat_lanh_nap_bu_kg)}
                    </strong>{' '}
                    kg x GWP (1810) x 20% rò rỉ
                    {' = '}{' '}
                    <strong>
                      {formatEmission(results.scope1.fugitive.refrigerant)}
                    </strong>{' '}
                    tCO2e.
                  </li>
                  <li>
                    Từ nước thải sinh hoạt: Tính dựa trên{' '}
                    <strong>{input.thong_tin_chung.tong_nhan_su}</strong> nhân
                    viên và{' '}
                    <strong>{input.nuoc_thai.so_ngay_lam_viec_nam}</strong> ngày
                    làm việc
                    {' = '}{' '}
                    <strong>
                      {formatEmission(results.scope1.fugitive.wastewater)}
                    </strong>{' '}
                    tCO2e.
                  </li>
                  <li>
                    Từ bình chữa cháy:{' '}
                    <strong>
                      {formatNumber(input.pham_vi_1.binh_chua_chay_CO2_kg)}
                    </strong>{' '}
                    kg CO2
                    {' = '}{' '}
                    <strong>
                      {formatEmission(results.scope1.fugitive.fireExtinguisher)}
                    </strong>{' '}
                    tCO2e.
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 3.2 Scope 2 */}
        <Card className="border-none shadow-none bg-transparent">
          <CardContent className="p-0">
            <h4 className="font-bold text-slate-800 mb-2">
              3.2. Phát thải gián tiếp (Phạm vi 2)
            </h4>
            <div className="pl-4 text-sm text-slate-900">
              <p>
                Tiêu thụ điện năng:{' '}
                <strong>
                  {formatNumber(input.pham_vi_2.dien_nang_tiep_thu_kWh)}
                </strong>{' '}
                kWh.
              </p>
              <p>
                Tính toán:{' '}
                {formatNumber(input.pham_vi_2.dien_nang_tiep_thu_kWh)} x Hệ số
                phát thải lưới điện (0.6592 tCO2/MWh)
                {' = '}{' '}
                <strong>{formatEmission(results.scope2.electricity)}</strong>{' '}
                tCO2e.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 3.3 Summary */}
        <Card className="border-none shadow-none bg-transparent">
          <CardContent className="p-0">
            <h4 className="font-bold text-slate-800 mb-2">
              3.3. Tổng hợp kết quả
            </h4>
            <Table className="border border-slate-300">
              <TableHeader>
                <TableRow className="bg-slate-100">
                  <TableHead className="border border-slate-300 font-bold text-slate-800">
                    Phạm vi
                  </TableHead>
                  <TableHead className="border border-slate-300 font-bold text-slate-800 text-right">
                    Phát thải (tCO2e)
                  </TableHead>
                  <TableHead className="border border-slate-300 font-bold text-slate-800 text-right">
                    Tỷ trọng (%)
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="border border-slate-300">
                    Phạm vi 1
                  </TableCell>
                  <TableCell className="border border-slate-300 text-right">
                    {formatEmission(results.scope1.total)}
                  </TableCell>
                  <TableCell className="border border-slate-300 text-right">
                    {((results.scope1.total / results.total) * 100).toFixed(2)}%
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="border border-slate-300">
                    Phạm vi 2
                  </TableCell>
                  <TableCell className="border border-slate-300 text-right">
                    {formatEmission(results.scope2.total)}
                  </TableCell>
                  <TableCell className="border border-slate-300 text-right">
                    {((results.scope2.total / results.total) * 100).toFixed(2)}%
                  </TableCell>
                </TableRow>
                <TableRow className="font-bold bg-slate-50">
                  <TableCell className="border border-slate-300">
                    Tổng cộng
                  </TableCell>
                  <TableCell className="border border-slate-300 text-right">
                    {formatEmission(results.total)}
                  </TableCell>
                  <TableCell className="border border-slate-300 text-right">
                    100%
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};
