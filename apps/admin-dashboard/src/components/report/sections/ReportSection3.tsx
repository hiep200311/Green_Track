import React from 'react';
import { ReportData } from '@/types/reportData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Cloud } from 'lucide-react';
import { EmissionPieChart } from '../charts/EmissionPieChart';

interface ReportSection3Props {
  data: ReportData['inventoryResults'];
}

export const ReportSection3: React.FC<ReportSection3Props> = ({ data }) => {
  const stationaryTotal = data.stationary.reduce(
    (acc, curr) => acc + curr.emission,
    0,
  );
  const mobileTotal = data.mobile.reduce((acc, curr) => acc + curr.emission, 0);
  const electricityTotal = data.electricity.reduce(
    (acc, curr) => acc + curr.emission,
    0,
  );
  const wastewaterTotal = data.wastewater.reduce(
    (acc, curr) => acc + curr.emission,
    0,
  );

  const totalEmission =
    stationaryTotal + mobileTotal + electricityTotal + wastewaterTotal;

  const chartData = [
    { name: 'Nguồn đốt cố định', value: stationaryTotal, color: '#ef4444' }, // Red
    { name: 'Nguồn đốt di động', value: mobileTotal, color: '#f97316' }, // Orange
    { name: 'Điện năng', value: electricityTotal, color: '#eab308' }, // Yellow
    { name: 'Nước thải', value: wastewaterTotal, color: '#3b82f6' }, // Blue
  ].filter((item) => item.value > 0);

  return (
    <section className="mb-8 font-sans space-y-8">
      <h3 className="text-lg font-bold uppercase text-slate-800">
        3. KẾT QUẢ KIỂM KÊ KHÍ NHÀ KÍNH
      </h3>

      {/* 3.1. Định lượng phát thải */}
      <div className="space-y-6">
        <h4 className="text-base font-bold text-slate-800 uppercase border-l-4 border-green-500 pl-3">
          3.1. Định lượng phát thải khí nhà kính của cơ sở
        </h4>

        {/* 3.1.1 Stationary & Mobile */}
        <Card className="border-none shadow-none bg-transparent">
          <CardHeader className="px-0 pb-2 pt-0 border-b border-slate-200">
            <CardTitle className="text-sm font-bold text-slate-700">
              3.1.1. Nguồn đốt cố định và nguồn đốt di động (Phạm vi 1)
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0 py-4 space-y-6">
            <div>
              <p className="text-sm text-slate-500 mb-3 font-medium">
                a) Nguồn đốt cố định:
              </p>
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="first:pl-0">
                      Loại nhiên liệu
                    </TableHead>
                    <TableHead className="text-right">Lượng tiêu thụ</TableHead>
                    <TableHead className="text-center">Đơn vị</TableHead>
                    <TableHead className="text-right last:pr-0">
                      Phát thải (tCO₂e)
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.stationary.map((item, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="first:pl-0">{item.fuel}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {item.amount.toLocaleString('vi-VN')}
                      </TableCell>
                      <TableCell className="text-center">{item.unit}</TableCell>
                      <TableCell className="text-right tabular-nums font-medium last:pr-0">
                        {item.emission.toLocaleString('vi-VN')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div>
              <p className="text-sm text-slate-500 mb-3 font-medium">
                b) Nguồn đốt di động:
              </p>
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="first:pl-0">
                      Loại nhiên liệu
                    </TableHead>
                    <TableHead className="text-right">Lượng tiêu thụ</TableHead>
                    <TableHead className="text-center">Đơn vị</TableHead>
                    <TableHead className="text-right last:pr-0">
                      Phát thải (tCO₂e)
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.mobile.map((item, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="first:pl-0">{item.fuel}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {item.amount.toLocaleString('vi-VN')}
                      </TableCell>
                      <TableCell className="text-center">{item.unit}</TableCell>
                      <TableCell className="text-right tabular-nums font-medium last:pr-0">
                        {item.emission.toLocaleString('vi-VN')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* 3.1.2 Wastewater */}
        <Card className="border-none shadow-none bg-transparent">
          <CardHeader className="px-0 pb-2 pt-0 border-b border-slate-200">
            <CardTitle className="text-sm font-bold text-slate-700">
              3.1.2. Hệ thống xử lý nước thải (Phạm vi 1)
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0 py-4">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="text-center first:pl-0">
                    Tháng
                  </TableHead>
                  <TableHead className="text-right">
                    Lượng nước thải (m³)
                  </TableHead>
                  <TableHead className="text-right last:pr-0">
                    Phát thải (tCO₂e)
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.wastewater.map((item, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="text-center first:pl-0">
                      {item.month}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {item.volume.toLocaleString('vi-VN')}
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-medium last:pr-0">
                      {item.emission.toLocaleString('vi-VN')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* 3.1.3 Electricity */}
        <Card className="border-none shadow-none bg-transparent">
          <CardHeader className="px-0 pb-2 pt-0 border-b border-slate-200">
            <CardTitle className="text-sm font-bold text-slate-700">
              3.1.3. Điện mua (Phạm vi 2)
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0 py-4">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="text-center first:pl-0">
                    Tháng
                  </TableHead>
                  <TableHead className="text-right">
                    Điện năng tiêu thụ (kWh)
                  </TableHead>
                  <TableHead className="text-right last:pr-0">
                    Phát thải (tCO₂e)
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.electricity.map((item, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="text-center first:pl-0">
                      {item.month}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {item.amount.toLocaleString('vi-VN')}
                    </TableCell>
                    <TableCell className="text-right tabular-nums font-medium last:pr-0">
                      {item.emission.toLocaleString('vi-VN')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* 3.2. Kết quả tổng hợp */}
      <div className="space-y-4">
        <h4 className="text-base font-bold text-slate-800 uppercase border-l-4 border-green-500 pl-3">
          3.2. Kết quả tổng hợp kiểm kê khí nhà kính của cơ sở
        </h4>
        <Card className="border-none shadow-none bg-transparent">
          <CardHeader className="px-0 pb-2 pt-0 border-b border-slate-200 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Cloud className="w-5 h-5 text-slate-600" />
              <CardTitle className="text-base font-bold text-slate-800">
                Tổng hợp phát thải
              </CardTitle>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-slate-900 block">
                {totalEmission.toLocaleString('vi-VN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="text-xs text-rose-500 font-medium">
                Tổng tCO₂e
              </span>
            </div>
          </CardHeader>
          <CardContent className="px-0 py-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <div className="md:col-span-1">
                <EmissionPieChart data={chartData} />
              </div>
              <div className="md:col-span-2 flex flex-col justify-center">
                <div className="p-4 bg-slate-50/50 border-b border-slate-100 mb-4">
                  <p className="text-sm text-slate-500">
                    Biểu đồ thể hiện tỷ trọng phát thải giữa các nguồn: Nguồn
                    đốt cố định, Nguồn đốt di động, Điện năng tiêu thụ và Xử lý
                    nước thải.
                  </p>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50 hover:bg-slate-50">
                      <TableHead className="font-bold text-slate-700 first:pl-0">
                        Loại khí
                      </TableHead>
                      <TableHead className="text-right font-bold text-slate-700">
                        Tổng CO₂e
                      </TableHead>
                      <TableHead className="text-right font-medium text-slate-600">
                        CO₂
                      </TableHead>
                      <TableHead className="text-right font-medium text-slate-600">
                        CH₄
                      </TableHead>
                      <TableHead className="text-right font-medium text-slate-600">
                        N₂O
                      </TableHead>
                      <TableHead className="text-right font-medium text-slate-600">
                        HFCs
                      </TableHead>
                      <TableHead className="text-right font-medium text-slate-600">
                        PFCs
                      </TableHead>
                      <TableHead className="text-right font-medium text-slate-600 last:pr-0">
                        SF₆
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow className="font-bold bg-slate-50/30">
                      <TableCell className="first:pl-0">TỔNG CỘNG</TableCell>
                      <TableCell className="text-right">
                        {totalEmission.toLocaleString('vi-VN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        -
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        -
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        -
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        0.00
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        0.00
                      </TableCell>
                      <TableCell className="text-right text-slate-500 last:pr-0">
                        0.00
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium first:pl-0">
                        CO₂
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        -
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        -
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        0.00
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        0.00
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        0.00
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        0.00
                      </TableCell>
                      <TableCell className="text-right text-slate-500 last:pr-0">
                        0.00
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium first:pl-0">
                        CH₄
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        -
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        0.00
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        -
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        0.00
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        0.00
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        0.00
                      </TableCell>
                      <TableCell className="text-right text-slate-500 last:pr-0">
                        0.00
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium first:pl-0">
                        N₂O
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        -
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        0.00
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        0.00
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        -
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        0.00
                      </TableCell>
                      <TableCell className="text-right text-slate-500">
                        0.00
                      </TableCell>
                      <TableCell className="text-right text-slate-500 last:pr-0">
                        0.00
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3.3. Độ tin cậy, tính đầy đủ, độ không chắc chắn */}
      <div className="space-y-4">
        <h4 className="text-base font-bold text-slate-800 uppercase border-l-4 border-green-500 pl-3">
          3.3. Độ tin cậy, tính đầy đủ, độ không chắc chắn của thông tin, số
          liệu về phát thải khí nhà kính và kết quả báo cáo
        </h4>
        <Card className="border-none shadow-none bg-transparent">
          <CardContent className="px-0 py-4 space-y-6">
            <div className="space-y-2">
              <h5 className="text-sm font-bold text-slate-800">
                3.3.1. Độ tin cậy
              </h5>
              <p className="text-sm text-slate-600 text-justify leading-relaxed">
                Dữ liệu được thu thập từ các nguồn chính thống (hóa đơn mua bán,
                đồng hồ đo đếm điện năng, nước sạch) và được kiểm tra chéo với
                nhật ký vận hành. Hệ số phát thải được sử dụng từ các nguồn uy
                tín (IPCC 2006, Hệ số phát thải lưới điện Việt Nam do Cục Biến
                đổi khí hậu công bố).
              </p>
            </div>
            <div className="space-y-2">
              <h5 className="text-sm font-bold text-slate-800">
                3.3.2. Tính đầy đủ
              </h5>
              <p className="text-sm text-slate-600 text-justify leading-relaxed">
                Báo cáo đã bao gồm đầy đủ các nguồn phát thải trọng yếu trong
                ranh giới hoạt động của cơ sở, bao gồm phát thải trực tiếp
                (Scope 1) từ đốt nhiên liệu và xử lý nước thải, và phát thải
                gián tiếp (Scope 2) từ tiêu thụ điện năng.
              </p>
            </div>
            <div className="space-y-2">
              <h5 className="text-sm font-bold text-slate-800">
                3.3.3. Độ không chắc chắn
              </h5>
              <p className="text-sm text-slate-600 text-justify leading-relaxed">
                Độ không chắc chắn của kết quả kiểm kê chủ yếu đến từ sai số của
                thiết bị đo lường (công tơ điện, đồng hồ nước, cân) và sự biến
                động của hệ số phát thải lưới điện theo thời gian. Ước tính độ
                không chắc chắn tổng hợp của kết quả kiểm kê là ±5% ở mức tin
                cậy 95%.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};
