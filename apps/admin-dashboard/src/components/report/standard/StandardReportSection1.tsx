import React from 'react';
import { StandardReportInput } from '@/lib/standardReport';
import { Card, CardContent } from '@/components/ui/card';

interface Props {
  data: StandardReportInput['thong_tin_chung'];
}

export const StandardReportSection1: React.FC<Props> = ({ data }) => {
  return (
    <section className="mb-8 font-sans">
      <h3 className="text-lg font-bold uppercase mb-4 text-slate-800">
        CHƯƠNG 1: THÔNG TIN CHUNG
      </h3>
      <Card className="border-none shadow-none bg-transparent">
        <CardContent className="p-0 text-sm text-slate-900 space-y-4 text-justify">
          <p>
            Viết đoạn giới thiệu về <strong>{data.ten_cong_ty}</strong>, địa chỉ
            tại {data.dia_chi}.
          </p>
          <p>
            Người đại diện pháp luật: <strong>{data.nguoi_dai_dien}</strong>.
          </p>
          <p>Mô tả lĩnh vực hoạt động: {data.nganh_nghe}.</p>
        </CardContent>
      </Card>
    </section>
  );
};
