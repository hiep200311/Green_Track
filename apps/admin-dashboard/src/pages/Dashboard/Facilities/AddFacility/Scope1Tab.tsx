import React from 'react';
import { Flame, Plus, Trash2 } from 'lucide-react';
import { FacilityFormData } from './types';
import {
  FIXED_FUELS,
  MOBILE_FUELS,
  REFRIGERANTS,
  DATA_SOURCES,
} from './constants';

interface Scope1TabProps {
  form: FacilityFormData;
  onDeepChange: (
    list: keyof FacilityFormData,
    index: number,
    field: string,
    value: any,
  ) => void;
  onAddRow: (list: keyof FacilityFormData, template: any) => void;
  onRemoveRow: (list: keyof FacilityFormData, index: number) => void;
  setForm: React.Dispatch<React.SetStateAction<FacilityFormData>>;
  enabledCategories?: string[];
  errors?: Record<string, string>;
  onValidate?: (field: string) => void;
}

const SectionCard: React.FC<{
  title: string;
  subtitle?: string;
  icon: any;
  children: React.ReactNode;
}> = ({ title, subtitle, icon: Icon, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/80">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm text-emerald-600">
          <Icon size={20} strokeWidth={2.5} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

const Scope1Tab: React.FC<Scope1TabProps> = ({
  form,
  onDeepChange,
  onAddRow,
  onRemoveRow,
  setForm,
  enabledCategories = [],
  errors = {},
  onValidate,
}) => {
  // State for bulk wastewater data source selection
  const [wastewaterDataSource, setWastewaterDataSource] =
    React.useState<string>('');

  // Handler to bulk update wastewater data source
  const handleWastewaterDataSourceChange = (value: string) => {
    setWastewaterDataSource(value);
    // Update dataSource for all 12 months
    const updatedWastewater = form.wastewater.map((month) => ({
      ...month,
      dataSource: value,
    }));
    setForm({ ...form, wastewater: updatedWastewater });
  };

  return (
    <div>
      <SectionCard
        title="Scope 1 - Phát thải trực tiếp"
        subtitle="Nguồn phát thải từ quá trình đốt nhiên liệu, rò rỉ và xử lý chất thải"
        icon={Flame}
      >
        {/* NGUỒN CỐ ĐỊNH */}
        {isCategoryEnabled('S1_STATIONARY') && (
          <div className="mb-8">
            <div className="flex justify-between items-center mb-3">
              <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                Nguồn đốt cháy cố định
              </h5>
              <button
                onClick={() =>
                  onAddRow('fixedCombustion', {
                    fuelType: '',
                    unit: '',
                    activityData: '',
                    dataSource: '',
                  })
                }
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
                  {form.fixedCombustion.map((item, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-slate-50 transition-colors group/row"
                    >
                      <td className="p-3">
                        <select
                          id={`fixedCombustion.${idx}.fuelType`}
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`fixedCombustion.${idx}.fuelType`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          value={item.fuelType}
                          onChange={(e) => {
                            const fuel = FIXED_FUELS.find(
                              (f) => f.name === e.target.value,
                            );
                            const newItems = [...form.fixedCombustion];
                            newItems[idx] = {
                              ...newItems[idx],
                              fuelType: e.target.value,
                              unit: fuel?.unit || '',
                              factor: fuel?.factor,
                            };
                            setForm({ ...form, fixedCombustion: newItems });
                          }}
                          onBlur={() =>
                            onValidate?.(`fixedCombustion.${idx}.fuelType`)
                          }
                        >
                          <option value="">-- Chọn nhiên liệu --</option>
                          {FIXED_FUELS.map((f) => (
                            <option key={f.name} value={f.name}>
                              {f.name}
                            </option>
                          ))}
                        </select>
                        {errors[`fixedCombustion.${idx}.fuelType`] && (
                          <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                            {errors[`fixedCombustion.${idx}.fuelType`]}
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
                          id={`fixedCombustion.${idx}.activityData`}
                          type="number"
                          min="0"
                          step="0.01"
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`fixedCombustion.${idx}.activityData`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          placeholder="0.00"
                          value={item.activityData}
                          onChange={(e) => {
                            let value = e.target.value;
                            // Allow empty string to clear the field
                            if (value !== '') {
                              // Ensure only numbers (and one decimal point) are entered if type="number" isn't enough
                            }
                            onDeepChange(
                              'fixedCombustion',
                              idx,
                              'activityData',
                              value,
                            );
                          }}
                          onBlur={() =>
                            onValidate?.(`fixedCombustion.${idx}.activityData`)
                          }
                        />
                        {errors[`fixedCombustion.${idx}.activityData`] && (
                          <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                            {errors[`fixedCombustion.${idx}.activityData`]}
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <select
                          id={`fixedCombustion.${idx}.dataSource`}
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`fixedCombustion.${idx}.dataSource`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          value={item.dataSource}
                          onChange={(e) =>
                            onDeepChange(
                              'fixedCombustion',
                              idx,
                              'dataSource',
                              e.target.value,
                            )
                          }
                          onBlur={() =>
                            onValidate?.(`fixedCombustion.${idx}.dataSource`)
                          }
                        >
                          <option value="">-- Chọn nguồn --</option>
                          {DATA_SOURCES.map((d) => (
                            <option key={d.code} value={d.code}>
                              {d.label}
                            </option>
                          ))}
                        </select>
                        {errors[`fixedCombustion.${idx}.dataSource`] && (
                          <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                            {errors[`fixedCombustion.${idx}.dataSource`]}
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => onRemoveRow('fixedCombustion', idx)}
                          className="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {form.fixedCombustion.length === 0 && (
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
        )}

        {/* NGUỒN DI ĐỘNG */}
        {isCategoryEnabled('S1_MOBILE') && (
          <div className="mb-8">
            <div className="flex justify-between items-center mb-3">
              <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                Nguồn đốt cháy di động
              </h5>
              <button
                onClick={() =>
                  onAddRow('mobileCombustion', {
                    fuelType: '',
                    unit: '',
                    activityData: '',
                    dataSource: '',
                  })
                }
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
                  {form.mobileCombustion.map((item, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-slate-50 transition-colors group/row"
                    >
                      <td className="p-3">
                        <select
                          id={`mobileCombustion.${idx}.fuelType`}
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`mobileCombustion.${idx}.fuelType`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          value={item.fuelType}
                          onChange={(e) => {
                            const fuel = MOBILE_FUELS.find(
                              (f) => f.name === e.target.value,
                            );
                            const newItems = [...form.mobileCombustion];
                            newItems[idx] = {
                              ...newItems[idx],
                              fuelType: e.target.value,
                              unit: fuel?.unit || '',
                              factor: fuel?.factor,
                            };
                            setForm({ ...form, mobileCombustion: newItems });
                          }}
                          onBlur={() =>
                            onValidate?.(`mobileCombustion.${idx}.fuelType`)
                          }
                        >
                          <option value="">-- Chọn nhiên liệu --</option>
                          {MOBILE_FUELS.map((f) => (
                            <option key={f.name} value={f.name}>
                              {f.name}
                            </option>
                          ))}
                        </select>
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
                          id={`mobileCombustion.${idx}.activityData`}
                          type="number"
                          min="0"
                          step="0.01"
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`mobileCombustion.${idx}.activityData`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          placeholder="0.00"
                          value={item.activityData}
                          onChange={(e) => {
                            let value = e.target.value;
                            onDeepChange(
                              'mobileCombustion',
                              idx,
                              'activityData',
                              value,
                            );
                          }}
                          onBlur={() =>
                            onValidate?.(`mobileCombustion.${idx}.activityData`)
                          }
                        />
                        {errors[`mobileCombustion.${idx}.activityData`] && (
                          <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                            {errors[`mobileCombustion.${idx}.activityData`]}
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <select
                          id={`mobileCombustion.${idx}.dataSource`}
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`mobileCombustion.${idx}.dataSource`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          value={item.dataSource}
                          onChange={(e) =>
                            onDeepChange(
                              'mobileCombustion',
                              idx,
                              'dataSource',
                              e.target.value,
                            )
                          }
                          onBlur={() =>
                            onValidate?.(`mobileCombustion.${idx}.dataSource`)
                          }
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
                          onClick={() => onRemoveRow('mobileCombustion', idx)}
                          className="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {form.mobileCombustion.length === 0 && (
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
        )}

        {/* PHÂN TÁN / RÒ RỈ */}
        {isCategoryEnabled('S1_FUGITIVE') && (
          <div className="mb-8">
            <div className="flex justify-between items-center mb-3">
              <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                Nguồn phân tán, rò rỉ (Refrigerants)
              </h5>
              <button
                onClick={() =>
                  onAddRow('fugitiveEmissions', {
                    sourceName: '',
                    refrigerant: '',
                    topUpAmount: '',
                    quantity: '1',
                    dataSource: '',
                  })
                }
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
                  {form.fugitiveEmissions.map((item, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-slate-50 transition-colors group/row"
                    >
                      <td className="p-3">
                        <input
                          id={`fugitiveEmissions.${idx}.sourceName`}
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`fugitiveEmissions.${idx}.sourceName`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          placeholder="VD: Máy lạnh văn phòng..."
                          value={item.sourceName}
                          onChange={(e) =>
                            onDeepChange(
                              'fugitiveEmissions',
                              idx,
                              'sourceName',
                              e.target.value,
                            )
                          }
                          onBlur={() =>
                            onValidate?.(`fugitiveEmissions.${idx}.sourceName`)
                          }
                        />
                        {errors[`fugitiveEmissions.${idx}.sourceName`] && (
                          <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                            {errors[`fugitiveEmissions.${idx}.sourceName`]}
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <select
                          id={`fugitiveEmissions.${idx}.refrigerant`}
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`fugitiveEmissions.${idx}.refrigerant`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          value={item.refrigerant}
                          onChange={(e) => {
                            const gas = REFRIGERANTS.find(
                              (g) => g.name === e.target.value,
                            );
                            const newItems = [...form.fugitiveEmissions];
                            newItems[idx] = {
                              ...newItems[idx],
                              refrigerant: e.target.value,
                              gwp: gas?.gwp,
                            };
                            setForm({ ...form, fugitiveEmissions: newItems });
                          }}
                          onBlur={() =>
                            onValidate?.(`fugitiveEmissions.${idx}.refrigerant`)
                          }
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
                          id={`fugitiveEmissions.${idx}.topUpAmount`}
                          type="number"
                          min="0"
                          step="0.01"
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`fugitiveEmissions.${idx}.topUpAmount`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          placeholder="0.00"
                          value={item.topUpAmount}
                          onChange={(e) => {
                            let value = e.target.value;
                            onDeepChange(
                              'fugitiveEmissions',
                              idx,
                              'topUpAmount',
                              value,
                            );
                          }}
                          onBlur={() =>
                            onValidate?.(`fugitiveEmissions.${idx}.topUpAmount`)
                          }
                        />
                        {errors[`fugitiveEmissions.${idx}.topUpAmount`] && (
                          <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                            {errors[`fugitiveEmissions.${idx}.topUpAmount`]}
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <input
                          id={`fugitiveEmissions.${idx}.quantity`}
                          type="number"
                          min="0"
                          step="1"
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-center text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`fugitiveEmissions.${idx}.quantity`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 text-black focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          value={item.quantity}
                          onChange={(e) => {
                            let value = e.target.value;
                            onDeepChange(
                              'fugitiveEmissions',
                              idx,
                              'quantity',
                              value,
                            );
                          }}
                          onBlur={() =>
                            onValidate?.(`fugitiveEmissions.${idx}.quantity`)
                          }
                        />
                        {errors[`fugitiveEmissions.${idx}.quantity`] && (
                          <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                            {errors[`fugitiveEmissions.${idx}.quantity`]}
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <select
                          id={`fugitiveEmissions.${idx}.dataSource`}
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`fugitiveEmissions.${idx}.dataSource`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          value={item.dataSource}
                          onChange={(e) =>
                            onDeepChange(
                              'fugitiveEmissions',
                              idx,
                              'dataSource',
                              e.target.value,
                            )
                          }
                          onBlur={() =>
                            onValidate?.(`fugitiveEmissions.${idx}.dataSource`)
                          }
                        >
                          <option value="">-- Chọn nguồn --</option>
                          {DATA_SOURCES.map((d) => (
                            <option key={d.code} value={d.code}>
                              {d.label}
                            </option>
                          ))}
                        </select>
                        {errors[`fugitiveEmissions.${idx}.dataSource`] && (
                          <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                            {errors[`fugitiveEmissions.${idx}.dataSource`]}
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => onRemoveRow('fugitiveEmissions', idx)}
                          className="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {form.fugitiveEmissions.length === 0 && (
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
        )}

        {/* XỬ LÝ NƯỚC THẢI */}
        {/* XỬ LÝ NƯỚC THẢI */}
        {isCategoryEnabled('S1_WASTEWATER') && (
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
                  onChange={(e) =>
                    handleWastewaterDataSourceChange(e.target.value)
                  }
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
                      Số lượng nhân viên{' '}
                      <span className="text-rose-500">*</span>
                    </th>
                    <th className="p-4 flex-1 text-slate-500 font-bold uppercase tracking-wider whitespace-nowrap">
                      Nguồn dữ liệu <span className="text-rose-500">*</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {form.wastewater.map((m, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-slate-50 transition-colors group/row"
                    >
                      <td className="p-4 font-bold text-slate-700">
                        Tháng {m.month}
                      </td>
                      <td className="p-4">
                        <input
                          id={`wastewater.${idx}.val1`}
                          type="number"
                          min="0"
                          step="1"
                          placeholder="Nhập số ngày"
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`wastewater.${idx}.val1`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          value={m.val1}
                          onChange={(e) => {
                            let value = e.target.value;
                            onDeepChange('wastewater', idx, 'val1', value);
                          }}
                          onBlur={() => onValidate?.(`wastewater.${idx}.val1`)}
                        />
                        {errors[`wastewater.${idx}.val1`] && (
                          <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                            {errors[`wastewater.${idx}.val1`]}
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <input
                          id={`wastewater.${idx}.val2`}
                          type="number"
                          min="0"
                          step="1"
                          placeholder="Nhập số nhân viên"
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`wastewater.${idx}.val2`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          value={m.val2}
                          onChange={(e) => {
                            let value = e.target.value;
                            onDeepChange('wastewater', idx, 'val2', value);
                          }}
                          onBlur={() => onValidate?.(`wastewater.${idx}.val2`)}
                        />
                        {errors[`wastewater.${idx}.val2`] && (
                          <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                            {errors[`wastewater.${idx}.val2`]}
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <select
                          id={`wastewater.${idx}.dataSource`}
                          className={`w-full bg-white border rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 ${
                            errors[`wastewater.${idx}.dataSource`]
                              ? 'border-rose-300 bg-rose-50/30 focus:border-rose-500 focus:ring-rose-500/10'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10 hover:border-slate-300'
                          }`}
                          value={m.dataSource || ''}
                          onChange={(e) => {
                            let value = e.target.value;
                            onDeepChange(
                              'wastewater',
                              idx,
                              'dataSource',
                              value,
                            );
                          }}
                          onBlur={() =>
                            onValidate?.(`wastewater.${idx}.dataSource`)
                          }
                        >
                          <option value="">-- Chọn nguồn --</option>
                          {DATA_SOURCES.map((d) => (
                            <option key={d.code} value={d.code}>
                              {d.label}
                            </option>
                          ))}
                        </select>
                        {errors[`wastewater.${idx}.dataSource`] && (
                          <div className="text-red-500 text-[10px] mt-1 ml-1 font-medium">
                            {errors[`wastewater.${idx}.dataSource`]}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
};

export default Scope1Tab;
