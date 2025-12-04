import React, { useState, useMemo } from 'react';
import {
  Point,
  InteractiveChartProps,
  BarData,
  Slice,
} from '../../mocks/types';

// 1. LINE CHART (Responsive Width)
export const InteractiveLineChart: React.FC<InteractiveChartProps> = ({
  data = [],
  color = '#3b82f6',
  id,
  yLabels = ['100', '75', '50', '25', '0'],
  xLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Sep', 'Dec'],
}) => {
  const [hoveredPoint, setHoveredPoint] = useState<Point | null>(null);
  const width = 300;
  const height = 160;
  const padding = 10;

  const points: Point[] = useMemo(() => {
    if (!data.length) return [];
    const maxVal = Math.max(...data, 100);
    const stepX = width / (data.length - 1);

    return data.map((val, index) => ({
      x: index * stepX,
      y: height - (val / maxVal) * height,
      value: val,
      label: xLabels?.[index] || '',
    }));
  }, [data, xLabels, width, height]);

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints = points.length
    ? `${polylinePoints} ${width},${height} 0,${height}`
    : '';

  return (
    <div className="w-full mt-4 flex gap-4">
      <div className="flex flex-col justify-between text-xs text-slate-400 font-medium text-right py-1 h-56">
        {yLabels.map((label, index) => (
          <span key={index}>{label}</span>
        ))}
      </div>

      <div className="flex-1 relative h-56 flex flex-col">
        {hoveredPoint && (
          <div
            className="absolute z-20 bg-slate-800 text-white text-xs rounded px-2 py-1.5 shadow-xl pointer-events-none transform -translate-x-1/2 -translate-y-full transition-all"
            style={{
              left: `${hoveredPoint.x}px`,
              top: `${hoveredPoint.y - 15}px`,
            }}
          >
            <div className="font-bold text-sm">{hoveredPoint.value}</div>
            <div className="text-[10px] text-slate-300 opacity-80">
              {hoveredPoint.label}
            </div>
            <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45"></div>
          </div>
        )}

        <svg
          viewBox={`0 -${padding} ${width} ${height + padding * 2}`}
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          {[0, 0.25, 0.5, 0.75, 1].map((tick, i) => (
            <line
              key={i}
              x1="0"
              y1={tick * height}
              x2={width}
              y2={tick * height}
              stroke="#f1f5f9"
              strokeWidth="1"
              strokeDasharray={i < 4 ? '4 4' : '0'}
            />
          ))}
          <defs>
            <linearGradient id={`grad-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop
                offset="0%"
                style={{ stopColor: color, stopOpacity: 0.2 }}
              />
              <stop
                offset="100%"
                style={{ stopColor: color, stopOpacity: 0 }}
              />
            </linearGradient>
          </defs>
          {areaPoints && (
            <polygon points={areaPoints} fill={`url(#grad-${id})`} />
          )}
          <polyline
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
            className="drop-shadow-sm"
          />
          {points.map((p, i) => (
            <g key={i}>
              <circle
                cx={p.x}
                cy={p.y}
                r="20"
                fill="transparent"
                onMouseEnter={() => setHoveredPoint(p)}
                onMouseLeave={() => setHoveredPoint(null)}
                className="cursor-pointer"
              />
              <circle
                cx={p.x}
                cy={p.y}
                r="5"
                fill="white"
                stroke={color}
                strokeWidth="2"
                className={`pointer-events-none transition-all duration-200 ${hoveredPoint === p ? 'opacity-100 r-6 stroke-[3px]' : 'opacity-0'}`}
              />
            </g>
          ))}
        </svg>
        <div className="flex justify-between text-[10px] text-slate-400 mt-auto pt-2 border-t border-transparent uppercase font-bold tracking-wider">
          {xLabels
            .filter((_, i) => i % 2 === 0)
            .map((l, i) => (
              <span key={i}>{l}</span>
            ))}
        </div>
      </div>
    </div>
  );
};

