import React, { useState, useMemo } from "react";
import {
  Building2,
  TrendingUp,
  Zap,
  Droplets,
  AlertTriangle,
  MapPin,
  MoreHorizontal,
  ChevronDown,
  Download,
  BrainCircuit,
  Factory,
  Fuel,
  Wind,
  LucideIcon,
  BarChart3,
  Activity,
  CheckCircle2,
  Layers
} from "lucide-react";

// =================================================================
// === TYPES & INTERFACES
// =================================================================

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

interface BadgeProps {
  children: React.ReactNode;
  type?: "success" | "warning" | "danger" | "neutral" | "blue";
}

interface Point {
  x: number;
  y: number;
  value: number;
  label: string;
}

interface InteractiveChartProps {
  data?: number[];
  color?: string;
  id: string;
  yLabels?: string[];
  xLabels?: string[];
}

interface BarData {
  label: string;
  value: number;
  color: string;
}

interface Slice {
  label: string;
  value: number;
  color: string;
}

interface ActivityData {
  icon: LucideIcon | React.FC<React.SVGProps<SVGSVGElement>>;
  label: string;
  val: string;
  unit: string;
  color: string;
}

interface AlertData {
  text: string;
  type: "critical" | "warning";
}

// =================================================================
// === UI COMPONENTS
// =================================================================

const Card: React.FC<CardProps> = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl border border-slate-100 shadow-sm p-6 ${className} transition-all hover:shadow-md`}>
    {children}
  </div>
);

const Badge: React.FC<BadgeProps> = ({ children, type = "neutral" }) => {
  const styles: Record<string, string> = {
    success: "bg-emerald-50 text-emerald-600",
    warning: "bg-amber-50 text-amber-600",
    danger: "bg-red-50 text-red-600",
    neutral: "bg-slate-100 text-slate-600",
    blue: "bg-blue-50 text-blue-600"
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 w-fit ${styles[type]}`}>
      {children}
    </span>
  );
};

const FlameIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.1.2-2.2.5-3.3" />
  </svg>
);

// =================================================================
// === CHART COMPONENTS
// =================================================================

// 1. LINE CHART (Responsive Width)
const InteractiveLineChart: React.FC<InteractiveChartProps> = ({ 
  data = [], 
  color = "#3b82f6", 
  id, 
  yLabels = ["100", "75", "50", "25", "0"],
  xLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Sep", "Dec"]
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
      label: xLabels?.[index] || ""
    }));
  }, [data, xLabels, width, height]);

  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(" ");
  const areaPoints = points.length ? `${polylinePoints} ${width},${height} 0,${height}` : "";

  return (
    <div className="w-full mt-4 flex gap-4">
      <div className="flex flex-col justify-between text-xs text-slate-400 font-medium text-right py-1 h-56">
        {yLabels.map((label, index) => <span key={index}>{label}</span>)}
      </div>

      <div className="flex-1 relative h-56 flex flex-col">
        {hoveredPoint && (
          <div 
            className="absolute z-20 bg-slate-800 text-white text-xs rounded px-2 py-1.5 shadow-xl pointer-events-none transform -translate-x-1/2 -translate-y-full transition-all"
            style={{ left: `${hoveredPoint.x}px`, top: `${hoveredPoint.y - 15}px` }}
          >
            <div className="font-bold text-sm">{hoveredPoint.value}</div>
            <div className="text-[10px] text-slate-300 opacity-80">{hoveredPoint.label}</div>
            <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45"></div>
          </div>
        )}

        <svg viewBox={`0 -${padding} ${width} ${height + padding * 2}`} className="w-full h-full overflow-visible" preserveAspectRatio="none">
          {[0, 0.25, 0.5, 0.75, 1].map((tick, i) => (
            <line key={i} x1="0" y1={tick * height} x2={width} y2={tick * height} stroke="#f1f5f9" strokeWidth="1" strokeDasharray={i < 4 ? "4 4" : "0"} />
          ))}
          <defs>
            <linearGradient id={`grad-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: color, stopOpacity: 0.2 }} />
              <stop offset="100%" style={{ stopColor: color, stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          {areaPoints && <polygon points={areaPoints} fill={`url(#grad-${id})`} />}
          <polyline fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={polylinePoints} className="drop-shadow-sm" />
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="20" fill="transparent" onMouseEnter={() => setHoveredPoint(p)} onMouseLeave={() => setHoveredPoint(null)} className="cursor-pointer" />
              <circle cx={p.x} cy={p.y} r="5" fill="white" stroke={color} strokeWidth="2" className={`pointer-events-none transition-all duration-200 ${hoveredPoint === p ? 'opacity-100 r-6 stroke-[3px]' : 'opacity-0'}`} />
            </g>
          ))}
        </svg>
        <div className="flex justify-between text-[10px] text-slate-400 mt-auto pt-2 border-t border-transparent uppercase font-bold tracking-wider">
          {xLabels.filter((_, i) => i % 2 === 0).map((l, i) => <span key={i}>{l}</span>)} 
        </div>
      </div>
    </div>
  );
};

