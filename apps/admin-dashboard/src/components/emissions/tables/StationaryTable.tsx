import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Filter, Settings2, FileSpreadsheet } from 'lucide-react';
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface EmissionData {
  name: string;
  unit: string;
  amount: number;
  density: number;
  mass: number;
  lhv: number;
  energy: number;
  ef_co2: number;
  ef_ch4: number;
  ef_n2o: number;
  e_co2: number;
  e_ch4: number;
  e_n2o: number;
  total_co2e: number;
  facility?: string;
  [key: string]: any;
}

interface StationaryTableProps {
  data: EmissionData[];
}

export const StationaryTable = ({ data }: StationaryTableProps) => {
  const tableScrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className="space-y-4">
      {/* Table Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <span className="p-1.5 bg-blue-50 text-blue-600 rounded-md">
              <Settings2 className="w-5 h-5" />
            </span>
            Phát thải cố định
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Quản lý chi tiết số liệu hoạt động và hệ số phát thải theo tháng
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="hidden sm:flex gap-2 text-slate-600"
          >
            <Filter className="w-4 h-4" />
            Bộ lọc
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="hidden sm:flex gap-2 text-green-600 border-green-200 hover:bg-green-50 hover:text-green-700 hover:border-green-300"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Xuất Excel
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white shadow-sm relative">
        <div
          ref={tableScrollRef}
          className="overflow-auto max-h-[calc(100vh-340px)] relative scroll-smooth [&::-webkit-scrollbar]:h-3 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:bg-slate-50"
        >
          <table className="w-full relative border-collapse text-sm caption-bottom">
            <TableHeader className="sticky top-0 z-40 bg-white shadow-sm">
              <TableRow className="border-b border-slate-200 hover:bg-transparent">
                {/* Fixed Columns: Month & Fuel */}
                <TableHead
                  rowSpan={2}
                  className="h-auto py-3 font-bold text-slate-700 whitespace-nowrap w-[60px] min-w-[60px] bg-slate-50 sticky left-0 top-0 z-50 border-r border-slate-200 text-center align-middle"
                >
                  STT
                </TableHead>
                <TableHead
                  rowSpan={2}
                  className="h-auto py-3 font-bold text-slate-700 whitespace-nowrap min-w-[200px] bg-slate-50 sticky left-[60px] top-0 z-50 border-r border-slate-200 text-left px-4 align-middle"
                >
                  Loại nhiên liệu
                </TableHead>
                <TableHead
                  rowSpan={2}
                  className="h-auto py-3 font-bold text-slate-700 whitespace-nowrap min-w-[150px] bg-slate-50 sticky left-[260px] top-0 z-50 border-r border-slate-200 text-left px-4 align-middle"
                >
                  Cơ sở
                </TableHead>

                {/* Activity Data Group - Professional Orange Theme */}
                <TableHead
                  rowSpan={2}
                  className="h-auto py-3 font-semibold text-slate-700 whitespace-nowrap bg-orange-50 border-r border-slate-200 border-t-2 border-t-orange-400 text-center align-middle min-w-[120px]"
                >
                  Lượng
                  <br />
                  nhiên liệu
                </TableHead>
                <TableHead
                  rowSpan={2}
                  className="h-auto py-3 font-semibold text-slate-700 whitespace-nowrap bg-orange-50 border-r border-slate-200 border-t-2 border-t-orange-400 text-center align-middle min-w-[80px]"
                >
                  Đơn vị
                </TableHead>
                <TableHead
                  rowSpan={2}
                  className="h-auto py-3 font-semibold text-slate-700 whitespace-nowrap bg-orange-50 border-r border-slate-200 border-t-2 border-t-orange-400 text-center align-middle min-w-[100px]"
                >
                  KL
                  <br />
                  riêng
                </TableHead>
                <TableHead
                  rowSpan={2}
                  className="h-auto py-3 font-semibold text-slate-700 whitespace-nowrap bg-orange-50 border-r border-slate-200 border-t-2 border-t-orange-400 text-center align-middle min-w-[120px]"
                >
                  Khối lượng (GG)
                </TableHead>
                <TableHead
                  rowSpan={2}
                  className="h-auto py-3 font-semibold text-slate-700 whitespace-nowrap bg-orange-50 border-r border-slate-200 border-t-2 border-t-orange-400 text-center align-middle min-w-[120px]"
                >
                  HSCDNL
                  <br />
                  <span className="text-xs font-normal text-slate-500">
                    (NVC)[TJ/Gg]
                  </span>
                </TableHead>

                {/* Emission Factors Group - Professional Emerald Theme */}
                <TableHead
                  rowSpan={2}
                  className="h-auto py-3 font-semibold text-slate-700 whitespace-nowrap bg-emerald-50 border-r border-slate-200 border-t-2 border-t-emerald-500 text-center align-middle min-w-[120px]"
                >
                  NL tiêu thụ
                </TableHead>
                <TableHead
                  colSpan={3}
                  className="h-auto py-2 font-bold text-slate-700 whitespace-nowrap bg-emerald-50 border-r border-slate-200 border-t-2 border-t-emerald-500 text-center border-b border-slate-200"
                >
                  Hệ số phát thải
                </TableHead>

                {/* Emissions Output Group - Professional Violet Theme */}
                <TableHead
                  colSpan={3}
                  className="h-auto py-2 font-bold text-slate-700 whitespace-nowrap bg-violet-50 border-r border-slate-200 border-t-2 border-t-violet-500 text-center border-b border-slate-200"
                >
                  Lượng Phát thải
                </TableHead>

                {/* Total CO2 - Professional Rose Theme */}
                <TableHead
                  rowSpan={2}
                  className="h-auto py-3 font-bold text-slate-700 whitespace-nowrap bg-rose-50 border-t-2 border-t-rose-500 text-center align-middle min-w-[140px]"
                >
                  Phát thải CO2
                  <br />
                  tương đương
                </TableHead>
              </TableRow>

              {/* Sub-headers row */}
              <TableRow className="border-b border-slate-200 hover:bg-transparent">
                {/* Emission Factors Sub-columns */}
                <TableHead className="h-auto py-2 font-medium text-slate-700 whitespace-nowrap bg-emerald-50 border-r border-slate-200 text-center min-w-[100px]">
                  CO2
                  <br />
                  <span className="text-[10px] opacity-70">[kgCO2/TJ]</span>
                </TableHead>
                <TableHead className="h-auto py-2 font-medium text-slate-700 whitespace-nowrap bg-emerald-50 border-r border-slate-200 text-center min-w-[100px]">
                  CH4
                  <br />
                  <span className="text-[10px] opacity-70">[kgCH4/TJ]</span>
                </TableHead>
                <TableHead className="h-auto py-2 font-medium text-slate-700 whitespace-nowrap bg-emerald-50 border-r border-slate-200 text-center min-w-[100px]">
                  N2O
                  <br />
                  <span className="text-[10px] opacity-70">[kgN2O/TJ]</span>
                </TableHead>

                {/* Emissions Output Sub-columns */}
                <TableHead className="h-auto py-2 font-medium text-slate-700 whitespace-nowrap bg-violet-50 border-r border-slate-200 text-center min-w-[100px]">
                  CO2
                  <br />
                  <span className="text-[10px] opacity-70">[tCO2]</span>
                </TableHead>
                <TableHead className="h-auto py-2 font-medium text-slate-700 whitespace-nowrap bg-violet-50 border-r border-slate-200 text-center min-w-[100px]">
                  CH4
                  <br />
                  <span className="text-[10px] opacity-70">[tCH4]</span>
                </TableHead>
                <TableHead className="h-auto py-2 font-medium text-slate-700 whitespace-nowrap bg-violet-50 border-r border-slate-200 text-center min-w-[100px]">
                  N2O
                  <br />
                  <span className="text-[10px] opacity-70">[tN2O]</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((fuel, index) => (
                <TableRow
                  key={index}
                  className="group hover:bg-blue-50/50 transition-colors border-b border-slate-100 even:bg-slate-50/30"
                >
                  <TableCell className="py-3 text-center text-slate-500 sticky left-0 z-30 bg-white group-hover:bg-blue-50 border-r border-slate-100 font-medium tabular-nums">
                    {index + 1}
                  </TableCell>
                  <TableCell className="py-3 font-medium text-slate-700 sticky left-[60px] z-30 bg-white group-hover:bg-blue-50 border-r border-slate-100 px-4">
                    {fuel.name}
                  </TableCell>
                  <TableCell className="py-3 font-medium text-slate-700 sticky left-[260px] z-30 bg-white group-hover:bg-blue-50 border-r border-slate-100 px-4">
                    {fuel.facility || '-'}
                  </TableCell>
                  <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                    {fuel.amount.toLocaleString('vi-VN')}
                  </TableCell>
                  <TableCell className="py-3 text-center text-slate-600">
                    <Badge
                      variant="secondary"
                      className="font-normal bg-slate-100 text-slate-600 hover:bg-slate-200"
                    >
                      {fuel.unit}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                    {fuel.density}
                  </TableCell>
                  <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                    {fuel.mass}
                  </TableCell>
                  <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                    {fuel.lhv}
                  </TableCell>
                  <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                    {fuel.energy.toFixed(2)}
                  </TableCell>
                  <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                    {fuel.ef_co2.toLocaleString('vi-VN')}
                  </TableCell>
                  <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                    {fuel.ef_ch4}
                  </TableCell>
                  <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                    {fuel.ef_n2o}
                  </TableCell>
                  <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                    {fuel.e_co2.toFixed(2)}
                  </TableCell>
                  <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                    {fuel.e_ch4.toFixed(5)}
                  </TableCell>
                  <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                    {fuel.e_n2o.toFixed(5)}
                  </TableCell>
                  <TableCell className="py-3 font-bold text-rose-600 text-center bg-rose-50/30 tabular-nums">
                    {fuel.total_co2e.toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </table>
        </div>
      </div>
    </div>
  );
};
