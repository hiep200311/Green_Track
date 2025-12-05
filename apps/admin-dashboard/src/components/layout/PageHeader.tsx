import React from 'react';
import { LucideIcon } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  iconClassName?: string;
  children?: React.ReactNode;
  className?: string; // Add className as an optional prop
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  icon: Icon,
  iconClassName,
  children,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col gap-4 xs:flex-row xs:items-center xs:justify-between py-4 ${className}`}
    >
      <div className="flex items-start gap-3">
        {Icon && (
          <div
            className={`p-2 rounded-lg text-white shadow-lg ${
              iconClassName || 'bg-primary'
            }`}
          >
            <Icon className="w-6 h-6" />
          </div>
        )}
        <div className="grid gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-slate-500 max-w-2xl">{description}</p>
          )}
        </div>
      </div>
      {children && (
        <div className="flex items-center gap-2 self-start xs:self-auto">
          {children}
        </div>
      )}
    </div>
  );
};