// 2. BAR CHART (Responsive Width)
export const InteractiveBarChart: React.FC = () => {
  const data: BarData[] = [
    { label: 'Phạm vi 1', value: 1850, color: '#3b82f6' },
    { label: 'Phạm vi 2', value: 2650, color: '#6366f1' },
    { label: 'Phạm vi 3', value: 1700, color: '#a5b4fc' },
  ];

  const [hoveredBar, setHoveredBar] = useState<BarData | null>(null);
  const width = 300;
  const height = 160;
  const maxVal = 3000;
  const yLabels = ['3k', '2.2k', '1.5k', '750', '0'];

  return (
    <div className="w-full mt-4 flex gap-4">
      <div className="flex flex-col justify-between text-xs text-slate-400 font-medium text-right py-1 h-56">
        {yLabels.map((label, index) => (
          <span key={index}>{label}</span>
        ))}
      </div>

      <div className="flex-1 relative h-56 flex flex-col">
        {hoveredBar && (
          <div
            className="absolute z-20 bg-slate-800 text-white text-xs rounded px-2 py-1.5 shadow-xl pointer-events-none transition-all"
            style={{ left: '50%', top: '-5px', transform: 'translateX(-50%)' }}
          >
            <div className="font-bold text-sm">{hoveredBar.value}</div>
            <div className="text-[10px] text-slate-300 opacity-80">tCO2e</div>
            <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45"></div>
          </div>
        )}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          {[0, 0.25, 0.5, 0.75, 1].map((tick, i) => (
            <line
              key={i}
              x1="0"
              y1={tick * height}
              x2={width}
              y2={tick * height}
              stroke="#f1f5f9"
              strokeWidth="1"
              strokeDasharray={i < 4 ? '4 4' : '0'}
            />
          ))}
          {data.map((item, i) => {
            const barHeight = (item.value / maxVal) * height;
            const barWidth = 60; // Wider bars
            const x =
              (width / data.length) * i + (width / data.length - barWidth) / 2;
            const y = height - barHeight;

            return (
              <g key={i}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  fill={item.color}
                  rx="6"
                  className="transition-all duration-200 cursor-pointer hover:opacity-80"
                  onMouseEnter={() => setHoveredBar(item)}
                  onMouseLeave={() => setHoveredBar(null)}
                />
              </g>
            );
          })}
        </svg>

        <div className="flex justify-around text-xs text-slate-500 mt-auto pt-4 border-t border-transparent font-bold uppercase tracking-wider">
          {data.map((d, i) => (
            <span key={i}>{d.label}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

// 3. DONUT CHART (Centered)
export const InteractiveDonutChart: React.FC = () => {
  const data: Slice[] = [
    { label: 'Khí đốt', value: 32, color: '#3b82f6' },
    { label: 'Điện', value: 25, color: '#10b981' },
    { label: 'Dầu Diesel', value: 18, color: '#a5b4fc' },
    { label: 'Nước', value: 16, color: '#2dd4bf' },
  ];

  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  const [hoveredSlice, setHoveredSlice] = useState<Slice | null>(null);

  return (
    <div className="flex flex-col xl:flex-row items-center gap-6 h-full justify-center">
      <div className="relative w-32 h-32 xl:w-40 xl:h-40 flex-shrink-0">
        <svg viewBox="0 0 40 40" className="w-full h-full transform -rotate-90">
          {data.map((slice, i) => {
            const strokeDasharray = `${(slice.value / 100) * circumference} ${circumference}`;
            const strokeDashoffset = -(
              (accumulatedPercent / 100) *
              circumference
            );
            accumulatedPercent += slice.value;

            return (
              <circle
                key={i}
                cx="20"
                cy="20"
                r={radius}
                fill="transparent"
                stroke={slice.color}
                strokeWidth="8"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-300 cursor-pointer hover:opacity-80"
                onMouseEnter={() => setHoveredSlice(slice)}
                onMouseLeave={() => setHoveredSlice(null)}
                style={{ strokeWidth: hoveredSlice === slice ? 9 : 8 }}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          {hoveredSlice ? (
            <>
              <span className="text-xl font-bold text-slate-900">
                {hoveredSlice.value}%
              </span>
              <span className="text-[10px] text-slate-500 font-medium">
                {hoveredSlice.label}
              </span>
            </>
          ) : (
            <>
              <span className="text-xl font-bold text-slate-900">100%</span>
              <span className="text-[10px] text-slate-400">Tổng</span>
            </>
          )}
        </div>
      </div>

      {/* Legend - Stacked nicely */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 w-full xl:w-auto">
        {data.map((item, i) => (
          <div
            key={i}
            className={`flex items-center gap-2 text-xs p-1.5 rounded transition-colors ${hoveredSlice === item ? 'bg-slate-50' : ''}`}
            onMouseEnter={() => setHoveredSlice(item)}
            onMouseLeave={() => setHoveredSlice(null)}
          >
            <div
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: item.color }}
            ></div>
            <div className="flex flex-col">
              <span className="text-slate-500 font-medium">{item.label}</span>
              <span className="font-bold text-slate-800">{item.value}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
