import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface WastewaterData {
  name: string;
  volume: number;
  cod_bod: number;
  emission_factor: number;
  total_co2e: number;
  facility?: string;
  [key: string]: any;
}

interface WastewaterTableProps {
  data: WastewaterData[];
}

export const WastewaterTable = ({ data }: WastewaterTableProps) => {
  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm overflow-auto max-h-[calc(100vh-300px)] relative">
      <Table className="w-full relative border-collapse text-sm">
        <TableHeader className="bg-white sticky top-0 z-20 shadow-sm">
          <TableRow className="border-b border-slate-200 hover:bg-transparent">
            <TableHead className="h-auto py-2 font-semibold text-slate-700 whitespace-nowrap bg-slate-50 border-r border-slate-200 text-center w-[60px]">
              STT
            </TableHead>
            <TableHead className="h-auto py-2 font-semibold text-slate-700 whitespace-nowrap bg-slate-50 border-r border-slate-200 text-left px-4 min-w-[200px]">
              Loại nước thải
            </TableHead>
            <TableHead className="h-auto py-2 font-semibold text-slate-700 whitespace-nowrap bg-slate-50 border-r border-slate-200 text-left px-4 min-w-[150px]">
              Cơ sở
            </TableHead>
            <TableHead className="h-auto py-2 font-semibold text-slate-700 whitespace-nowrap bg-orange-50 border-r border-slate-200 border-t-2 border-t-orange-400 text-center min-w-[150px]">
              Lượng nước thải (m3)
            </TableHead>
            <TableHead className="h-auto py-2 font-semibold text-slate-700 whitespace-nowrap bg-orange-50 border-r border-slate-200 border-t-2 border-t-orange-400 text-center min-w-[150px]">
              COD/BOD (mg/l)
            </TableHead>
            <TableHead className="h-auto py-2 font-semibold text-slate-700 whitespace-nowrap bg-emerald-50 border-r border-slate-200 border-t-2 border-t-emerald-500 text-center min-w-[150px]">
              Hệ số phát thải
            </TableHead>
            <TableHead className="h-auto py-2 font-bold text-rose-700 whitespace-nowrap bg-rose-50 border-t-2 border-t-rose-500 text-center min-w-[150px]">
              Phát thải (tCO2e)
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={7}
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
                <TableCell className="py-3 text-center text-slate-500 font-medium">
                  {index + 1}
                </TableCell>
                <TableCell className="py-3 font-medium text-slate-700 px-4">
                  {item.name}
                </TableCell>
                <TableCell className="py-3 font-medium text-slate-700 px-4">
                  {item.facility || '-'}
                </TableCell>
                <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                  {item.volume.toLocaleString('vi-VN')}
                </TableCell>
                <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                  {item.cod_bod.toLocaleString('vi-VN')}
                </TableCell>
                <TableCell className="py-3 text-center text-slate-600 tabular-nums">
                  {item.emission_factor}
                </TableCell>
                <TableCell className="py-3 font-bold text-rose-600 text-center bg-rose-50/30 tabular-nums">
                  {item.total_co2e.toFixed(2)}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};
