import React from 'react';
import { Zap } from 'lucide-react';
import { FacilityFormData } from './types';
import { DATA_SOURCES } from './constants';
import { NumberInput } from '../../../../components/ui/number-input';

interface Scope2TabProps {
  form: FacilityFormData;
  onDeepChange: (
    list: keyof FacilityFormData,
    index: number,
    field: string,
    value: any,
  ) => void;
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

const Scope2Tab: React.FC<Scope2TabProps> = ({
  form,
  onDeepChange,
  enabledCategories = [],
  errors = {},
}) => {
  const totalElectricity = form.electricity.reduce(
    (acc, curr) => acc + (parseFloat(curr.val1) || 0),
    0,
  );

  // Check if category is enabled
  const isCategoryEnabled = (categoryCode: string) => {
    return (
      enabledCategories.length === 0 || enabledCategories.includes(categoryCode)
    );
  };

  // If Scope 2 Electricity is disabled, don't render anything
  if (!isCategoryEnabled('S2_ELECTRICITY')) {
    return null;
  }

  return (
    <div>
      <SectionCard
        title="Scope 2 - Phát thải gián tiếp"
        subtitle="Phát thải từ tiêu thụ điện năng mua từ lưới quốc gia"
        icon={Zap}
      >
        <div>
          <div className="flex justify-between items-center mb-3">
            <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              Điện mua từ lưới quốc gia (kWh)
            </h5>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Thiết lập nguồn chung:
              </label>
              <select
                className="text-xs bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500"
                onChange={(e) => {
                  const value = e.target.value;
                  if (value) {
                    form.electricity.forEach((_, idx) => {
                      onDeepChange('electricity', idx, 'dataSource', value);
                    });
                  }
                }}
                defaultValue=""
              >
                <option value="">-- Chọn nguồn --</option>
                {DATA_SOURCES.map((d) => (
                  <option key={d.code} value={d.label}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 font-semibold text-slate-600 text-xs uppercase">
                <tr>
                  <th className="p-3 w-24 text-center">Tháng</th>
                  <th className="p-3">
                    Lượng điện sử dụng (kWh){' '}
                    <span className="text-red-500">*</span>
                  </th>
                  <th className="p-3">
                    Nguồn dữ liệu <span className="text-red-500">*</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {form.electricity.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-center text-slate-600">
                      Tháng {item.month}
                    </td>
                    <td className="p-3">
                      <NumberInput
                        id={`electricity.${idx}.val1`}
                        value={item.val1}
                        onChange={(val) => {
                          const numVal = val < 0 ? 0 : val;
                          onDeepChange(
                            'electricity',
                            idx,
                            'val1',
                            String(numVal),
                          );
                        }}
                        placeholder="0"
                        className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-1 ${
                          errors[`electricity.${idx}.val1`]
                            ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                            : 'border-slate-200 text-black focus:border-emerald-500 focus:ring-emerald-500/20'
                        }`}
                        decimals={0}
                        min={0}
                      />
                    </td>
                    <td className="p-3">
                      <select
                        id={`electricity.${idx}.dataSource`}
                        className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-1 ${
                          errors[`electricity.${idx}.dataSource`]
                            ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-200'
                            : 'border-slate-200 text-black focus:border-emerald-500 focus:ring-emerald-500/20'
                        }`}
                        value={item.dataSource}
                        onChange={(e) =>
                          onDeepChange(
                            'electricity',
                            idx,
                            'dataSource',
                            e.target.value,
                          )
                        }
                      >
                        <option value="">-- Chọn nguồn --</option>
                        {DATA_SOURCES.map((d) => (
                          <option key={d.code} value={d.label}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-emerald-50 font-bold text-slate-700">
                <tr>
                  <td className="p-3 text-center">Tổng cộng</td>
                  <td className="p-3 text-emerald-700">
                    {totalElectricity.toLocaleString('vi-VN')} kWh
                  </td>
                  <td className="p-3"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

export default Scope2Tab;
