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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <span className="p-2 bg-blue-50 text-blue-600 rounded-lg">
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
            className="hidden sm:flex gap-2 text-slate-600 hover:bg-slate-50"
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

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div
          ref={tableScrollRef}
          className="overflow-auto max-h-[calc(100vh-340px)] relative scroll-smooth [&::-webkit-scrollbar]:h-3 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:bg-slate-50"
        >
          <table className="w-full relative border-collapse text-sm caption-bottom">
            <TableHeader className="sticky top-0 z-40 bg-white shadow-sm">
              <TableRow className="border-b border-slate-200 bg-slate-50/80 backdrop-blur-sm">
                <TableHead className="h-14 px-6 text-left align-middle font-bold text-slate-700 whitespace-nowrap">
                  Loại nhiên liệu
                </TableHead>
                <TableHead className="h-14 px-6 text-center align-middle font-bold text-slate-700 whitespace-nowrap">
                  Lượng nhiên liệu
                </TableHead>
                <TableHead className="h-14 px-6 text-center align-middle font-bold text-slate-700 whitespace-nowrap">
                  Đơn vị
                </TableHead>
                <TableHead className="h-14 px-6 text-center align-middle font-bold text-slate-700 whitespace-nowrap">
                  Nhiệt trị
                </TableHead>
                <TableHead className="h-14 px-6 text-center align-middle font-bold text-slate-700 whitespace-nowrap">
                  Nhiệt lượng
                </TableHead>
                <TableHead className="h-14 px-6 text-center align-middle font-bold text-slate-700 whitespace-nowrap">
                  Tổng CO2e phát thải
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((fuel, index) => (
                <TableRow
                  key={index}
                  className="even:bg-slate-50/50 hover:bg-blue-50/30 transition-colors border-b border-slate-100 last:border-0"
                >
                  <TableCell className="p-4 px-6 font-medium text-slate-700">
                    {fuel.name || '-'}
                  </TableCell>
                  <TableCell className="p-4 px-6 text-center text-slate-600 tabular-nums font-medium">
                    {(fuel.amount || 0).toLocaleString('vi-VN')}
                  </TableCell>
                  <TableCell className="p-4 px-6 text-center">
                    <Badge
                      variant="secondary"
                      className="font-medium bg-slate-100 text-slate-600 hover:bg-slate-200 px-3 py-0.5 rounded-full"
                    >
                      {fuel.unit || 'N/A'}
                    </Badge>
                  </TableCell>
                  <TableCell className="p-4 px-6 text-center text-slate-600 tabular-nums">
                    {(fuel.lhv || 0).toLocaleString('vi-VN', {
                      maximumFractionDigits: 2,
                    })}
                  </TableCell>
                  <TableCell className="p-4 px-6 text-center text-slate-600 tabular-nums">
                    {(fuel.energy || 0).toLocaleString('vi-VN')}
                  </TableCell>
                  <TableCell className="p-4 px-6 text-center text-slate-600 tabular-nums font-bold">
                    {(fuel.total_co2e || 0).toLocaleString('vi-VN', {
                      maximumFractionDigits: 2,
                    })}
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
