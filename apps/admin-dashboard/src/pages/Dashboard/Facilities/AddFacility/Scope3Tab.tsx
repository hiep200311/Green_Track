import React from 'react';
import {
  Package,
  Plus,
  Trash2,
  Truck,
  Zap,
  ShoppingBag,
  MoreHorizontal,
  Info,
} from 'lucide-react';
import { FacilityFormData } from './types';
import { DATA_SOURCES } from './constants';

// Scope3 Categories matching backend enum with Icons and Colors
export const SCOPE3_CATEGORIES = [
  {
    value: 'CAT3_TRANSPORT',
    label: 'Dịch vụ vận tải',
    icon: Truck,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-100',
  },
  {
    value: 'CAT4_EXTERNAL_USE',
    label: 'Sử dụng sản phẩm bên ngoài',
    icon: ShoppingBag,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-100',
  },
  {
    value: 'CAT5_ORG_PRODUCTS',
    label: 'Sử dụng sản phẩm của tổ chức',
    icon: Package,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
  },
  {
    value: 'CAT6_OTHER',
    label: 'Các nguồn khác',
    icon: MoreHorizontal,
    color: 'text-slate-600',
    bg: 'bg-slate-50',
    border: 'border-slate-100',
  },
];

interface Scope3TabProps {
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
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-8">
    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex items-start gap-4">
      <div className="p-2.5 bg-white border border-slate-200 rounded-xl shadow-sm text-purple-600 mt-0.5">
        <Icon size={24} strokeWidth={2} />
      </div>
      <div className="flex-1">
        <h3 className="text-lg font-bold text-slate-800 tracking-tight">
          {title}
        </h3>
        {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
      </div>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

const Scope3Tab: React.FC<Scope3TabProps> = ({
  form,
  onDeepChange,
  onAddRow,
  onRemoveRow,
  setForm,
  enabledCategories = [],
  errors = {},
}) => {
  // Check if category is enabled
  const isCategoryEnabled = (categoryCode: string) => {
    return (
      enabledCategories.length === 0 || enabledCategories.includes(categoryCode)
    );
  };

  // If Scope 3 Indirect is disabled, don't render anything
  if (!isCategoryEnabled('S3_INDIRECT')) {
    return null;
  }

  // Calculate total emissions by category
  const totalByCategory = SCOPE3_CATEGORIES.map((cat) => {
    const items =
      form.scope3Emissions?.filter((item) => item.category === cat.value) || [];
    const total = items.reduce(
      (acc, item) => acc + (parseFloat(item.emissionValue) || 0),
      0,
    );
    return { ...cat, total, count: items.length };
  });

  const grandTotal =
    form.scope3Emissions?.reduce(
      (acc, item) => acc + (parseFloat(item.emissionValue) || 0),
      0,
    ) || 0;

  return (
    <div>
      <SectionCard
        title="Scope 3 - Phát thải gián tiếp khác"
        subtitle="Quản lý các nguồn phát thải từ chuỗi giá trị (Category 3-6)"
        icon={Package}
      >
        {/* Info Box */}
        <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-4 mb-8 flex gap-3">
          <Info className="text-purple-600 shrink-0 mt-0.5" size={20} />
          <div className="text-sm text-purple-900">
            <h4 className="font-semibold mb-1">Hướng dẫn nhập liệu Scope 3</h4>
            <p className="text-purple-800/80 leading-relaxed">
              Nhập kết quả phát thải (tCO₂e) đã tính toán từ các hoạt động gián
              tiếp khác. Bao gồm: dịch vụ vận tải, sử dụng sản phẩm, và các
              nguồn khác trong chuỗi cung ứng.
            </p>
          </div>
        </div>

        {/* Category Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {totalByCategory.map((cat) => (
            <div
              key={cat.value}
              className={`rounded-xl p-4 border ${cat.border} ${cat.bg} relative overflow-hidden group hover:shadow-md transition-all duration-300`}
            >
              <div className="flex justify-between items-start mb-3">
                <div
                  className={`p-2 bg-white rounded-lg shadow-sm ${cat.color}`}
                >
                  <cat.icon size={18} />
                </div>
                <div
                  className={`text-xs font-bold px-2 py-1 rounded-full bg-white/60 ${cat.color}`}
                >
                  {cat.count} nguồn
                </div>
              </div>
              <div className="relative z-10">
                <div
                  className="text-xs text-slate-500 font-medium mb-1 truncate"
                  title={cat.label}
                >
                  {cat.label}
                </div>
                <div className="text-xl font-bold text-slate-800 tracking-tight">
                  {cat.total.toLocaleString('vi-VN', {
                    maximumFractionDigits: 4,
                  })}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    tCO₂e
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Action Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
          <div>
            <h5 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <div className="w-2 h-6 rounded-full bg-purple-600"></div>
              Chi tiết các nguồn phát thải
            </h5>
            <p className="text-xs text-slate-500 mt-1 pl-4">
              Thêm và quản lý chi tiết từng nguồn phát thải trong danh sách bên
              dưới
            </p>
          </div>
          <button
            onClick={() =>
              onAddRow('scope3Emissions', {
                category: 'CAT3_TRANSPORT',
                itemName: 'Dịch vụ vận tải', // Default label
                emissionValue: '',
                unit: 'tCO2e',
                dataSource: '',
              })
            }
            className="group flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold rounded-lg shadow-md hover:shadow-lg transition-all active:scale-95"
          >
            <Plus
              size={16}
              className="group-hover:rotate-90 transition-transform"
            />
            Thêm nguồn mới
          </button>
        </div>

        {/* Data Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50/80 border-b border-slate-200">
              <tr>
                <th
                  className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  style={{ width: '40%' }}
                >
                  Loại nguồn (Category) <span className="text-rose-500">*</span>
                </th>
                <th
                  className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  style={{ width: '25%' }}
                >
                  Phát thải (tCO₂e) <span className="text-rose-500">*</span>
                </th>
                <th
                  className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  style={{ width: '25%' }}
                >
                  Nguồn dữ liệu <span className="text-rose-500">*</span>
                </th>
                <th className="px-4 py-3" style={{ width: '10%' }}></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!form.scope3Emissions || form.scope3Emissions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                        <Package size={32} className="opacity-50" />
                      </div>
                      <p className="font-medium text-slate-600">
                        Chưa có dữ liệu phát thải
                      </p>
                      <p className="text-xs mt-1 max-w-xs mx-auto">
                        Chọn loại nguồn và nhập giá trị phát thải tCO₂e từ các
                        hoạt động gián tiếp của bạn
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                form.scope3Emissions.map((item, idx) => {
                  // Find current category details for styling
                  const currentCat = SCOPE3_CATEGORIES.find(
                    (c) => c.value === item.category,
                  );

                  return (
                    <tr
                      key={idx}
                      className="hover:bg-purple-50/30 transition-colors group"
                    >
                      <td className="px-4 py-4 align-top">
                        <div className="relative">
                          <select
                            id={`scope3Emissions.${idx}.category`}
                            className={`w-full appearance-none bg-white border rounded-lg px-3 py-2.5 text-sm text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 focus:ring-purple-500/10 ${
                              errors[`scope3Emissions.${idx}.category`]
                                ? 'border-rose-300 focus:border-rose-500'
                                : 'border-slate-200 focus:border-purple-500 hover:border-slate-300'
                            }`}
                            value={item.category}
                            onChange={(e) => {
                              const newItems = [...form.scope3Emissions];
                              const selectedCategory = SCOPE3_CATEGORIES.find(
                                (cat) => cat.value === e.target.value,
                              );
                              newItems[idx] = {
                                ...newItems[idx],
                                category: e.target.value,
                                itemName: selectedCategory?.label || '',
                              };
                              setForm({ ...form, scope3Emissions: newItems });
                            }}
                          >
                            {SCOPE3_CATEGORIES.map((cat) => (
                              <option key={cat.value} value={cat.value}>
                                {cat.label}
                              </option>
                            ))}
                          </select>
                          {/* Icon decorator inside select */}
                          <div className="absolute right-3 top-2.5 pointer-events-none text-slate-400">
                            {currentCat ? (
                              <currentCat.icon size={16} />
                            ) : (
                              <Package size={16} />
                            )}
                          </div>
                        </div>
                        {errors[`scope3Emissions.${idx}.category`] && (
                          <div className="text-rose-500 text-[10px] font-medium mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                            <Info size={10} />
                            {errors[`scope3Emissions.${idx}.category`]}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4 align-top">
                        <div className="relative">
                          <input
                            id={`scope3Emissions.${idx}.emissionValue`}
                            type="number"
                            min="0"
                            step="0.0001"
                            className={`w-full bg-white border rounded-lg px-3 py-2.5 text-sm text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 focus:ring-purple-500/10 ${
                              errors[`scope3Emissions.${idx}.emissionValue`]
                                ? 'border-rose-300 bg-rose-50/20 focus:border-rose-500'
                                : 'border-slate-200 focus:border-purple-500 hover:border-slate-300'
                            }`}
                            placeholder="0.0000"
                            value={item.emissionValue}
                            onChange={(e) => {
                              const value =
                                e.target.value === ''
                                  ? ''
                                  : parseFloat(e.target.value).toString();
                              onDeepChange(
                                'scope3Emissions',
                                idx,
                                'emissionValue',
                                value,
                              );
                            }}
                          />
                          <span className="absolute right-3 top-2.5 text-xs font-semibold text-slate-400">
                            tCO₂e
                          </span>
                        </div>
                        {errors[`scope3Emissions.${idx}.emissionValue`] && (
                          <div className="text-rose-500 text-[10px] font-medium mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                            <Info size={10} />
                            {errors[`scope3Emissions.${idx}.emissionValue`]}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4 align-top">
                        <select
                          id={`scope3Emissions.${idx}.dataSource`}
                          className={`w-full bg-white border rounded-lg px-3 py-2.5 text-sm text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-4 focus:ring-purple-500/10 ${
                            errors[`scope3Emissions.${idx}.dataSource`]
                              ? 'border-rose-300 focus:border-rose-500'
                              : 'border-slate-200 focus:border-purple-500 hover:border-slate-300'
                          }`}
                          value={item.dataSource || ''}
                          onChange={(e) =>
                            onDeepChange(
                              'scope3Emissions',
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
                        {errors[`scope3Emissions.${idx}.dataSource`] && (
                          <div className="text-rose-500 text-[10px] font-medium mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                            <Info size={10} />
                            {errors[`scope3Emissions.${idx}.dataSource`]}
                          </div>
                        )}
                      </td>
                      <td
                        className="px-4 py-4 align-top text-center"
                        style={{ width: '10%' }}
                      >
                        <button
                          onClick={() => onRemoveRow('scope3Emissions', idx)}
                          className="h-10 w-10 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                          title="Xóa nguồn này"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {form.scope3Emissions && form.scope3Emissions.length > 0 && (
              <tfoot className="bg-slate-50 border-t border-slate-200">
                <tr>
                  <td className="px-4 py-4 font-bold text-slate-700">
                    Tổng phát thải Scope 3
                  </td>
                  <td className="px-4 py-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-100 text-purple-700 rounded-lg border border-purple-200 shadow-sm">
                      <span className="font-bold text-base">
                        {grandTotal.toLocaleString('vi-VN', {
                          maximumFractionDigits: 4,
                        })}
                      </span>
                      <span className="text-xs font-semibold">tCO₂e</span>
                    </div>
                  </td>
                  <td colSpan={2}></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </SectionCard>
    </div>
  );
};

export default Scope3Tab;
