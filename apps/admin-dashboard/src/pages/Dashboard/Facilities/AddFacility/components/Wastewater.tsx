import React from 'react';
import { MonthlyData } from '../types';
import { DATA_SOURCES } from '../constants';

interface WastewaterProps {
  items: MonthlyData[];
  onChange: (items: MonthlyData[]) => void;
  errors: Record<string, string>;
  onValidate?: (field: string) => void;
  path: string; // e.g. 'wastewater'
  onItemChange?: (index: number, field: keyof MonthlyData, value: any) => void;
}

export const Wastewater: React.FC<WastewaterProps> = ({
  items,
  onChange,
  errors,
  onValidate,
  path,
  onItemChange,
}) => {
  const [wastewaterDataSource, setWastewaterDataSource] =
    React.useState<string>('');

  const handleWastewaterDataSourceChange = (value: string) => {
    setWastewaterDataSource(value);
    const updatedItems = items.map((month) => ({
      ...month,
      dataSource: value,
    }));
    onChange(updatedItems);
  };

  const handleChange = (
    index: number,
    field: keyof MonthlyData,
    value: any,
  ) => {
    if (onItemChange) {
      onItemChange(index, field, value);
    } else {
      const newItems = [...items];
      newItems[index] = { ...newItems[index], [field]: value };
      onChange(newItems);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-cyan-500"></div>
          Xử lý nước thải sinh hoạt (Theo tháng)
        </h5>
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Thiết lập nguồn chung:
          </label>
          <select
            className="text-xs bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500"
            value={wastewaterDataSource}
            onChange={(e) => handleWastewaterDataSourceChange(e.target.value)}
          >
            <option value="">-- Chọn nguồn --</option>
            {DATA_SOURCES.map((d) => (
              <option key={d.code} value={d.code}>
                {d.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-white border-b border-slate-100">
            <tr>
              <th className="p-4 w-32 text-slate-500 font-bold uppercase tracking-wider whitespace-nowrap">
                Tháng
              </th>
              <th className="p-4 flex-1 text-slate-500 font-bold uppercase tracking-wider whitespace-nowrap">
                Số ngày làm việc <span className="text-rose-500">*</span>
              </th>
              <th className="p-4 flex-1 text-slate-500 font-bold uppercase tracking-wider whitespace-nowrap">
                Số lượng nhân viên <span className="text-rose-500">*</span>
              </th>
              <th className="p-4 flex-1 text-slate-500 font-bold uppercase tracking-wider whitespace-nowrap">
                Nguồn dữ liệu <span className="text-rose-500">*</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((m, idx) => (
              <tr
                key={idx}
                className="hover:bg-slate-50 transition-colors group/row"
              >
                <td className="p-4 font-bold text-slate-700">
                  Tháng {m.month}
                </td>
                <td className="p-4">
                  <input
                    id={`${path}.${idx}.val1`}
                    type="number"
                    min="0"
                    step="1"
                    placeholder="Nhập số ngày"
                    className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                      errors[`${path}.${idx}.val1`]
                        ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                        : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                    }`}
                    value={m.val1}
                    onChange={(e) => handleChange(idx, 'val1', e.target.value)}
                    onBlur={() => onValidate?.(`${path}.${idx}.val1`)}
                  />
                  {errors[`${path}.${idx}.val1`] && (
                    <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                      {errors[`${path}.${idx}.val1`]}
                    </div>
                  )}
                </td>
                <td className="p-4">
                  <input
                    id={`${path}.${idx}.val2`}
                    type="number"
                    min="0"
                    step="1"
                    placeholder="Nhập số nhân viên"
                    className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                      errors[`${path}.${idx}.val2`]
                        ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                        : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                    }`}
                    value={m.val2}
                    onChange={(e) => handleChange(idx, 'val2', e.target.value)}
                    onBlur={() => onValidate?.(`${path}.${idx}.val2`)}
                  />
                  {errors[`${path}.${idx}.val2`] && (
                    <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                      {errors[`${path}.${idx}.val2`]}
                    </div>
                  )}
                </td>
                <td className="p-4">
                  <select
                    id={`${path}.${idx}.dataSource`}
                    className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                      errors[`${path}.${idx}.dataSource`]
                        ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                        : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                    }`}
                    value={m.dataSource || ''}
                    onChange={(e) =>
                      handleChange(idx, 'dataSource', e.target.value)
                    }
                    onBlur={() => onValidate?.(`${path}.${idx}.dataSource`)}
                  >
                    <option value="">-- Chọn nguồn --</option>
                    {DATA_SOURCES.map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                  {errors[`${path}.${idx}.dataSource`] && (
                    <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                      {errors[`${path}.${idx}.dataSource`]}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
