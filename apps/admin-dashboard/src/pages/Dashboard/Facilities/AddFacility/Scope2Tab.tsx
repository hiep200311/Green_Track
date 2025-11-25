import React from "react";
import { Zap } from "lucide-react";
import { FacilityFormData } from "./types";

interface Scope2TabProps {
  form: FacilityFormData;
  onDeepChange: (list: keyof FacilityFormData, index: number, field: string, value: any) => void;
}

const SectionCard: React.FC<{ title: string; subtitle?: string; icon: any; children: React.ReactNode }> = ({ title, subtitle, icon: Icon, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/80">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm text-emerald-600">
          <Icon size={20} strokeWidth={2.5} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

const Scope2Tab: React.FC<Scope2TabProps> = ({ form, onDeepChange }) => {
  const totalElectricity = form.electricity.reduce((acc, curr) => acc + (parseFloat(curr.val1) || 0), 0);

  return (
    <div>
      <SectionCard title="Scope 2 - Phát thải gián tiếp" subtitle="Phát thải từ tiêu thụ điện năng mua từ lưới quốc gia" icon={Zap}>
        
        <div>
          <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div> 
            Điện mua từ lưới quốc gia (kWh)
          </h5>
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 font-semibold text-slate-600 text-xs uppercase">
                <tr>
                  <th className="p-3 w-24 text-center">Tháng</th>
                  <th className="p-3">Lượng điện sử dụng (kWh)</th>
                  <th className="p-3">Nguồn dữ liệu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {form.electricity.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-center text-slate-600">
                      Tháng {item.month}
                    </td>
                    <td className="p-3">
                      <input 
                        type="number" 
                        className="w-full border border-slate-200 rounded px-3 py-2 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20" 
                        placeholder="0" 
                        value={item.val1} 
                        onChange={(e) => onDeepChange('electricity', idx, 'val1', e.target.value)} 
                      />
                    </td>
                    <td className="p-3">
                      <input 
                        className="w-full border border-slate-200 rounded px-3 py-2 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20" 
                        placeholder="VD: Hóa đơn điện EVN..." 
                        value={item.dataSource} 
                        onChange={(e) => onDeepChange('electricity', idx, 'dataSource', e.target.value)} 
                      />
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
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-slate-600">
              <strong className="text-blue-700">Lưu ý:</strong> Hệ số phát thải lưới điện Việt Nam hiện tại: 
              <span className="font-bold text-blue-800"> 0.7221 kgCO2e/kWh</span> (theo MONRE)
            </p>
            <p className="text-xs text-slate-500 mt-1 italic">
              Phát thải ước tính = Tổng điện tiêu thụ × 0.7221 / 1000 = <strong>{(totalElectricity * 0.7221 / 1000).toFixed(2)} tCO2e</strong>
            </p>
          </div>
        </div>

      </SectionCard>
    </div>
  );
};

export default Scope2Tab;
