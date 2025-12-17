import React, { ChangeEvent, useState } from "react";
import { Factory, ImageIcon, Plus, Trash2 } from "lucide-react";
import { FacilityFormData } from "./types";

interface EquipmentTabProps {
  form: FacilityFormData;
  onChange: (field: keyof FacilityFormData, value: any) => void;
  onDeepChange: (list: keyof FacilityFormData, index: number, field: string, value: any) => void;
  onAddRow: (list: keyof FacilityFormData, template: any) => void;
  onRemoveRow: (list: keyof FacilityFormData, index: number) => void;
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

const EquipmentTab: React.FC<EquipmentTabProps> = ({ form, onChange, onDeepChange, onAddRow, onRemoveRow }) => {
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      onChange('productionImage', file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  return (
    <div>
      <SectionCard title="Danh mục thiết bị" subtitle="Thông tin về thiết bị, quy trình sản xuất và công nghệ" icon={Factory}>
        
        {/* Danh sách thiết bị */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-sm font-bold text-slate-900 uppercase">Danh mục máy móc thiết bị</h4>
            <button 
              type="button" 
              onClick={() => onAddRow('machineList', { name: "", capacity: "", brand: "", fuelType: "", quantity: "" })} 
              className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 flex items-center gap-1.5 shadow-sm"
            >
              <Plus size={14} /> Thêm thiết bị
            </button>
          </div>
          
          <div className="overflow-x-auto border rounded-lg">
            <table className="w-full text-sm text-left min-w-[600px]">
              <thead className="bg-slate-50 font-semibold text-slate-600">
                <tr>
                  <th className="p-3">STT</th>
                  <th className="p-3">Tên thiết bị</th>
                  <th className="p-3">Công suất</th>
                  <th className="p-3">Nhãn hiệu</th>
                  <th className="p-3">Loại nhiên liệu</th>
                  <th className="p-3 w-24">Số lượng</th>
                  <th className="p-3 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {form.machineList.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 text-center font-medium text-slate-500">{idx + 1}</td>
                    <td className="p-3">
                      <input 
                        className="w-full border border-slate-200 text-black rounded px-2 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20" 
                        placeholder="Tên thiết bị..." 
                        value={item.name} 
                        onChange={(e) => onDeepChange('machineList', idx, 'name', e.target.value)} 
                      />
                    </td>
                    <td className="p-3">
                      <input 
                        className="w-full border border-slate-200 text-black rounded px-2 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20" 
                        placeholder="VD: 50kW" 
                        value={item.capacity} 
                        onChange={(e) => onDeepChange('machineList', idx, 'capacity', e.target.value)} 
                      />
                    </td>
                    <td className="p-3">
                      <input 
                        className="w-full border border-slate-200 text-black rounded px-2 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20" 
                        placeholder="Nhãn hiệu..." 
                        value={item.brand} 
                        onChange={(e) => onDeepChange('machineList', idx, 'brand', e.target.value)} 
                      />
                    </td>
                    <td className="p-3">
                      <input 
                        className="w-full border border-slate-200 text-black rounded px-2 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20" 
                        placeholder="VD: Điện, Dầu DO..." 
                        value={item.fuelType} 
                        onChange={(e) => onDeepChange('machineList', idx, 'fuelType', e.target.value)} 
                      />
                    </td>
                    <td className="p-3">
                      <input 
                        type="number" 
                        className="w-full border border-slate-200 text-black rounded px-2 py-1.5 text-center focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20" 
                        placeholder="1" 
                        value={item.quantity} 
                        onChange={(e) => onDeepChange('machineList', idx, 'quantity', e.target.value)} 
                      />
                    </td>
                    <td className="p-3 text-center">
                      <button 
                        onClick={() => onRemoveRow('machineList', idx)} 
                        className="text-slate-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={16}/>
                      </button>
                    </td>
                  </tr>
                ))}
                {form.machineList.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                      Chưa có thiết bị nào. Nhấn "Thêm thiết bị" để bắt đầu.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quy trình sản xuất & Thuyết minh */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upload ảnh quy trình */}
          <div>
            <label className="text-sm font-bold text-slate-700 mb-2 block">Sơ đồ quy trình sản xuất</label>
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 cursor-pointer relative h-64 transition-colors">
              {previewImage ? (
                <img src={previewImage} className="h-full object-contain" alt="Process diagram" />
              ) : (
                <div className="text-center text-slate-400">
                  <ImageIcon className="mx-auto mb-3" size={48} strokeWidth={1.5} />
                  <p className="text-sm font-medium">Nhấn để tải ảnh sơ đồ quy trình</p>
                  <p className="text-xs mt-1">PNG, JPG, JPEG (tối đa 5MB)</p>
                </div>
              )}
              <input 
                type="file" 
                className="absolute inset-0 opacity-0 cursor-pointer" 
                onChange={handleImageUpload} 
                accept="image/*" 
              />
            </div>
            {previewImage && (
              <button 
                onClick={() => { setPreviewImage(null); onChange('productionImage', null); }} 
                className="mt-2 text-xs text-red-600 hover:underline"
              >
                Xóa ảnh
              </button>
            )}
          </div>

          {/* Thuyết minh quy trình */}
          <div>
            <label className="text-sm font-bold text-slate-700  mb-2 block">Thuyết minh quy trình công nghệ</label>
            <textarea 
              className="w-full h-64 p-3 border border-slate-300 rounded-lg text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none resize-none shadow-sm" 
              placeholder="Mô tả chi tiết quy trình sản xuất, công nghệ áp dụng, các bước xử lý..."
              value={form.productionDescription} 
              onChange={(e) => onChange("productionDescription", e.target.value)}
            />
            <p className="text-xs text-slate-500 mt-1.5">
              Mô tả chi tiết các công đoạn sản xuất, nguyên liệu đầu vào/ra, năng lượng sử dụng
            </p>
          </div>
        </div>

      </SectionCard>
    </div>
  );
};

export default EquipmentTab;
