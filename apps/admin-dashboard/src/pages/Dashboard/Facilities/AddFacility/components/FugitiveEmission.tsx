import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { FugitiveItem } from '../types';
import { REFRIGERANTS, DATA_SOURCES } from '../constants';

interface FugitiveEmissionProps {
  items: FugitiveItem[];
  onChange: (items: FugitiveItem[]) => void;
  errors: Record<string, string>;
  onValidate?: (field: string) => void;
  path: string; // e.g. 'fugitiveEmissions'
}

export const FugitiveEmission: React.FC<FugitiveEmissionProps> = ({
  items,
  onChange,
  errors,
  onValidate,
  path,
}) => {
  const handleAddRow = () => {
    const newItem: FugitiveItem = {
      sourceName: '',
      refrigerant: '',
      topUpAmount: '',
      quantity: '1',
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
    field: keyof FugitiveItem,
    value: any,
  ) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    onChange(newItems);
  };

  const handleRefrigerantChange = (index: number, name: string) => {
    const gas = REFRIGERANTS.find((g) => g.name === name);
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      refrigerant: name,
      gwp: gas?.gwp,
    };
    onChange(newItems);
  };

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-3">
        <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-purple-500"></div>
          Nguồn phân tán, rò rỉ (Refrigerants)
        </h5>
        <button
          onClick={handleAddRow}
          className="text-xs bg-emerald-600 text-white hover:bg-emerald-700 px-3 py-1.5 rounded font-medium flex items-center gap-1"
        >
          <Plus size={14} /> Thêm gas
        </button>
      </div>
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-white border-b border-slate-100">
            <tr>
              <th className="p-4 flex-1 text-slate-500 font-bold uppercase tracking-wider whitespace-nowrap">
                Nguồn phát tán <span className="text-rose-500">*</span>
              </th>
              <th className="p-4 w-48 text-slate-500 font-bold uppercase tracking-wider whitespace-nowrap">
                Môi chất lạnh <span className="text-rose-500">*</span>
              </th>
              <th className="p-4 w-32 text-center text-slate-500 font-bold uppercase tracking-wider whitespace-nowrap">
                Lượng nạp (Kg) <span className="text-rose-500">*</span>
              </th>
              <th className="p-4 w-24 text-center text-slate-500 font-bold uppercase tracking-wider whitespace-nowrap">
                Số lượng <span className="text-rose-500">*</span>
              </th>
              <th className="p-4 w-48 text-slate-500 font-bold uppercase tracking-wider whitespace-nowrap">
                Nguồn dữ liệu <span className="text-rose-500">*</span>
              </th>
              <th className="p-4 w-10 text-center"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item, idx) => (
              <tr
                key={idx}
                className="hover:bg-slate-50 transition-colors group/row"
              >
                <td className="p-3">
                  <input
                    id={`${path}.${idx}.sourceName`}
                    className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                      errors[`${path}.${idx}.sourceName`]
                        ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                        : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                    }`}
                    placeholder="VD: Máy lạnh văn phòng..."
                    value={item.sourceName}
                    onChange={(e) =>
                      handleChange(idx, 'sourceName', e.target.value)
                    }
                    onBlur={() => onValidate?.(`${path}.${idx}.sourceName`)}
                  />
                  {errors[`${path}.${idx}.sourceName`] && (
                    <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                      {errors[`${path}.${idx}.sourceName`]}
                    </div>
                  )}
                </td>
                <td className="p-3">
                  <select
                    id={`${path}.${idx}.refrigerant`}
                    className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                      errors[`${path}.${idx}.refrigerant`]
                        ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                        : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                    }`}
                    value={item.refrigerant}
                    onChange={(e) =>
                      handleRefrigerantChange(idx, e.target.value)
                    }
                    onBlur={() => onValidate?.(`${path}.${idx}.refrigerant`)}
                  >
                    <option value="">-- Chọn môi chất --</option>
                    {REFRIGERANTS.map((r) => (
                      <option key={r.name} value={r.name}>
                        {r.name} (GWP: {r.gwp})
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-3">
                  <input
                    id={`${path}.${idx}.topUpAmount`}
                    type="number"
                    min="0"
                    step="0.01"
                    className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                      errors[`${path}.${idx}.topUpAmount`]
                        ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                        : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                    }`}
                    placeholder="0.00"
                    value={item.topUpAmount}
                    onChange={(e) =>
                      handleChange(idx, 'topUpAmount', e.target.value)
                    }
                    onBlur={() => onValidate?.(`${path}.${idx}.topUpAmount`)}
                  />
                  {errors[`${path}.${idx}.topUpAmount`] && (
                    <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                      {errors[`${path}.${idx}.topUpAmount`]}
                    </div>
                  )}
                </td>
                <td className="p-3">
                  <input
                    id={`${path}.${idx}.quantity`}
                    type="number"
                    min="0"
                    step="1"
                    className={`w-full bg-white border rounded-xl px-3 py-2 text-center text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                      errors[`${path}.${idx}.quantity`]
                        ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                        : 'border-slate-200 text-black focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                    }`}
                    value={item.quantity}
                    onChange={(e) =>
                      handleChange(idx, 'quantity', e.target.value)
                    }
                    onBlur={() => onValidate?.(`${path}.${idx}.quantity`)}
                  />
                  {errors[`${path}.${idx}.quantity`] && (
                    <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                      {errors[`${path}.${idx}.quantity`]}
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
                  colSpan={6}
                  className="p-6 text-center text-slate-400 italic"
                >
                  Chưa có dữ liệu. Nhấn "Thêm gas" để bắt đầu.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
