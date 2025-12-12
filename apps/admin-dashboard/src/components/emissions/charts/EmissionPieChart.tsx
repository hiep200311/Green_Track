import { PieChart as PieChartIcon } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface EmissionData {
  name: string;
  total_co2e: number;
  color: string;
  [key: string]: any;
}

interface EmissionPieChartProps {
  data: EmissionData[];
  totalEmissions: number;
}

export const EmissionPieChart = ({
  data,
  totalEmissions,
}: EmissionPieChartProps) => {
  return (
    <Card className="lg:col-span-1 border-slate-200 shadow-sm flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <PieChartIcon className="w-5 h-5 text-blue-500" />
          Tỷ trọng phát thải
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <div className="h-[250px] w-full relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={85}
                paddingAngle={3}
                dataKey="total_co2e"
                stroke="#fff"
                strokeWidth={2}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => [
                  `${value.toFixed(2)} tCO₂e`,
                  'Phát thải',
                ]}
                contentStyle={{
                  backgroundColor: '#fff',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Custom Legend */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4 px-2">
          {data.map((entry, index) => (
            <div key={index} className="flex items-center gap-2 min-w-0">
              <div
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: entry.color }}
              />
              <span
                className="text-xs font-medium text-slate-600 truncate"
                title={entry.name}
              >
                {entry.name}
              </span>
            </div>
          ))}
        </div>

        {/* Total Section */}
        <div className="text-center mt-6 pt-4 border-t border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-1">
            Tổng phát thải
          </p>
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-3xl font-bold text-slate-900 tracking-tight">
              {(typeof totalEmissions === 'number' ? totalEmissions : 0).toFixed(2)}
            </span>
            <span className="text-sm font-medium text-slate-500">tCO₂e</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
