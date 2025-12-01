import React, { ChangeEvent, useState } from "react";
import { Building2, Scale, Factory, ImageIcon, Trash2, Plus } from "lucide-react";
import { FacilityFormData } from "./types";
import { EMISSION_SOURCE_CONFIG } from "./emissionSourceConfig";

interface GeneralInfoTabProps {
  form: FacilityFormData;
  onChange: (field: keyof FacilityFormData, value: any) => void;
  onDeepChange: (list: keyof FacilityFormData, index: number, field: string, value: any) => void;
  onAddRow: (list: keyof FacilityFormData, template: any) => void;
  onRemoveRow: (list: keyof FacilityFormData, index: number) => void;
}

const SectionCard: React.FC<{ title: string; subtitle?: string; icon: any; children: React.ReactNode }> = ({ title, subtitle, icon: Icon, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/80 flex flex-col justify-center">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm text-emerald-600">
          <Icon size={20} strokeWidth={2.5} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight">{title}</h3>
      </div>
      {subtitle && <p className="text-xs text-slate-500 mt-1 ml-12">{subtitle}</p>}
    </div>
    <div className="p-6">{children}</div>
  </div>
);

const InputField: React.FC<any> = ({ label, className = "", ...props }) => (
  <div className={`w-full ${className}`}>
    {label && <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>}
    <input
      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all disabled:bg-slate-100"
      {...props}
    />
  </div>
);

const GeneralInfoTab: React.FC<GeneralInfoTabProps> = ({ form, onChange, onDeepChange, onAddRow, onRemoveRow }) => {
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
      {/* 1. THÔNG TIN CƠ SỞ */}
      <SectionCard title="1. Thông tin chung & Pháp lý" icon={Building2}>
        <div className="mb-6">
          <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">1.1 Thông tin Cơ sở</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField label="Tên cơ sở" value={form.facilityName} onChange={(e: any) => onChange("facilityName", e.target.value)} placeholder="Nhập tên cơ sở..." />
            <InputField label="Công suất" value={form.capacity} onChange={(e: any) => onChange("capacity", e.target.value)} placeholder="VD: 1,000 SP/năm" />
            <div className="md:col-span-2"><InputField label="Địa chỉ" value={form.address} onChange={(e: any) => onChange("address", e.target.value)} /></div>
            <InputField label="Giấy phép kinh doanh" value={form.businessLicense} onChange={(e: any) => onChange("businessLicense", e.target.value)} />
          </div>
        </div>

        {/* 1.2 Đại diện pháp luật */}
        <div className="mb-6">
          <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">1.2 Đại diện pháp luật</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <InputField label="Họ và tên" value={form.repName} onChange={(e: any) => onChange("repName", e.target.value)} />
            <InputField type="date" label="Ngày sinh" value={form.repDob} onChange={(e: any) => onChange("repDob", e.target.value)} />
            <InputField label="Quốc tịch" value={form.repNationality} onChange={(e: any) => onChange("repNationality", e.target.value)} />
            <InputField label="Chức danh" value={form.repTitle} onChange={(e: any) => onChange("repTitle", e.target.value)} />
            <div className="md:col-span-2"><InputField label="Địa chỉ liên lạc" value={form.repContactAddress} onChange={(e: any) => onChange("repContactAddress", e.target.value)} /></div>
          </div>
        </div>
      </SectionCard>

      {/* 2. DANH MỤC THIẾT BỊ */}
      <SectionCard title="2. Danh mục thiết bị" subtitle="Thông tin về thiết bị, quy trình sản xuất và công nghệ" icon={Factory}>
        {/* 2.1 Danh sách thiết bị */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-sm font-bold text-slate-900 uppercase">2.1 Danh mục máy móc thiết bị</h4>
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
                        className="w-full border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20" 
                        placeholder="Tên thiết bị..." 
                        value={item.name} 
                        onChange={(e) => onDeepChange('machineList', idx, 'name', e.target.value)} 
                      />
                    </td>
                    <td className="p-3">
                      <input 
                        className="w-full border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20" 
                        placeholder="VD: 50kW" 
                        value={item.capacity} 
                        onChange={(e) => onDeepChange('machineList', idx, 'capacity', e.target.value)} 
                      />
                    </td>
                    <td className="p-3">
                      <input 
                        className="w-full border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20" 
                        placeholder="Nhãn hiệu..." 
                        value={item.brand} 
                        onChange={(e) => onDeepChange('machineList', idx, 'brand', e.target.value)} 
                      />
                    </td>
                    <td className="p-3">
                      <input 
                        className="w-full border border-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20" 
                        placeholder="VD: Điện, Dầu DO..." 
                        value={item.fuelType} 
                        onChange={(e) => onDeepChange('machineList', idx, 'fuelType', e.target.value)} 
                      />
                    </td>
                    <td className="p-3">
                      <input 
                        type="number" 
                        className="w-full border border-slate-200 rounded px-2 py-1.5 text-center focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20" 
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

        {/* 2.2 Quy trình sản xuất & Thuyết minh */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Upload ảnh quy trình */}
          <div>
            <label className="text-sm font-bold text-slate-700 mb-2 block">2.2 Sơ đồ quy trình sản xuất</label>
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
            <label className="text-sm font-bold text-slate-700 mb-2 block">2.3 Thuyết minh quy trình công nghệ</label>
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

      {/* 3. RANH GIỚI */}
      <SectionCard title="3. Ranh giới địa lý" icon={Scale}>
        <div className="mb-6">
          <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">3.1 Ranh giới địa lý của cơ sở</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <InputField label="Phía Đông giáp" value={form.boundaryEast} onChange={(e: any) => onChange("boundaryEast", e.target.value)} />
            <InputField label="Phía Tây giáp" value={form.boundaryWest} onChange={(e: any) => onChange("boundaryWest", e.target.value)} />
            <InputField label="Phía Nam giáp" value={form.boundarySouth} onChange={(e: any) => onChange("boundarySouth", e.target.value)} />
            <InputField label="Phía Bắc giáp" value={form.boundaryNorth} onChange={(e: any) => onChange("boundaryNorth", e.target.value)} />
          </div>
        </div>

        {/* 3.2 Hạ tầng */}
        <div className="mb-6">
          <div className="flex justify-between mb-2">
            <label className="text-sm font-semibold text-slate-700">3.2 Bảng hạng mục công trình</label>
            <button type="button" onClick={() => onAddRow('infrastructureList', { name: "", area: "" })} className="text-emerald-600 text-xs font-bold hover:underline flex items-center gap-1">
              <Plus size={14} /> Thêm hạng mục
            </button>
          </div>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 font-semibold text-slate-600">
                <tr><th className="p-2 w-10">STT</th><th className="p-2">Hạng mục</th><th className="p-2">Diện tích (m2)</th><th className="p-2 w-10"></th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {form.infrastructureList.map((item, idx) => (
                  <tr key={idx}>
                    <td className="p-2 text-center">{idx + 1}</td>
                    <td className="p-2"><input className="w-full bg-transparent outline-none border border-slate-200 rounded px-2 py-1" placeholder="Tên hạng mục..." value={item.name} onChange={(e) => onDeepChange('infrastructureList', idx, 'name', e.target.value)}/></td>
                    <td className="p-2"><input className="w-full bg-transparent outline-none border border-slate-200 rounded px-2 py-1" placeholder="0" value={item.area} onChange={(e) => onDeepChange('infrastructureList', idx, 'area', e.target.value)}/></td>
                    <td className="p-2"><button onClick={() => onRemoveRow('infrastructureList', idx)} className="text-red-400 hover:text-red-600"><Trash2 size={14}/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </SectionCard>

      {/* 4. QUY MÔ */}
      <SectionCard title="4. Quy Mô" icon={Scale}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <InputField label="Diện tích cơ sở thực hiện (m2)" value={form.landArea} onChange={(e: any) => onChange("landArea", e.target.value)} placeholder="VD: 5,000" />
          <InputField label="Công suất thiết kế" value={form.designCapacity} onChange={(e: any) => onChange("designCapacity", e.target.value)} />
          <InputField label="Tổng vốn điều lệ ban đầu" value={form.initialCapital} onChange={(e: any) => onChange("initialCapital", e.target.value)} />
          <InputField label="Số lượng lao động" value={form.workerCount} onChange={(e: any) => onChange("workerCount", e.target.value)} />
          <div className="md:col-span-2"><InputField label="Vị trí thực hiện dự án" value={form.projectLocation} onChange={(e: any) => onChange("projectLocation", e.target.value)} /></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Ranh giới tổ chức</label>
            <div className="flex gap-4 mt-2">
              <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded border border-slate-200 shadow-sm hover:border-emerald-500">
                <input type="radio" name="method" checked={form.boundaryMethod === 'control'} onChange={() => onChange('boundaryMethod', 'control')} className="text-emerald-600 focus:ring-emerald-500"/>
                <span className="text-sm">Kiểm soát vận hành</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded border border-slate-200 shadow-sm hover:border-emerald-500">
                <input type="radio" name="method" checked={form.boundaryMethod === 'financial'} onChange={() => onChange('boundaryMethod', 'financial')} className="text-emerald-600 focus:ring-emerald-500"/>
                <span className="text-sm">Kiểm soát tài chính</span>
              </label>
            </div>
          </div>
        </div>

        {/* Phạm vi nhận diện nguồn phát thải */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 uppercase mb-1 tracking-wide">Phạm vi nhận diện nguồn phát thải khí nhà kính</h4>
              <p className="text-xs text-slate-500">Bảng này giúp nhận diện các nguồn phát thải khí nhà kính trong phạm vi hoạt động của cơ sở</p>
            </div>
            <button 
              type="button" 
              onClick={() => onAddRow('emissionSources', { scope: 'scope1', category: '', source: '', activity: '', ghg: '' })} 
              className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 flex items-center gap-1.5 shadow-sm whitespace-nowrap"
            >
              <Plus size={16} /> Thêm nguồn
            </button>
          </div>
          
          <div className="overflow-x-auto border rounded-lg">
            <table className="w-full text-xs text-left min-w-[1000px]">
              <thead className="bg-slate-50 font-bold text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="p-3 w-32">Phạm vi</th>
                  <th className="p-3 w-32">Loại nguồn</th>
                  <th className="p-3 w-32">Nguồn phát thải</th>
                  <th className="p-3 flex-1">Hoạt động/Thiết bị</th>
                  <th className="p-3 w-40">GHG phát sinh</th>
                  <th className="p-3 w-12 text-center">Xóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {form.emissionSources.map((item, idx) => {
                  const scopeConfig = EMISSION_SOURCE_CONFIG[item.scope];
                  const categories = scopeConfig?.categories || {};
                  const categoryConfig = item.category ? (categories as any)[item.category] : null;
                  const sources = categoryConfig?.sources || [];
                  const hasSourceName = categoryConfig?.hasSourceName || false;

                  return (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-3 w-24">
                        <select 
                          className="w-full border border-slate-300 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 bg-white shadow-sm"
                          value={item.scope}
                          onChange={(e) => {
                            const newScope = e.target.value as 'scope1' | 'scope2';
                            const newItems = [...form.emissionSources];
                            newItems[idx] = { ...newItems[idx], scope: newScope, category: '', source: '', ghg: '' };
                            onChange('emissionSources', newItems);
                          }}
                        >
                          <option value="scope1">Phạm vi 1</option>
                          <option value="scope2">Phạm vi 2</option>
                        </select>
                      </td>
                      <td className="p-3 w-32">
                        <select 
                          className="w-full border border-slate-300 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 bg-white shadow-sm"
                          value={item.category}
                          onChange={(e) => {
                            const newCategory = e.target.value;
                            const newCategoryConfig = (categories as any)[newCategory];
                            const newItems = [...form.emissionSources];
                            
                            // If no source name, auto-set GHG from first source
                            if (!newCategoryConfig?.hasSourceName && newCategoryConfig?.sources[0]) {
                              newItems[idx] = { 
                                ...newItems[idx], 
                                category: newCategory, 
                                source: '', 
                                ghg: newCategoryConfig.sources[0].ghg 
                              };
                            } else {
                              newItems[idx] = { ...newItems[idx], category: newCategory, source: '', ghg: '' };
                            }
                            onChange('emissionSources', newItems);
                          }}
                        >
                          <option value="">-- Chọn loại --</option>
                          {Object.entries(categories).map(([key, cat]: [string, any]) => (
                            <option key={key} value={key}>{cat.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3 w-32">
                        {hasSourceName ? (
                          <select 
                            className="w-full border border-slate-300 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 bg-white shadow-sm"
                            value={item.source}
                            onChange={(e) => {
                              const selectedSource = sources.find((s: any) => s.value === e.target.value);
                              const newItems = [...form.emissionSources];
                              newItems[idx] = { 
                                ...newItems[idx], 
                                source: e.target.value,
                                ghg: selectedSource?.ghg || ''
                              };
                              onChange('emissionSources', newItems);
                            }}
                            disabled={!item.category}
                          >
                            <option value="">-- Chọn --</option>
                            {sources.map((src: any) => (
                              <option key={src.value} value={src.value}>{src.label}</option>
                            ))}
                          </select>
                        ) : (
                          <input 
                            disabled
                            className="w-full bg-slate-100 border border-slate-300 rounded px-2 py-1.5 text-xs text-center text-slate-500"
                            value="(Không có)"
                          />
                        )}
                      </td>
                      <td className="p-3 flex-1">
                        <input 
                          className="w-full border border-slate-300 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 shadow-sm"
                          placeholder="Nhập hoạt động/thiết bị..."
                          value={item.activity}
                          onChange={(e) => onDeepChange('emissionSources', idx, 'activity', e.target.value)}
                        />
                      </td>
                      <td className="p-3 w-40">
                        <input 
                          disabled
                          className="w-full bg-slate-100 border border-slate-300 rounded px-2 py-1.5 text-xs text-center font-semibold text-slate-700"
                          value={item.ghg}
                        />
                      </td>
                      <td className="p-3 w-12 text-center">
                        <button 
                          onClick={() => onRemoveRow('emissionSources', idx)} 
                          className="text-slate-400 hover:text-red-600 transition-colors inline-flex items-center justify-center"
                        >
                          <Trash2 size={16}/>
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {form.emissionSources.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                      Chưa có dữ liệu. Nhấn "Thêm nguồn" để bắt đầu nhận diện nguồn phát thải.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

export default GeneralInfoTab;