// 2. BAR CHART (Responsive Width)
const InteractiveBarChart: React.FC = () => {
  const data: BarData[] = [
    { label: "Scope 1", value: 1850, color: "#3b82f6" }, 
    { label: "Scope 2", value: 2650, color: "#6366f1" }, 
    { label: "Scope 3", value: 1700, color: "#a5b4fc" }, 
  ];

  const [hoveredBar, setHoveredBar] = useState<BarData | null>(null);
  const width = 300;
  const height = 160;
  const maxVal = 3000; 
  const yLabels = ["3k", "2.2k", "1.5k", "750", "0"];

  return (
    <div className="w-full mt-4 flex gap-4">
      <div className="flex flex-col justify-between text-xs text-slate-400 font-medium text-right py-1 h-56">
        {yLabels.map((label, index) => <span key={index}>{label}</span>)}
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

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible" preserveAspectRatio="none">
           {[0, 0.25, 0.5, 0.75, 1].map((tick, i) => (
            <line key={i} x1="0" y1={tick * height} x2={width} y2={tick * height} stroke="#f1f5f9" strokeWidth="1" strokeDasharray={i < 4 ? "4 4" : "0"} />
          ))}
          {data.map((item, i) => {
             const barHeight = (item.value / maxVal) * height;
             const barWidth = 60; // Wider bars
             const x = (width / data.length) * i + (width / data.length - barWidth) / 2;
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
          {data.map((d, i) => <span key={i}>{d.label}</span>)}
        </div>
      </div>
    </div>
  );
};

// 3. DONUT CHART (Centered)
const InteractiveDonutChart: React.FC = () => {
  const data: Slice[] = [
    { label: "Gas", value: 32, color: "#3b82f6" }, 
    { label: "Electric", value: 25, color: "#10b981" }, 
    { label: "Diesel", value: 18, color: "#a5b4fc" }, 
    { label: "Water", value: 16, color: "#2dd4bf" }, 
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
            const strokeDashoffset = -((accumulatedPercent / 100) * circumference);
            accumulatedPercent += slice.value;

            return (
              <circle
                key={i}
                cx="20" cy="20" r={radius}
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
              <span className="text-xl font-bold text-slate-900">{hoveredSlice.value}%</span>
              <span className="text-[10px] text-slate-500 font-medium">{hoveredSlice.label}</span>
            </>
          ) : (
             <>
              <span className="text-xl font-bold text-slate-900">100%</span>
              <span className="text-[10px] text-slate-400">Total</span>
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
             <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></div>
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

// =================================================================
// === MAIN DASHBOARD COMPONENT
// =================================================================

const Dashboard: React.FC = () => {
  const activityData: ActivityData[] = [
    { icon: Zap, label: "Electricity", val: "580k", unit: "kWh", color: "text-yellow-600 bg-yellow-100" },
    { icon: FlameIcon, label: "Natural gas", val: "220k", unit: "m³", color: "text-blue-600 bg-blue-100" },
    { icon: Fuel, label: "Diesel", val: "55k", unit: "L", color: "text-indigo-600 bg-indigo-100" },
    { icon: Droplets, label: "Wastewater", val: "30k", unit: "m³", color: "text-teal-600 bg-teal-100" },
    { icon: Wind, label: "Refrigerant", val: "120", unit: "kg", color: "text-slate-600 bg-slate-100" },
  ];

  const alerts: AlertData[] = [
    { text: "Logistics data missing (May)", type: "critical" },
    { text: "High Diesel consumption (+15%)", type: "warning" },
    { text: "Emission factor not set", type: "critical" },
    { text: "Refrigerant refill pending", type: "warning" },
  ];

  return (
    // Full width container that adapts to parent (the 80% body)
    <div className="w-full bg-[#F8F9FB] font-sans text-slate-900 p-6 min-h-screen">
      <div className="w-full space-y-6">

        {/* --- HEADER --- */}
        <header className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-900 p-3 rounded-2xl text-white shadow-lg shadow-indigo-900/20">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">ESG Dashboard</h1>
              <p className="text-sm text-slate-500 font-medium">Environmental Impact Tracker</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {['Year: 2024', 'Facility: All', 'Month: October'].map((filter, idx) => (
              <button key={idx} className="bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 flex items-center gap-2 shadow-sm hover:bg-slate-50 transition-all active:scale-95">
                {filter}
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>
            ))}
             <button className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-indigo-600/20 hover:bg-indigo-700 transition-all active:scale-95 flex items-center gap-2">
                <Download className="w-4 h-4" /> Export Report
              </button>
          </div>
        </header>

        {/* --- TOP ROW: KPIs (3 Equal Columns) --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            
            {/* 1. Overall Emissions */}
            <Card className="flex flex-col justify-between relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-5">
                  <Factory className="w-32 h-32" />
               </div>
               <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-700 text-lg">Total Emissions</h3>
                    <p className="text-xs text-slate-400 font-medium mt-1">Year to Date (YTD)</p>
                  </div>
                  <Badge type="danger">
                      <TrendingUp className="w-3 h-3" /> +12.5%
                  </Badge>
               </div>
               <div className="mt-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-extrabold text-slate-900 tracking-tight">1,240</span>
                    <span className="text-lg font-bold text-slate-500">tCO₂e</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden">
                    <div className="bg-indigo-600 h-full rounded-full" style={{ width: '65%' }}></div>
                  </div>
                  <p className="text-xs text-slate-400 mt-2 font-medium">65% of annual budget used</p>
               </div>
            </Card>

            {/* 2. Stats Grid (Sources & Score) */}
            <div className="grid grid-cols-2 gap-6">
               <Card className="flex flex-col justify-center items-center text-center relative group hover:border-indigo-200 cursor-default">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-full mb-3 group-hover:scale-110 transition-transform">
                    <Layers className="w-6 h-6" />
                  </div>
                  <span className="text-3xl font-extrabold text-slate-900">12</span>
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">Sources</span>
                  <div className="mt-2 px-2 py-1 bg-slate-100 text-slate-500 text-[10px] rounded-md font-bold">Active</div>
               </Card>
               <Card className="flex flex-col justify-center items-center text-center relative group hover:border-emerald-200 cursor-default">
                   <div className="p-3 bg-emerald-50 text-emerald-600 rounded-full mb-3 group-hover:scale-110 transition-transform">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <span className="text-3xl font-extrabold text-slate-900">86%</span>
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">Data Score</span>
                  <div className="mt-2 px-2 py-1 bg-emerald-100 text-emerald-700 text-[10px] rounded-md font-bold">Excellent</div>
               </Card>
            </div>

            {/* 3. Breakdown Donut */}
            <Card className="flex flex-col">
                <div className="flex justify-between items-center mb-2">
                   <h3 className="font-bold text-slate-700 text-lg">Breakdown</h3>
                   <MoreHorizontal className="w-5 h-5 text-slate-300 cursor-pointer hover:text-slate-500 transition-colors" />
                </div>
                <div className="flex-1">
                   <InteractiveDonutChart />
                </div>
            </Card>
        </div>

        {/* --- MIDDLE ROW: CHARTS (3 Columns) --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Chart 1: Bar */}
            <Card className="flex flex-col">
                <div className="flex justify-between items-center">
                   <div>
                     <h3 className="font-bold text-slate-800 text-lg">By Scope</h3>
                     <p className="text-xs text-slate-400 font-medium">Emissions breakdown</p>
                   </div>
                   <div className="p-2 bg-slate-50 rounded-lg">
                     <BarChart3 className="w-5 h-5 text-slate-400" />
                   </div>
                </div>
                <InteractiveBarChart />
            </Card>

            {/* Chart 2: Line Trend */}
            <Card className="flex flex-col">
                <div className="flex justify-between items-center">
                   <div>
                     <h3 className="font-bold text-slate-800 text-lg">Trend</h3>
                     <p className="text-xs text-slate-400 font-medium">Monthly emissions</p>
                   </div>
                   <div className="p-2 bg-slate-50 rounded-lg">
                     <Activity className="w-5 h-5 text-slate-400" />
                   </div>
                </div>
                <InteractiveLineChart 
                   color="#6366f1" 
                   id="chart1" 
                   yLabels={["100", "75", "50", "25", "0"]}
                   data={[15, 35, 25, 45, 30, 60, 55, 40, 20]}
                   xLabels={["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"]}
                />
            </Card>

            {/* Chart 3: Intensity Trend */}
            <Card className="flex flex-col">
                <div className="flex justify-between items-center">
                   <div>
                     <h3 className="font-bold text-slate-800 text-lg">Intensity</h3>
                     <p className="text-xs text-slate-400 font-medium">Per production unit</p>
                   </div>
                   <div className="p-2 bg-slate-50 rounded-lg">
                     <Zap className="w-5 h-5 text-slate-400" />
                   </div>
                </div>
                <InteractiveLineChart 
                   color="#10b981" 
                   id="chart2" 
                   yLabels={["1.5", "1.0", "0.5", "0.0"]}
                   data={[80, 70, 65, 60, 55, 45, 40, 35, 30]}
                   xLabels={["Q1", "Q2", "Q3", "Q4", "Q1", "Q2", "Q3", "Q4", "Now"]}
                />
            </Card>
        </div>

        {/* --- BOTTOM ROW: DETAILS (3 Columns) --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* 1. Activity Data */}
            <Card>
               <h3 className="font-bold text-slate-800 text-lg mb-5">Activity Log</h3>
               <div className="space-y-3">
                  {activityData.map((item, i) => (
                     <div key={i} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group">
                        <div className="flex items-center gap-3">
                           <div className={`p-2 rounded-lg ${item.color}`}>
                              <item.icon className="w-4 h-4" />
                           </div>
                           <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">{item.label}</span>
                        </div>
                        <div className="text-right">
                           <span className="text-sm font-bold text-slate-900">{item.val}</span>
                           <span className="text-[10px] text-slate-400 ml-1">{item.unit}</span>
                        </div>
                     </div>
                  ))}
               </div>
            </Card>

            {/* 2. Facility Info */}
            <Card className="bg-slate-50 border-slate-200">
                <h3 className="font-bold text-slate-800 text-lg mb-5">Primary Facility</h3>
                <div className="space-y-6">
                   <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Location</span>
                      <div className="flex items-start gap-2 text-slate-800 text-sm font-medium bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                         <MapPin className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
                         <div>
                           122 Greenway Blvd,<br/>Springfield, USA
                         </div>
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div>
                         <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Area</span>
                         <div className="flex items-center gap-2 text-sm text-slate-700 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                            <Building2 className="w-4 h-4 text-slate-400" />
                            <span className="font-bold">100k m²</span>
                         </div>
                      </div>
                      <div>
                         <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Buildings</span>
                         <div className="flex items-center gap-2 text-sm text-slate-700 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                            <Factory className="w-4 h-4 text-slate-400" />
                            <span className="font-bold">03</span>
                         </div>
                      </div>
                   </div>
                </div>
            </Card>

            {/* 3. Alerts */}
            <Card className="bg-red-50/40 border-red-100">
               <h3 className="font-bold text-slate-900 text-lg mb-5 flex items-center gap-2">
                  <div className="bg-red-100 p-1.5 rounded-lg">
                     <AlertTriangle className="w-4 h-4 text-red-600" />
                  </div>
                  Alerts
               </h3>
               <div className="space-y-3">
                  {alerts.map((alert, i) => (
                     <div key={i} className="flex items-start gap-3 p-3 bg-white rounded-xl border border-red-50 shadow-sm">
                        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${alert.type === 'critical' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'bg-amber-500'}`}></div>
                        <p className="text-sm text-slate-700 font-medium leading-tight">{alert.text}</p>
                     </div>
                  ))}
               </div>
               <button className="w-full mt-6 py-2.5 text-xs font-bold text-red-600 bg-white border border-red-100 rounded-xl hover:bg-red-50 transition-colors shadow-sm">
                  Open Resolution Center
               </button>
            </Card>

        </div>

      </div>
    </div>
  );
};

export default Dashboard;