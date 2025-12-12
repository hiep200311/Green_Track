import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface FugitiveData {
  name: string;
  input: number;
  initial_stock: number;
  final_stock: number;
  emission_factor: number;
  total_co2e: number;
  facility?: string;
  [key: string]: any;
}

interface FugitiveTableProps {
  data: FugitiveData[];
}

export const FugitiveTable = ({ data }: FugitiveTableProps) => {
  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm overflow-auto max-h-[calc(100vh-300px)] relative">
      <Table className="w-full relative border-collapse text-sm caption-bottom">
        <TableHeader className="bg-white sticky top-0 z-20 shadow-sm">
          <TableRow className="border-b border-slate-200 hover:bg-transparent">
            <TableHead className="h-auto py-2 font-semibold text-slate-700 whitespace-nowrap bg-slate-50 border-r border-slate-200 text-left px-4 min-w-[200px]">
              Loại môi chất
            </TableHead>
            <TableHead className="h-auto py-2 font-semibold text-slate-700 whitespace-nowrap bg-slate-50 border-r border-slate-200 text-center min-w-[150px]">
              Lượng nạp (kg/năm)
            </TableHead>
            <TableHead className="h-auto py-2 font-semibold text-slate-700 whitespace-nowrap bg-slate-50 border-r border-slate-200 text-center min-w-[150px]">
              GWP của môi chất làm lạnh
            </TableHead>
            <TableHead className="h-auto py-2 font-bold text-slate-700 whitespace-nowrap bg-slate-50 text-center min-w-[150px]">
              Tổng CO₂e phát thải (Tấn)
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={4}
                className="h-24 text-center text-slate-500 italic"
              >
                Chưa có dữ liệu
              </TableCell>
            </TableRow>
          ) : (
            data.map((item, index) => (
              <TableRow
                key={index}
                className="hover:bg-slate-50/50 transition-colors border-b border-slate-100"
              >
                <TableCell className="py-3 font-medium text-slate-700 px-4">
                  {item.name}
                </TableCell>
                <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                  {(item.input || 0).toLocaleString('vi-VN')}
                </TableCell>
                <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                  {(item.emission_factor || 0).toLocaleString('vi-VN')}
                </TableCell>
                <TableCell className="py-3 font-bold text-rose-600 text-center bg-rose-50/30 tabular-nums">
                  {(item.total_co2e || 0).toLocaleString('vi-VN', {
                    maximumFractionDigits: 2,
                  })}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};
