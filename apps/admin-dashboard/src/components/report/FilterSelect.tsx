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
    <div className="space-y-2">
      <label className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
        <Icon className="h-4 w-4" /> {label}
      </label>
      <Select
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
      >
        <SelectTrigger className="bg-background">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
