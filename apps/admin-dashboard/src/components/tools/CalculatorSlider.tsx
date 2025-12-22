import React from 'react';
import { cn } from '@/lib/utils';

interface CalculatorSliderProps {
  label: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  className?: string;
  info?: string;
  color?: 'green' | 'blue' | 'purple' | 'orange' | 'slate' | 'red' | 'indigo';
  hideSlider?: boolean;
}

export const CalculatorSlider: React.FC<CalculatorSliderProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  className,
  info,
  color = 'green',
  hideSlider = false
}) => {
  
  const colorMap = {
    green: { bg: 'bg-green-500', border: 'border-green-500', text: 'text-green-700', ring: 'focus-visible:ring-green-500', badge: 'bg-green-100 text-green-700' },
    blue: { bg: 'bg-blue-600', border: 'border-blue-600', text: 'text-blue-700', ring: 'focus-visible:ring-blue-600', badge: 'bg-blue-100 text-blue-700' },
    purple: { bg: 'bg-purple-600', border: 'border-purple-600', text: 'text-purple-700', ring: 'focus-visible:ring-purple-600', badge: 'bg-purple-100 text-purple-700' },
    orange: { bg: 'bg-orange-500', border: 'border-orange-500', text: 'text-orange-700', ring: 'focus-visible:ring-orange-500', badge: 'bg-orange-100 text-orange-700' },
    slate: { bg: 'bg-slate-500', border: 'border-slate-500', text: 'text-slate-700', ring: 'focus-visible:ring-slate-500', badge: 'bg-slate-100 text-slate-700' },
    red: { bg: 'bg-red-500', border: 'border-red-500', text: 'text-red-700', ring: 'focus-visible:ring-red-500', badge: 'bg-red-100 text-red-700' },
    indigo: { bg: 'bg-indigo-600', border: 'border-indigo-600', text: 'text-indigo-700', ring: 'focus-visible:ring-indigo-600', badge: 'bg-indigo-100 text-indigo-700' },
  };

  const currentTheme = colorMap[color] || colorMap.green;
  const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  return (
    <div className={cn("w-full group/slider", className)}>
      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between items-center">
             <div 
                className="text-sm font-semibold text-slate-700 flex items-center gap-2 cursor-pointer select-none" 
                onClick={() => { /* Focus logic */ }}
             >
               {label}
               {info && (
                 <span className="text-slate-400 cursor-help transition-colors hover:text-slate-600" title={info}>
                   <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                 </span>
               )}
             </div>
        </div>
        
        <div className={cn(
            "relative flex items-center w-full bg-white border border-slate-200 rounded-xl transition-all duration-200 shadow-sm overflow-hidden",
            "hover:border-slate-300 hover:shadow",
            "focus-within:border-transparent focus-within:ring-2 focus-within:ring-offset-0",
             currentTheme.ring.replace('focus-visible:', 'focus-within:')
        )}>
           <input
              type="number"
              min={0}
              step={step}
              value={value && value !== 0 ? value : (value === 0 ? 0 : '')} 
              onFocus={(e) => e.target.select()}
              onWheel={(e) => e.currentTarget.blur()}
              onChange={(e) => {
                 if (e.target.value === '') { onChange(0); return; }
                 const val = parseFloat(e.target.value);
                 onChange(isNaN(val) ? 0 : val);
              }}
              className="flex-1 w-full min-w-0 font-bold text-lg text-slate-800 bg-transparent border-none py-2 pl-4 pr-2 focus:ring-0 appearance-none outline-none [-moz-appearance:_textfield] [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none placeholder:text-slate-300"
              placeholder="0"
           />
           {/* Unit Badge */}
           <div className={cn(
             "h-full px-4 flex items-center justify-center text-xs font-bold uppercase tracking-wider bg-slate-50 text-slate-500 border-l border-slate-100 select-none",
             // Optional: subtly tint the badge bg based on theme if desired, or keep neutral for clean look
             // currentTheme.badge
           )}>
             {unit}
           </div>
        </div>
      </div>
      
      {!hideSlider && (
      <div className="relative flex items-center w-full h-5 mt-3 group-hover/slider:cursor-pointer">
        <div className="absolute w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
           <div 
             className={cn("h-full rounded-full transition-all duration-75", currentTheme.bg)} 
             style={{ width: `${percentage}%` }}
           />
        </div>

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={cn(
             "absolute w-full h-full opacity-0 cursor-pointer z-20", 
             currentTheme.ring
          )}
        />
        
        <div 
            className={cn(
                "absolute w-4 h-4 bg-white border-2 rounded-full shadow-sm pointer-events-none z-10 transition-transform duration-100 group-hover/slider:scale-125", 
                currentTheme.border
            )}
            style={{ 
                left: `calc(${percentage}% - 8px)` 
            }}
        />
      </div>
      )}
    </div>
  );
};
