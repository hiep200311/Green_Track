import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CombustionItem } from '../types';
import { FIXED_FUELS, DATA_SOURCES } from '../constants';

interface FixedCombustionProps {
  items: CombustionItem[];
  onChange: (items: CombustionItem[]) => void;
  errors: Record<string, string>;
  onValidate?: (field: string) => void;
  path: string; // e.g. 'fixedCombustion'
}

export const FixedCombustion: React.FC<FixedCombustionProps> = ({
  items,
  onChange,
  errors,
  onValidate,
  path,
}) => {
  const handleAddRow = () => {
    const newItem: CombustionItem = {
      fuelType: '',
      unit: '',
      activityData: '',
      dataSource: '',
    };
    onChange([...items, newItem]);
  };

  const handleRemoveRow = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    onChange(newItems);
  };

  const handleChange = (
    index: number,
    field: keyof CombustionItem,
    value: any,
  ) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    onChange(newItems);
  };

  const handleFuelChange = (index: number, fuelName: string) => {
    const fuel = FIXED_FUELS.find((f) => f.name === fuelName);
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      fuelType: fuelName,
      unit: fuel?.unit || '',
      factor: fuel?.factor,
    };
    onChange(newItems);
  };

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-3">
        <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-orange-500"></div>
          Nguồn đốt cháy cố định
        </h5>
        <button
          onClick={handleAddRow}
          className="text-xs bg-emerald-600 text-white hover:bg-emerald-700 px-3 py-1.5 rounded font-medium flex items-center gap-1"
        >
          <Plus size={14} /> Thêm nguồn
        </button>
      </div>
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-white border-b border-slate-100">
            <tr>
              <th className="p-4 w-60 text-slate-500 font-bold uppercase tracking-wider whitespace-nowrap">
                Loại nhiên liệu <span className="text-rose-500">*</span>
              </th>
              <th className="p-4 w-28 text-slate-500 font-bold uppercase tracking-wider whitespace-nowrap">
                Đơn vị
              </th>
              <th className="p-4 flex-1 text-slate-500 font-bold uppercase tracking-wider whitespace-nowrap">
                Số liệu hoạt động <span className="text-rose-500">*</span>
              </th>
              <th className="p-4 w-48 text-slate-500 font-bold uppercase tracking-wider whitespace-nowrap">
                Nguồn dữ liệu <span className="text-rose-500">*</span>
              </th>
              <th className="p-4 w-12 text-center"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item, idx) => (
              <tr
                key={idx}
                className="hover:bg-slate-50 transition-colors group/row"
              >
                <td className="p-3">
                  <select
                    id={`${path}.${idx}.fuelType`}
                    className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                      errors[`${path}.${idx}.fuelType`]
                        ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                        : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                    }`}
                    value={item.fuelType}
                    onChange={(e) => handleFuelChange(idx, e.target.value)}
                    onBlur={() => onValidate?.(`${path}.${idx}.fuelType`)}
                  >
                    <option value="">-- Chọn nhiên liệu --</option>
                    {FIXED_FUELS.map((f) => (
                      <option key={f.name} value={f.name}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                  {errors[`${path}.${idx}.fuelType`] && (
                    <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                      {errors[`${path}.${idx}.fuelType`]}
                    </div>
                  )}
                </td>
                <td className="p-3">
                  <input
                    disabled
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-center font-medium text-slate-600 shadow-inner"
                    value={item.unit}
                  />
                </td>
                <td className="p-3">
                  <input
                    id={`${path}.${idx}.activityData`}
                    type="number"
                    min="0"
                    step="0.01"
                    className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                      errors[`${path}.${idx}.activityData`]
                        ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                        : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                    }`}
                    placeholder="0.00"
                    value={item.activityData}
                    onChange={(e) =>
                      handleChange(idx, 'activityData', e.target.value)
                    }
                    onBlur={() => onValidate?.(`${path}.${idx}.activityData`)}
                  />
                  {errors[`${path}.${idx}.activityData`] && (
                    <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                      {errors[`${path}.${idx}.activityData`]}
                    </div>
                  )}
                </td>
                <td className="p-3">
                  <select
                    id={`${path}.${idx}.dataSource`}
                    className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                      errors[`${path}.${idx}.dataSource`]
                        ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                        : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                    }`}
                    value={item.dataSource}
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
                <td className="p-3 text-center">
                  <button
                    onClick={() => handleRemoveRow(idx)}
                    className="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="p-6 text-center text-slate-400 italic"
                >
                  Chưa có dữ liệu. Nhấn "Thêm nguồn" để bắt đầu.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
