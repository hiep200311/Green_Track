import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Scope3Data } from '@/mocks/scope3Data';

interface Scope3TableProps {
  data: Scope3Data[];
}

export const Scope3Table = ({ data }: Scope3TableProps) => {
  const categoryNames: Record<string, string> = {
    cat3_transport: 'Dịch vụ vận tải',
    cat4_external_use: 'Sử dụng sản phẩm bên ngoài',
    cat5_org_products: 'Sử dụng sản phẩm của tổ chức',
    cat6_other: 'Các nguồn khác',
  };

  const aggregatedData = data.reduce(
    (acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = {
          ...item,
          emission_value: 0,
        };
      }
      acc[item.category].emission_value += item.emission_value;
      return acc;
    },
    {} as Record<string, Scope3Data>,
  );

  const displayData = Object.values(aggregatedData);

  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm overflow-auto max-h-[calc(100vh-300px)] relative">
      <Table className="w-full relative border-collapse text-sm">
        <TableHeader className="bg-white sticky top-0 z-20 shadow-sm">
          <TableRow className="border-b border-slate-200 hover:bg-transparent">
            <TableHead className="h-auto py-2 font-semibold text-slate-700 whitespace-nowrap bg-slate-50 border-r border-slate-200 text-center w-[60px]">
              STT
            </TableHead>
            <TableHead className="h-auto py-2 font-semibold text-slate-700 whitespace-nowrap bg-slate-50 border-r border-slate-200 text-left px-4 min-w-[200px]">
              Danh mục
            </TableHead>
            <TableHead className="h-auto py-2 font-bold text-rose-700 whitespace-nowrap bg-rose-50 text-center min-w-[150px]">
              Phát thải (tCO₂e)
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {displayData.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={3}
                className="h-24 text-center text-slate-500 italic"
              >
                Chưa có dữ liệu
              </TableCell>
            </TableRow>
          ) : (
            displayData.map((item, index) => (
              <TableRow
                key={item.category}
                className="hover:bg-slate-50/50 transition-colors border-b border-slate-100"
              >
                <TableCell className="py-3 text-center text-slate-500 font-medium">
                  {index + 1}
                </TableCell>
                <TableCell className="py-3 font-medium text-slate-700 px-4">
                  {categoryNames[item.category] || item.category}
                </TableCell>
                <TableCell className="py-3 font-bold text-rose-600 text-center bg-rose-50/30 tabular-nums">
                  {(item.emission_value || 0).toLocaleString('vi-VN', {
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
