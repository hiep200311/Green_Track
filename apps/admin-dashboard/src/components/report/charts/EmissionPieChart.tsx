import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface ChartData {
  name: string;
  value: number;
  color: string;
  [key: string]: any;
}

interface EmissionPieChartProps {
  data: ChartData[];
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-slate-100 shadow-lg rounded-lg">
        <p className="text-sm font-bold text-slate-800">{payload[0].name}</p>
        <p className="text-sm text-slate-600">
          <span className="font-medium text-slate-900">
            {payload[0].value.toLocaleString('vi-VN')}
          </span>{' '}
          tCO₂e
        </p>
      </div>
    );
  }
  return null;
};

export const EmissionPieChart: React.FC<EmissionPieChartProps> = ({ data }) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };

  const onPieLeave = () => {
    setActiveIndex(null);
  };

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="w-full h-[350px] flex flex-col items-center justify-center font-sans relative">
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
        <span className="text-3xl font-bold text-slate-900">
          {total.toLocaleString('vi-VN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </span>
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">
          TOTAL tCO₂e
        </span>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={90}
            outerRadius={120}
            paddingAngle={2}
            dataKey="value"
            onMouseEnter={onPieEnter}
            onMouseLeave={onPieLeave}
            cornerRadius={8}
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.color}
                opacity={
                  activeIndex === null || activeIndex === index ? 1 : 0.6
                }
                className="transition-opacity duration-300"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 mt-[-20px]">
        {data.map((entry, index) => (
          <div
            key={index}
            className="flex items-center gap-2 cursor-pointer transition-all duration-200 hover:scale-105"
            onMouseEnter={() => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <div
              className="w-3 h-3 rounded-full shadow-sm"
              style={{ backgroundColor: entry.color }}
            ></div>
            <span
              className={`text-sm font-medium ${
                activeIndex === index ? 'text-slate-900' : 'text-slate-600'
              }`}
            >
              {entry.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
