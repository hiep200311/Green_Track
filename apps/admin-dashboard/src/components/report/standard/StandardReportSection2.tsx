import React from 'react';
import { StandardReportInput } from '@/lib/standardReport';
import { Card, CardContent } from '@/components/ui/card';

interface Props {
  data: StandardReportInput['thong_tin_chung'];
}

export const StandardReportSection2: React.FC<Props> = ({ data }) => {
  return (
    <section className="mb-8 font-sans">
      <h3 className="text-lg font-bold uppercase mb-4 text-slate-800">
        CHƯƠNG 2: PHẠM VI VÀ RANH GIỚI
      </h3>
      <Card className="border-none shadow-none bg-transparent">
        <CardContent className="p-0 text-sm text-slate-900 space-y-4 text-justify">
          <div>
            <h4 className="font-bold mb-2">Xác định ranh giới tổ chức:</h4>
            <p>Tại nhà máy {data.dia_chi}.</p>
          </div>
          <div>
            <h4 className="font-bold mb-2">Xác định ranh giới vận hành:</h4>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Phạm vi 1 (Trực tiếp):</strong> Phát thải từ đốt nhiên
                liệu (DO, Xăng, Gas), rò rỉ môi chất lạnh, xử lý nước thải.
              </li>
              <li>
                <strong>Phạm vi 2 (Gián tiếp):</strong> Phát thải từ tiêu thụ
                điện lưới.
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </section>
  );
};
