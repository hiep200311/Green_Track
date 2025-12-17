import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface FilterSelectProps {
  label: string;
  icon: React.ElementType;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  options: { value: string; label: string }[];
  onValueChange?: (value: string) => void;
}

export const FilterSelect: React.FC<FilterSelectProps> = ({
  label,
  icon: Icon,
  value,
  defaultValue,
  placeholder,
  options,
  onValueChange,
}) => {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold uppercase tracking-wide text-black flex items-center gap-1.5 ml-1">
        <Icon className="h-3.5 w-3.5" /> {label}
      </label>
      <Select
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
      >
        <SelectTrigger className="w-full bg-white border-slate-200 h-10 px-3 py-2 text-sm text-slate-900 font-medium ring-offset-background focus:ring-2 focus:ring-slate-400 focus:outline-none rounded-lg shadow-sm hover:bg-slate-50 transition-colors">
          <SelectValue placeholder={placeholder} className="text-slate-900" />
        </SelectTrigger>
        <SelectContent className="rounded-lg shadow-lg border-slate-100 bg-white">
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="cursor-pointer focus:bg-slate-100 text-slate-900 font-medium py-2.5 pl-8 pr-2 text-sm my-0.5 rounded-md"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
