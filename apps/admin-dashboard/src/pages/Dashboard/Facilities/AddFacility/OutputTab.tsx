import React from "react";
import { FileBarChart } from "lucide-react";
import { EmissionResults } from "./types";

interface OutputTabProps {
  results: EmissionResults;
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

const OutputTab: React.FC<OutputTabProps> = ({ results }) => {
  return (
    <div>
      <SectionCard title="Kết quả kiểm kê khí nhà kính" subtitle="Tổng hợp phát thải theo Scope 1 & Scope 2" icon={FileBarChart}>
        
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-5 shadow-sm">
            <p className="text-xs font-semibold text-orange-600 uppercase mb-1">Scope 1</p>
            <p className="text-3xl font-bold text-orange-700">{results.scope1Total.toFixed(2)}</p>
            <p className="text-xs text-orange-600 mt-1">tCO2e</p>
          </div>
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 rounded-lg p-5 shadow-sm">
            <p className="text-xs font-semibold text-emerald-600 uppercase mb-1">Scope 2</p>
            <p className="text-3xl font-bold text-emerald-700">{results.scope2Total.toFixed(2)}</p>
            <p className="text-xs text-emerald-600 mt-1">tCO2e</p>
          </div>
          <div className="bg-gradient-to-br from-slate-700 to-slate-800 text-white rounded-lg p-5 shadow-md">
            <p className="text-xs font-semibold uppercase mb-1">Tổng phát thải</p>
            <p className="text-3xl font-bold">{results.total.toFixed(2)}</p>
            <p className="text-xs mt-1 opacity-80">tCO2e</p>
          </div>
        </div>

        {/* Detailed Table */}
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-sm text-left">
            <thead className="bg-emerald-600 text-white font-semibold">
              <tr>
                <th className="p-3 w-16">STT</th>
                <th className="p-3">Nguồn phát thải</th>
                <th className="p-3 text-right">Kết quả (tCO2e)</th>
                <th className="p-3 text-right w-32">Phần trăm (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Scope 1 Header */}
              <tr className="bg-slate-50 font-bold text-slate-800">
                <td className="p-3">I</td>
                <td className="p-3">Phạm vi 1 (Phát thải trực tiếp)</td>
                <td className="p-3 text-right text-orange-600 font-bold">{results.scope1Total.toFixed(2)}</td>
                <td className="p-3 text-right text-orange-600 font-bold">
                  {results.total > 0 ? ((results.scope1Total / results.total) * 100).toFixed(1) : 0}%
                </td>
              </tr>
              {/* Scope 1 Details */}
              <tr className="hover:bg-slate-50">
                <td className="p-3 pl-8 text-slate-500">1</td>
                <td className="p-3 pl-10">- Nguồn đốt cháy cố định</td>
                <td className="p-3 text-right">{results.fixed.toFixed(2)}</td>
                <td className="p-3 text-right text-slate-400">
                  {results.total > 0 ? ((results.fixed / results.total) * 100).toFixed(1) : 0}%
                </td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="p-3 pl-8 text-slate-500">2</td>
                <td className="p-3 pl-10">- Nguồn đốt cháy di động</td>
                <td className="p-3 text-right">{results.mobile.toFixed(2)}</td>
                <td className="p-3 text-right text-slate-400">
                  {results.total > 0 ? ((results.mobile / results.total) * 100).toFixed(1) : 0}%
                </td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="p-3 pl-8 text-slate-500">3</td>
                <td className="p-3 pl-10">- Nguồn phát tán, rò rỉ</td>
                <td className="p-3 text-right">{results.fugitive.toFixed(2)}</td>
                <td className="p-3 text-right text-slate-400">
                  {results.total > 0 ? ((results.fugitive / results.total) * 100).toFixed(1) : 0}%
                </td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="p-3 pl-8 text-slate-500">4</td>
                <td className="p-3 pl-10">- Xử lý nước thải</td>
                <td className="p-3 text-right">{results.wastewater.toFixed(2)}</td>
                <td className="p-3 text-right text-slate-400">
                  {results.total > 0 ? ((results.wastewater / results.total) * 100).toFixed(1) : 0}%
                </td>
              </tr>

              {/* Scope 2 Header */}
              <tr className="bg-slate-50 font-bold text-slate-800">
                <td className="p-3">II</td>
                <td className="p-3">Phạm vi 2 (Phát thải gián tiếp)</td>
                <td className="p-3 text-right text-emerald-600 font-bold">{results.scope2Total.toFixed(2)}</td>
                <td className="p-3 text-right text-emerald-600 font-bold">
                  {results.total > 0 ? ((results.scope2Total / results.total) * 100).toFixed(1) : 0}%
                </td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="p-3 pl-8 text-slate-500">5</td>
                <td className="p-3 pl-10">- Điện lưới quốc gia</td>
                <td className="p-3 text-right">{results.scope2Total.toFixed(2)}</td>
                <td className="p-3 text-right text-slate-400">
                  {results.total > 0 ? ((results.scope2Total / results.total) * 100).toFixed(1) : 0}%
                </td>
              </tr>

              {/* Total */}
              <tr className="bg-emerald-50 font-bold text-lg text-emerald-800 border-t-2 border-emerald-200">
                <td className="p-4"></td>
                <td className="p-4 uppercase">Tổng cộng</td>
                <td className="p-4 text-right text-2xl">{results.total.toFixed(2)}</td>
                <td className="p-4 text-right">100%</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Visual Progress Bar */}
        <div className="mt-8">
          <p className="text-sm font-bold text-slate-700 mb-3">Phân bố phát thải theo Scope</p>
          <div className="h-6 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
            <div 
              style={{ width: `${results.total > 0 ? (results.scope1Total/results.total)*100 : 0}%` }} 
              className="bg-gradient-to-r from-orange-400 to-orange-600 h-full flex items-center justify-center text-xs font-bold text-white"
            >
              {results.total > 0 && ((results.scope1Total/results.total)*100) > 10 && 'Scope 1'}
            </div>
            <div 
              style={{ width: `${results.total > 0 ? (results.scope2Total/results.total)*100 : 0}%` }} 
              className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-full flex items-center justify-center text-xs font-bold text-white"
            >
              {results.total > 0 && ((results.scope2Total/results.total)*100) > 10 && 'Scope 2'}
            </div>
          </div>
          <div className="flex justify-center gap-8 mt-4 text-xs font-medium text-slate-600">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-r from-orange-400 to-orange-600"></div> 
              <span>Scope 1: {results.total > 0 ? ((results.scope1Total/results.total)*100).toFixed(1) : 0}%</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gradient-to-r from-emerald-400 to-emerald-600"></div> 
              <span>Scope 2: {results.total > 0 ? ((results.scope2Total/results.total)*100).toFixed(1) : 0}%</span>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-8 p-5 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm font-bold text-blue-800 mb-2">📊 Thông tin kiểm kê</p>
          <ul className="text-xs text-slate-700 space-y-1">
            <li>• Phương pháp kiểm kê: Theo hướng dẫn TCVN ISO 14064-1:2018</li>
            <li>• Hệ số phát thải: Áp dụng hệ số quốc gia (MONRE) và IPCC 2006</li>
            <li>• Năm báo cáo: {new Date().getFullYear()}</li>
            <li>• Đơn vị: tấn CO2 tương đương (tCO2e)</li>
          </ul>
        </div>

      </SectionCard>
    </div>
  );
};

export default OutputTab;
