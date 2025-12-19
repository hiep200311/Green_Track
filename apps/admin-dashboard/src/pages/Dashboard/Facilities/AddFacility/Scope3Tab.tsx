import React from 'react';
import { Package, Plus, Trash2 } from 'lucide-react';
import { FacilityFormData } from './types';
import { DATA_SOURCES } from './constants';

// Scope3 Categories matching backend enum
export const SCOPE3_CATEGORIES = [
  { value: 'CAT3_TRANSPORT', label: 'Dịch vụ vận tải' },
  { value: 'CAT4_EXTERNAL_USE', label: 'Sử dụng sản phẩm bên ngoài' },
  { value: 'CAT5_ORG_PRODUCTS', label: 'Sử dụng sản phẩm của tổ chức' },
  { value: 'CAT6_OTHER', label: 'Các nguồn khác' },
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
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/80">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm text-purple-600">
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
        subtitle="Phát thải từ hoạt động thuê ngoài, dịch vụ bên thứ 3, xử lý chất thải, vận tải..."
        icon={Package}
      >
        {/* Info Box */}
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
          <h4 className="font-semibold text-purple-900 mb-2">
            📋 Hướng dẫn nhập liệu Scope 3
          </h4>
          <p className="text-sm text-purple-800">
            Scope 3 bao gồm các nguồn phát thải gián tiếp khác (Category 3-6).
            Đây là phát thải mà công ty tự tính toán hoặc nhận từ nhà cung cấp
            dịch vụ.
            <strong className="block mt-2">
              Người dùng tự nhập kết quả phát thải đã tính sẵn (đơn vị: tCO₂e)
            </strong>
          </p>
        </div>

        {/* Category Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {totalByCategory.map((cat) => (
            <div
              key={cat.value}
              className="bg-slate-50 rounded-lg p-3 border border-slate-200"
            >
              <div
                className="text-xs text-slate-500 mb-1 truncate"
                title={cat.label}
              >
                {cat.label.replace('Category ', 'Cat ')}
              </div>
              <div className="text-lg font-bold text-slate-800">
                {cat.total.toLocaleString('vi-VN', {
                  maximumFractionDigits: 4,
                })}{' '}
                <span className="text-xs font-normal">tCO₂e</span>
              </div>
              <div className="text-xs text-slate-400">{cat.count} mục</div>
            </div>
          ))}
        </div>

        {/* Add New Emission Button */}
        <div className="flex justify-between items-center mb-4">
          <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-purple-500"></div>
            Danh sách nguồn phát thải Scope 3
          </h5>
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
            className="text-xs bg-purple-600 text-white hover:bg-purple-700 px-3 py-1.5 rounded font-medium flex items-center gap-1"
          >
            <Plus size={14} /> Thêm nguồn phát thải
          </button>
        </div>

        {/* Emissions Table */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 font-semibold text-slate-600 text-xs uppercase">
              <tr>
                <th className="p-3" style={{ width: '40%' }}>
                  Loại nguồn (Category) <span className="text-red-500">*</span>
                </th>
                <th className="p-3" style={{ width: '25%' }}>
                  Phát thải (tCO₂e) <span className="text-red-500">*</span>
                </th>
                <th className="p-3" style={{ width: '25%' }}>
                  Nguồn dữ liệu <span className="text-red-500">*</span>
                </th>
                <th className="p-3" style={{ width: '10%' }}></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!form.scope3Emissions || form.scope3Emissions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-400">
                    <Package size={40} className="mx-auto mb-2 opacity-50" />
                    <p>Chưa có nguồn phát thải Scope 3 nào</p>
                    <p className="text-xs mt-1">
                      Nhấn "Thêm nguồn phát thải" để bắt đầu
                    </p>
                  </td>
                </tr>
              ) : (
                form.scope3Emissions.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3" style={{ width: '40%' }}>
                      <select
                        id={`scope3Emissions.${idx}.category`}
                        className={`w-full border rounded p-2 text-black focus:outline-none focus:ring-1 text-sm ${
                          errors[`scope3Emissions.${idx}.category`]
                            ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                            : 'border-slate-200 focus:border-purple-500 focus:ring-purple-500/20'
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
                            itemName: selectedCategory?.label || '', // Auto-fill itemName with label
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
                    </td>
                    <td className="p-3" style={{ width: '25%' }}>
                      <input
                        id={`scope3Emissions.${idx}.emissionValue`}
                        type="number"
                        min="0"
                        step="0.0001"
                        className={`w-full border rounded p-2 text-black focus:outline-none focus:ring-1 ${
                          errors[`scope3Emissions.${idx}.emissionValue`]
                            ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                            : 'border-slate-200 focus:border-purple-500 focus:ring-purple-500/20'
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
                    </td>
                    <td className="p-3" style={{ width: '25%' }}>
                      <select
                        id={`scope3Emissions.${idx}.dataSource`}
                        className={`w-full border rounded p-2 text-black focus:outline-none focus:ring-1 text-sm ${
                          errors[`scope3Emissions.${idx}.dataSource`]
                            ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                            : 'border-slate-200 focus:border-purple-500 focus:ring-purple-500/20'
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
                    </td>
                    <td className="p-3 text-center" style={{ width: '10%' }}>
                      <button
                        onClick={() => onRemoveRow('scope3Emissions', idx)}
                        className="text-red-500 hover:bg-red-50 p-2 rounded transition-colors"
                        title="Xóa nguồn này"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {form.scope3Emissions && form.scope3Emissions.length > 0 && (
              <tfoot className="bg-purple-50 font-bold text-slate-700">
                <tr>
                  <td className="p-3" style={{ width: '40%' }}>
                    Tổng Scope 3
                  </td>
                  <td className="p-3 text-purple-700" style={{ width: '25%' }}>
                    {grandTotal.toLocaleString('vi-VN', {
                      maximumFractionDigits: 4,
                    })}{' '}
                    tCO₂e
                  </td>
                  <td className="p-3" style={{ width: '25%' }}></td>
                  <td className="p-3" style={{ width: '10%' }}></td>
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
