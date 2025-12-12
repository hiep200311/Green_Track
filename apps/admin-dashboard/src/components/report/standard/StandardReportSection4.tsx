import React from 'react';
import { StandardReportInput, CalculatedEmissions } from '@/lib/standardReport';
import { Card, CardContent } from '@/components/ui/card';

interface Props {
  input: StandardReportInput;
  results: CalculatedEmissions;
}

export const StandardReportSection4: React.FC<Props> = ({ input, results }) => {
  return (
    <section className="mb-8 font-sans">
      <h3 className="text-lg font-bold uppercase mb-4 text-slate-800">
        CHƯƠNG 4: KẾT LUẬN & ĐÁNH GIÁ
      </h3>
      <Card className="border-none shadow-none bg-transparent">
        <CardContent className="p-0 text-sm text-slate-900 space-y-4 text-justify">
          <p>
            Tổng lượng phát thải của doanh nghiệp năm{' '}
            {input.thong_tin_chung.nam_bao_cao} là{' '}
            <strong>
              {results.total.toLocaleString('vi-VN', {
                maximumFractionDigits: 4,
              })}
            </strong>{' '}
            tCO2e.
          </p>
          <p>
            Đánh giá độ tin cậy của số liệu: <strong>Cao</strong> (Dựa trên hóa
            đơn, công tơ điện).
          </p>
        </CardContent>
      </Card>
    </section>
  );
};
