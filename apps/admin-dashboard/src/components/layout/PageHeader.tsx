import React from 'react';
import { LucideIcon } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  iconClassName?: string;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  icon: Icon,
  iconClassName = 'bg-indigo-900 shadow-indigo-900/20',
  children,
}) => {
  return (
    <header className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-6">
      <div className="flex items-center gap-4">
        {Icon && (
          <div
            className={`p-3 rounded-2xl text-white shadow-lg ${iconClassName}`}
          >
            <Icon className="w-6 h-6" />
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-slate-500 font-medium">{description}</p>
          )}
        </div>
      </div>

      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </header>
  );
};
