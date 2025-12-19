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
}) => {
  // State cho nguồn dữ liệu nước thải (áp dụng cho tất cả 12 tháng)
  const [wastewaterDataSource, setWastewaterDataSource] =
    React.useState<string>('');

  // Check if category is enabled
  const isCategoryEnabled = (categoryCode: string) => {
    return (
      enabledCategories.length === 0 || enabledCategories.includes(categoryCode)
    );
  };

  // Handler thay đổi nguồn dữ liệu nước thải
  const handleWastewaterDataSourceChange = (value: string) => {
    setWastewaterDataSource(value);
    // Cập nhật dataSource cho tất cả 12 tháng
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
                <thead className="bg-slate-50 font-semibold text-slate-600 text-xs uppercase">
                  <tr>
                    <th className="p-3">
                      Loại nhiên liệu <span className="text-red-500">*</span>
                    </th>
                    <th className="p-3 w-24">Đơn vị</th>
                    <th className="p-3">
                      Số liệu hoạt động <span className="text-red-500">*</span>
                    </th>
                    <th className="p-3">
                      Nguồn dữ liệu <span className="text-red-500">*</span>
                    </th>
                    <th className="p-3 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {form.fixedCombustion.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-3">
                        <select
                          id={`fixedCombustion.${idx}.fuelType`}
                          className={`w-full border rounded p-2 text-black focus:outline-none focus:ring-1 ${
                            errors[`fixedCombustion.${idx}.fuelType`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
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
                        >
                          <option value="">-- Chọn nhiên liệu --</option>
                          {FIXED_FUELS.map((f) => (
                            <option key={f.name} value={f.name}>
                              {f.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3">
                        <input
                          disabled
                          className="w-full bg-slate-100 border text-black border-slate-200 rounded p-2 text-center text-xs"
                          value={item.unit}
                        />
                      </td>
                      <td className="p-3">
                        <input
                          id={`fixedCombustion.${idx}.activityData`}
                          type="number"
                          min="0"
                          step="0.01"
                          className={`w-full border rounded p-2 text-black focus:outline-none focus:ring-1 ${
                            errors[`fixedCombustion.${idx}.activityData`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
                          }`}
                          placeholder="0.00"
                          value={item.activityData}
                          onChange={(e) => {
                            const value =
                              e.target.value === ''
                                ? ''
                                : parseFloat(e.target.value).toString();
                            onDeepChange(
                              'fixedCombustion',
                              idx,
                              'activityData',
                              value,
                            );
                          }}
                        />
                      </td>
                      <td className="p-3">
                        <select
                          id={`fixedCombustion.${idx}.dataSource`}
                          className={`w-full border rounded p-2 text-black focus:outline-none focus:ring-1 ${
                            errors[`fixedCombustion.${idx}.dataSource`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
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
                          onClick={() => onRemoveRow('fixedCombustion', idx)}
                          className="text-slate-400 hover:text-red-600"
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
                <thead className="bg-slate-50 font-semibold text-slate-600 text-xs uppercase">
                  <tr>
                    <th className="p-3">
                      Loại nhiên liệu <span className="text-red-500">*</span>
                    </th>
                    <th className="p-3 w-24">Đơn vị</th>
                    <th className="p-3">
                      Số liệu hoạt động <span className="text-red-500">*</span>
                    </th>
                    <th className="p-3">
                      Nguồn dữ liệu <span className="text-red-500">*</span>
                    </th>
                    <th className="p-3 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {form.mobileCombustion.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-3">
                        <select
                          id={`mobileCombustion.${idx}.fuelType`}
                          className={`w-full border rounded p-2 text-black focus:outline-none focus:ring-1 ${
                            errors[`mobileCombustion.${idx}.fuelType`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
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
                          className="w-full bg-slate-100 border border-slate-200 text-black rounded p-2 text-center text-xs"
                          value={item.unit}
                        />
                      </td>
                      <td className="p-3">
                        <input
                          id={`mobileCombustion.${idx}.activityData`}
                          type="number"
                          min="0"
                          step="0.01"
                          className={`w-full border rounded p-2 text-black focus:outline-none focus:ring-1 ${
                            errors[`mobileCombustion.${idx}.activityData`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
                          }`}
                          placeholder="0.00"
                          value={item.activityData}
                          onChange={(e) => {
                            const value =
                              e.target.value === ''
                                ? ''
                                : parseFloat(e.target.value).toString();
                            onDeepChange(
                              'mobileCombustion',
                              idx,
                              'activityData',
                              value,
                            );
                          }}
                        />
                      </td>
                      <td className="p-3">
                        <select
                          id={`mobileCombustion.${idx}.dataSource`}
                          className={`w-full border rounded p-2 text-black focus:outline-none focus:ring-1 ${
                            errors[`mobileCombustion.${idx}.dataSource`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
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
                          className="text-slate-400 hover:text-red-600"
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
                <thead className="bg-slate-50 font-semibold text-slate-600 text-xs uppercase">
                  <tr>
                    <th className="p-3">
                      Nguồn phát tán <span className="text-red-500">*</span>
                    </th>
                    <th className="p-3">
                      Môi chất lạnh <span className="text-red-500">*</span>
                    </th>
                    <th className="p-3">
                      Lượng nạp (Kg) <span className="text-red-500">*</span>
                    </th>
                    <th className="p-3">
                      Số lượng <span className="text-red-500">*</span>
                    </th>
                    <th className="p-3">
                      Nguồn dữ liệu <span className="text-red-500">*</span>
                    </th>
                    <th className="p-3 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {form.fugitiveEmissions.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-3">
                        <input
                          id={`fugitiveEmissions.${idx}.sourceName`}
                          className={`w-full border rounded p-2 text-black focus:outline-none focus:ring-1 ${
                            errors[`fugitiveEmissions.${idx}.sourceName`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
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
                        />
                      </td>
                      <td className="p-3">
                        <select
                          id={`fugitiveEmissions.${idx}.refrigerant`}
                          className={`w-full border rounded p-2 text-black focus:outline-none focus:ring-1 ${
                            errors[`fugitiveEmissions.${idx}.refrigerant`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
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
                          className={`w-full border rounded p-2 text-black focus:outline-none focus:ring-1 ${
                            errors[`fugitiveEmissions.${idx}.topUpAmount`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
                          }`}
                          placeholder="0.00"
                          value={item.topUpAmount}
                          onChange={(e) => {
                            const value =
                              e.target.value === ''
                                ? ''
                                : parseFloat(e.target.value).toString();
                            onDeepChange(
                              'fugitiveEmissions',
                              idx,
                              'topUpAmount',
                              value,
                            );
                          }}
                        />
                      </td>
                      <td className="p-3">
                        <input
                          id={`fugitiveEmissions.${idx}.quantity`}
                          type="number"
                          min="0"
                          step="1"
                          className={`w-full border rounded p-2 text-center focus:outline-none focus:ring-1 ${
                            errors[`fugitiveEmissions.${idx}.quantity`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-200 text-black focus:border-emerald-500 focus:ring-emerald-500/20'
                          }`}
                          value={item.quantity}
                          onChange={(e) => {
                            const value =
                              e.target.value === ''
                                ? ''
                                : Math.max(
                                    0,
                                    parseInt(e.target.value),
                                  ).toString();
                            onDeepChange(
                              'fugitiveEmissions',
                              idx,
                              'quantity',
                              value,
                            );
                          }}
                        />
                      </td>
                      <td className="p-3">
                        <select
                          id={`fugitiveEmissions.${idx}.dataSource`}
                          className={`w-full border rounded p-2 text-black focus:outline-none focus:ring-1 ${
                            errors[`fugitiveEmissions.${idx}.dataSource`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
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
                          onClick={() => onRemoveRow('fugitiveEmissions', idx)}
                          className="text-slate-400 hover:text-red-600"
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
        {isCategoryEnabled('S1_WASTEWATER') && (
          <div>
            <div className="flex justify-between items-center mb-3">
              <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-cyan-500"></div>
                Xử lý nước thải sinh hoạt (Theo tháng)
              </h5>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-slate-600">
                  Nguồn dữ liệu:
                </label>
                <select
                  id="wastewaterDataSource"
                  className={`text-xs border rounded text-black px-3 py-1.5 focus:outline-none focus:ring-1 ${
                    errors.wastewaterDataSource
                      ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                      : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
                  }`}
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
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-sm text-center">
                <thead className="bg-slate-50 font-semibold text-slate-600 text-xs">
                  <tr>
                    <th className="p-3 text-left min-w-[150px]">Chỉ số</th>
                    {form.wastewater.map((m) => (
                      <th key={m.month} className="p-2 min-w-[70px]">
                        T{m.month}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="p-3 text-left font-medium text-black">
                      Số ngày làm việc
                    </td>
                    {form.wastewater.map((m, idx) => (
                      <td key={idx} className="p-2">
                        <input
                          id={`wastewater.${idx}.val1`}
                          type="number"
                          min="0"
                          step="1"
                          className={`w-full text-center border rounded p-1.5 text-xs text-black focus:outline-none focus:ring-1 ${
                            errors[`wastewater.${idx}.val1`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
                          }`}
                          value={m.val1}
                          onChange={(e) => {
                            const value =
                              e.target.value === ''
                                ? ''
                                : Math.max(
                                    0,
                                    parseInt(e.target.value),
                                  ).toString();
                            onDeepChange('wastewater', idx, 'val1', value);
                          }}
                        />
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-left font-medium text-black">
                      Số lượng nhân viên
                    </td>
                    {form.wastewater.map((m, idx) => (
                      <td key={idx} className="p-2">
                        <input
                          id={`wastewater.${idx}.val2`}
                          type="number"
                          min="0"
                          step="1"
                          className={`w-full text-center border rounded p-1.5 text-xs text-black focus:outline-none focus:ring-1 ${
                            errors[`wastewater.${idx}.val2`]
                              ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                              : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20'
                          }`}
                          value={m.val2}
                          onChange={(e) => {
                            const value =
                              e.target.value === ''
                                ? ''
                                : Math.max(
                                    0,
                                    parseInt(e.target.value),
                                  ).toString();
                            onDeepChange('wastewater', idx, 'val2', value);
                          }}
                        />
                      </td>
                    ))}
                  </tr>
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
