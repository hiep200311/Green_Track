import React, { useState, ChangeEvent, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Building2,
  UserSquare2,
  Briefcase,
  Settings2,
  Flame,
  Plus,
  Trash2,
  Image as ImageIcon,
  CheckCircle2,
  LucideIcon,
  ChevronRight
} from "lucide-react";

/* ===================================================== */
/* 1. CONSTANTS & TYPES                                  */
/* ===================================================== */

// Danh sách nhiên liệu cố định mẫu
const FIXED_FUELS = [
  { name: "Dầu DO (Diesel)", unit: "Lít" },
  { name: "Dầu FO (Mazut)", unit: "Lít" },
  { name: "Xăng (Gasoline)", unit: "Lít" },
  { name: "Khí hóa lỏng (LPG)", unit: "Kg" },
  { name: "Khí tự nhiên (NG)", unit: "m3" },
  { name: "Than đá (Antraxit)", unit: "Kg" },
 
];

// Danh sách nhiên liệu di động mẫu
const MOBILE_FUELS = [
  { name: "Xăng (Gasoline)", unit: "Lít" },
  { name: "Dầu DO (Diesel)", unit: "Lít" },
];

// Danh sách Môi chất lạnh (Refrigerants) từ hình ảnh
const REFRIGERANTS = [
  "R23", 
  "R32", 
  "R134a", 
  "R22", 
  "R123", 
  "R410A", 
  "R404A", 
  "R407C",
  "CO2"
];

const DATA_SOURCES = ["Hóa đơn", "Sổ sách kế toán", "BMS/Scada", "Nhật ký vận hành", "Khác"];

interface CombustionItem { fuelType: string; unit: string; activityData: string; dataSource: string; }
interface FugitiveItem { sourceName: string; refrigerant: string; topUpAmount: string; quantity: string; dataSource: string; }
interface WastewaterMonth { month: number; workDays: string; workerCount: string; }

interface FacilityFormData {
  companyName: string; capacity: string; address: string; businessLicense: string;
  repName: string; repDob: string; repTitle: string; repContactAddress: string;
  equipmentList: { name: string; power: string; brand: string; fuelType: string; quantity: string }[];
  productionProcessImage: File | null; techDescription: string;
  area: string; boundaryType: string; projectLocation: string; reportBoundary: string;
  workerCount: string; designCapacity: string; initialCapital: string;
  
  // Data Section 5
  fixedCombustion: CombustionItem[];
  mobileCombustion: CombustionItem[];
  fugitiveEmissions: FugitiveItem[];
  wastewaterTreatment: WastewaterMonth[];
}

/* ===================================================== */
/* 2. UI COMPONENTS                                      */
/* ===================================================== */

const SectionCard: React.FC<{ title: string; icon: LucideIcon; children: React.ReactNode; className?: string }> = ({ title, icon: Icon, children, className = "" }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden ${className}`}>
    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
      <div className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm text-emerald-600">
        <Icon size={20} strokeWidth={2.5} />
      </div>
      <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight">{title}</h3>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

const Label: React.FC<{ htmlFor?: string; children: React.ReactNode; required?: boolean }> = ({ htmlFor, children, required }) => (
  <label htmlFor={htmlFor} className="block text-sm font-semibold text-slate-700 mb-1.5">
    {children} {required && <span className="text-red-500 ml-0.5">*</span>}
  </label>
);

const InputField: React.FC<any> = ({ label, id, className = "", error, hideLabel, ...props }) => (
  <div className={`w-full ${className}`}>
    {label && !hideLabel && <Label htmlFor={id} required={props.required}>{label}</Label>}
    <input
      id={id}
      className={`w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all disabled:bg-slate-100 disabled:text-slate-500 ${error ? 'border-red-500' : ''}`}
      {...props}
    />
  </div>
);

const SelectField: React.FC<any> = ({ label, id, children, hideLabel, ...props }) => (
  <div className="w-full">
    {label && !hideLabel && <Label htmlFor={id} required={props.required}>{label}</Label>}
    <div className="relative">
      <select
        id={id}
        className="w-full pl-3 pr-8 py-2 bg-white border border-slate-300 rounded-lg text-sm shadow-sm appearance-none focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all cursor-pointer"
        {...props}
      >
        {children}
      </select>
      <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-slate-500">
        <ChevronRight className="w-4 h-4 rotate-90" />
      </div>
    </div>
  </div>
);

const Button: React.FC<any> = ({ variant = "primary", size = "md", className = "", children, icon: Icon, ...props }) => {
  const variants: any = {
    primary: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-600/20",
    secondary: "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 shadow-sm",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200",
  };
  const sizes: any = { sm: "h-8 px-3 text-xs gap-1.5", md: "h-10 px-4 py-2 text-sm gap-2", lg: "h-12 px-6 text-base gap-2.5" };
  return (
    <button type="button" className={`inline-flex items-center justify-center rounded-lg font-medium transition-all focus:outline-none active:scale-95 disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {Icon && <Icon size={size === 'sm' ? 16 : 18} />} {children}
    </button>
  );
};

/* ===================================================== */
/* 3. MAIN PAGE COMPONENT                                */
/* ===================================================== */

const AddFacilityPage: React.FC = () => {
  const navigate = useNavigate();
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  /* --- STATE --- */
  const [form, setForm] = useState<FacilityFormData>({
    companyName: "", capacity: "", address: "", businessLicense: "",
    repName: "", repDob: "", repTitle: "", repContactAddress: "",
    equipmentList: [{ name: "", power: "", brand: "", fuelType: "", quantity: "" }],
    productionProcessImage: null, techDescription: "",
    area: "", boundaryType: "operational", projectLocation: "", reportBoundary: "", workerCount: "", designCapacity: "", initialCapital: "",

    // 5. Số liệu hoạt động
    fixedCombustion: [{ fuelType: "", unit: "", activityData: "", dataSource: "" }],
    mobileCombustion: [{ fuelType: "", unit: "", activityData: "", dataSource: "" }],
    fugitiveEmissions: [{ sourceName: "", refrigerant: "", topUpAmount: "", quantity: "", dataSource: "" }],
    wastewaterTreatment: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, workDays: "", workerCount: "" }))
  });

  /* --- HANDLERS --- */
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // --- General Table Handler ---
  const handleTableChange = <T,>(listName: keyof FacilityFormData, index: number, field: keyof T, value: string) => {
    setForm(prev => ({
      ...prev,
      // @ts-ignore
      [listName]: prev[listName].map((item, i) => i === index ? { ...item, [field]: value } : item)
    }));
  };

  // --- Fuel Change Handler (Auto Unit) ---
  const handleFuelChange = (listName: 'fixedCombustion' | 'mobileCombustion', index: number, fuelName: string) => {
    const sourceList = listName === 'fixedCombustion' ? FIXED_FUELS : MOBILE_FUELS;
    const selectedFuel = sourceList.find(f => f.name === fuelName);
    
    setForm(prev => ({
      ...prev,
      [listName]: prev[listName].map((item, i) => 
        i === index ? { ...item, fuelType: fuelName, unit: selectedFuel ? selectedFuel.unit : "" } : item
      )
    }));
  };

  // --- Add / Remove Rows ---
  const addRow = (listName: 'fixedCombustion' | 'mobileCombustion' | 'fugitiveEmissions') => {
    const emptyItem: any = listName === 'fugitiveEmissions' 
        ? { sourceName: "", refrigerant: "", topUpAmount: "", quantity: "", dataSource: "" }
        : { fuelType: "", unit: "", activityData: "", dataSource: "" };
    
    setForm(prev => ({ ...prev, [listName]: [...prev[listName], emptyItem] }));
  };

  const removeRow = (listName: 'fixedCombustion' | 'mobileCombustion' | 'fugitiveEmissions' | 'equipmentList', index: number) => {
    // @ts-ignore
    setForm(prev => ({ ...prev, [listName]: prev[listName].filter((_, i) => i !== index) }));
  };

  const handleEquipmentChange = (index: number, field: string, value: string) => {
    setForm(prev => ({ ...prev, equipmentList: prev.equipmentList.map((item, i) => i === index ? { ...item, [field]: value } : item) }));
  };
  const addEquipmentRow = () => setForm(prev => ({ ...prev, equipmentList: [...prev.equipmentList, { name: "", power: "", brand: "", fuelType: "", quantity: "" }] }));

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setForm(prev => ({ ...prev, productionProcessImage: file }));
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    console.log(">>> FORM DATA:", form);
    alert("Đã lưu hồ sơ thành công!");
    navigate("/facilities");
  };

  return (
    <div className="min-h-screen bg-slate-50/80 pb-20 font-sans text-slate-900">
      
      {/* --- HEADER --- */}
      <div className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200 px-6 py-4 mb-8 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="secondary" size="sm" onClick={() => navigate(-1)} className="!h-9 !w-9 !px-0 rounded-full"><ArrowLeft size={18} /></Button>
            <div>
               <nav className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                <Link to="/dashboard" className="hover:text-emerald-600">Dashboard</Link> / <Link to="/facilities" className="hover:text-emerald-600">Cơ sở</Link> / <span className="text-emerald-600">Thêm mới</span>
              </nav>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Hồ Sơ Cơ Sở Mới</h1>
            </div>
          </div>
          <div className="flex gap-3">
             <Button variant="secondary" onClick={() => navigate("/facilities")}>Hủy bỏ</Button>
             <Button variant="primary" onClick={handleSubmit} icon={Save}>Lưu hồ sơ</Button>
          </div>
        </div>
      </div>

      {/* --- MAIN FORM --- */}
      <main className="max-w-5xl mx-auto px-6 space-y-8">

        {/* 1. THÔNG TIN CHUNG */}
        <SectionCard title="1. Thông tin chung" icon={Building2}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField label="Tên công ty" id="companyName" name="companyName" value={form.companyName} onChange={handleChange} required />
              <InputField label="Công suất" id="capacity" name="capacity" value={form.capacity} onChange={handleChange} />
              <div className="md:col-span-2"><InputField label="Địa chỉ" id="address" name="address" value={form.address} onChange={handleChange} required /></div>
              <InputField label="Giấy phép kinh doanh" id="businessLicense" name="businessLicense" value={form.businessLicense} onChange={handleChange} />
            </div>
        </SectionCard>

        {/* 2. ĐẠI DIỆN PHÁP LUẬT */}
        <SectionCard title="2. Đại diện pháp luật" icon={UserSquare2}>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-8"><InputField label="Họ và tên" id="repName" name="repName" value={form.repName} onChange={handleChange} required /></div>
              <div className="md:col-span-4"><InputField label="Ngày sinh" type="date" id="repDob" name="repDob" value={form.repDob} onChange={handleChange} /></div>
              <div className="md:col-span-4"><InputField label="Chức danh" id="repTitle" name="repTitle" value={form.repTitle} onChange={handleChange} /></div>
              <div className="md:col-span-8"><InputField label="Địa chỉ liên lạc" id="repContactAddress" name="repContactAddress" value={form.repContactAddress} onChange={handleChange} /></div>
            </div>
        </SectionCard>

        {/* 3. THIẾT BỊ */}
        <SectionCard title="3. Danh mục thiết bị & Quy trình" icon={Settings2}>
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 mb-8">
              <h4 className="text-sm font-bold text-slate-700 uppercase mb-4">Danh sách thiết bị</h4>
              <div className="space-y-4">
                {form.equipmentList.map((item, i) => (
                  <div key={i} className="relative group bg-white p-4 rounded-lg shadow-sm border border-slate-200 hover:border-emerald-400 transition-colors">
                    <div className="grid grid-cols-2 md:grid-cols-12 gap-4">
                       <div className="col-span-2 md:col-span-3"><InputField label={i===0?"Tên TB":""} placeholder="Tên thiết bị" value={item.name} onChange={(e:any) => handleEquipmentChange(i, "name", e.target.value)} /></div>
                       <div className="col-span-1 md:col-span-2"><InputField label={i===0?"Công suất":""} placeholder="kW/HP" value={item.power} onChange={(e:any) => handleEquipmentChange(i, "power", e.target.value)} /></div>
                       <div className="col-span-1 md:col-span-2"><InputField label={i===0?"Nhãn hiệu":""} placeholder="Hãng SX" value={item.brand} onChange={(e:any) => handleEquipmentChange(i, "brand", e.target.value)} /></div>
                       <div className="col-span-1 md:col-span-3"><InputField label={i===0?"Nhiên liệu":""} placeholder="Loại nhiên liệu" value={item.fuelType} onChange={(e:any) => handleEquipmentChange(i, "fuelType", e.target.value)} /></div>
                       <div className="col-span-1 md:col-span-2"><InputField label={i===0?"Số lượng":""} type="number" value={item.quantity} onChange={(e:any) => handleEquipmentChange(i, "quantity", e.target.value)} /></div>
                    </div>
                    <button type="button" onClick={() => removeRow('equipmentList', i)} disabled={form.equipmentList.length === 1} className="absolute -top-2 -right-2 h-6 w-6 bg-red-100 text-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white disabled:hidden shadow-sm transition-all"><Trash2 size={12} /></button>
                  </div>
                ))}
              </div>
              <div className="mt-4"><Button variant="secondary" size="sm" icon={Plus} onClick={addEquipmentRow}>Thêm thiết bị</Button></div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 border-t border-slate-100 pt-6">
               <div>
                  <Label>Quy trình sản xuất (Ảnh)</Label>
                  <div className="mt-2 flex justify-center px-6 pt-8 pb-8 border-2 border-slate-300 border-dashed rounded-xl hover:bg-slate-50 relative group bg-slate-50/30">
                    <div className="space-y-2 text-center">
                      {previewImage ? <div className="relative"><img src={previewImage} alt="Preview" className="mx-auto h-48 object-contain rounded-lg" /></div> : <><div className="mx-auto h-14 w-14 text-slate-400 bg-white rounded-full shadow-sm border border-slate-200 flex items-center justify-center mb-3"><ImageIcon size={28} /></div><div className="text-sm text-slate-600 font-medium">Tải ảnh lên</div></>}
                      <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleImageUpload} accept="image/*" />
                    </div>
                  </div>
               </div>
               <div>
                  <Label htmlFor="techDescription">Thuyết minh quy trình</Label>
                  <textarea id="techDescription" name="techDescription" rows={8} className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg text-sm shadow-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none resize-none mt-2" value={form.techDescription} onChange={handleChange} />
               </div>
            </div>
        </SectionCard>

        {/* 4. QUY MÔ */}
        <SectionCard title="4. Quy mô" icon={Briefcase}>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField label="Diện tích cơ sở (m²)" type="number" id="area" name="area" value={form.area} onChange={handleChange} />
                <SelectField label="Ranh giới tổ chức" id="boundaryType" name="boundaryType" value={form.boundaryType} onChange={handleChange}>
                  <option value="operational">Kiểm soát vận hành</option>
                  <option value="financial">Kiểm soát tài chính</option>
                </SelectField>
                <div className="md:col-span-2"><InputField label="Vị trí thực hiện" id="projectLocation" name="projectLocation" value={form.projectLocation} onChange={handleChange} /></div>
                <div className="md:col-span-2"><InputField label="Ranh giới báo cáo" id="reportBoundary" name="reportBoundary" value={form.reportBoundary} onChange={handleChange} /></div>
                <InputField label="Số lượng lao động" type="number" id="workerCount" name="workerCount" value={form.workerCount} onChange={handleChange} />
                <InputField label="Công suất thiết kế" id="designCapacity" name="designCapacity" value={form.designCapacity} onChange={handleChange} />
                <InputField label="Tổng vốn điều lệ" id="initialCapital" name="initialCapital" value={form.initialCapital} onChange={handleChange} />
             </div>
        </SectionCard>

        {/* ========================================================= */}
        {/* 5. SỐ LIỆU HOẠT ĐỘNG                                       */}
        {/* ========================================================= */}
        <SectionCard title="5. Số liệu hoạt động" icon={Flame}>
            <div className="space-y-10">
              
              {/* 5.1 NGUỒN ĐỐT CỐ ĐỊNH */}
              <div>
                <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-bold text-emerald-800 uppercase flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Nguồn đốt cố định
                    </h4>
                    <Button variant="secondary" size="sm" icon={Plus} onClick={() => addRow('fixedCombustion')}>Thêm dòng</Button>
                </div>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-sm text-left text-slate-700">
                    <thead className="bg-slate-50 text-slate-700 uppercase font-semibold text-xs">
                      <tr>
                        <th className="px-4 py-3 border-b w-1/3">Loại nhiên liệu</th>
                        <th className="px-4 py-3 border-b w-24">Đơn vị đo</th>
                        <th className="px-4 py-3 border-b">Số liệu hoạt động</th>
                        <th className="px-4 py-3 border-b w-1/4">Nguồn dữ liệu</th>
                        <th className="px-2 py-3 border-b w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {form.fixedCombustion.map((item, i) => (
                        <tr key={i}>
                          <td className="p-2">
                             <SelectField value={item.fuelType} onChange={(e:any) => handleFuelChange('fixedCombustion', i, e.target.value)} hideLabel>
                                <option value="">-- Chọn nhiên liệu --</option>
                                {FIXED_FUELS.map(f => <option key={f.name} value={f.name}>{f.name}</option>)}
                             </SelectField>
                          </td>
                          <td className="p-2"><input disabled value={item.unit} className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-center" placeholder="..." /></td>
                          <td className="p-2"><InputField type="number" value={item.activityData} onChange={(e:any) => handleTableChange('fixedCombustion', i, 'activityData', e.target.value)} placeholder="0.00" hideLabel /></td>
                          <td className="p-2">
                             <SelectField value={item.dataSource} onChange={(e:any) => handleTableChange('fixedCombustion', i, 'dataSource', e.target.value)} hideLabel>
                                <option value="">-- Chọn nguồn --</option>
                                {DATA_SOURCES.map(src => <option key={src} value={src}>{src}</option>)}
                             </SelectField>
                          </td>
                          <td className="p-2 text-center">
                             <button type="button" onClick={() => removeRow('fixedCombustion', i)} className="text-slate-400 hover:text-red-500 p-2 rounded hover:bg-red-50 transition-colors"><Trash2 size={16} /></button>
                          </td>
                        </tr>
                      ))}
                      {form.fixedCombustion.length === 0 && <tr><td colSpan={5} className="p-4 text-center text-slate-400 italic">Chưa có dữ liệu</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 5.2 NGUỒN ĐỐT DI ĐỘNG */}
              <div>
                <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-bold text-emerald-800 uppercase flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-blue-500"></div> Nguồn đốt di động
                    </h4>
                    <Button variant="secondary" size="sm" icon={Plus} onClick={() => addRow('mobileCombustion')}>Thêm dòng</Button>
                </div>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-sm text-left text-slate-700">
                    <thead className="bg-slate-50 text-slate-700 uppercase font-semibold text-xs">
                      <tr>
                        <th className="px-4 py-3 border-b w-1/3">Loại nhiên liệu</th>
                        <th className="px-4 py-3 border-b w-24">Đơn vị đo</th>
                        <th className="px-4 py-3 border-b">Số liệu hoạt động</th>
                        <th className="px-4 py-3 border-b w-1/4">Nguồn dữ liệu</th>
                        <th className="px-2 py-3 border-b w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {form.mobileCombustion.map((item, i) => (
                        <tr key={i}>
                          <td className="p-2">
                             <SelectField value={item.fuelType} onChange={(e:any) => handleFuelChange('mobileCombustion', i, e.target.value)} hideLabel>
                                <option value="">-- Chọn nhiên liệu --</option>
                                {MOBILE_FUELS.map(f => <option key={f.name} value={f.name}>{f.name}</option>)}
                             </SelectField>
                          </td>
                          <td className="p-2"><input disabled value={item.unit} className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-center" placeholder="..." /></td>
                          <td className="p-2"><InputField type="number" value={item.activityData} onChange={(e:any) => handleTableChange('mobileCombustion', i, 'activityData', e.target.value)} placeholder="0.00" hideLabel /></td>
                          <td className="p-2">
                             <SelectField value={item.dataSource} onChange={(e:any) => handleTableChange('mobileCombustion', i, 'dataSource', e.target.value)} hideLabel>
                                <option value="">-- Chọn nguồn --</option>
                                {DATA_SOURCES.map(src => <option key={src} value={src}>{src}</option>)}
                             </SelectField>
                          </td>
                          <td className="p-2 text-center">
                             <button type="button" onClick={() => removeRow('mobileCombustion', i)} className="text-slate-400 hover:text-red-500 p-2 rounded hover:bg-red-50 transition-colors"><Trash2 size={16} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 5.3 NGUỒN PHÂN TÁN */}
              <div>
                <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-bold text-emerald-800 uppercase flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-orange-500"></div> Nguồn phân tán, rò rỉ
                    </h4>
                    <Button variant="secondary" size="sm" icon={Plus} onClick={() => addRow('fugitiveEmissions')}>Thêm dòng</Button>
                </div>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-sm text-left text-slate-700">
                    <thead className="bg-slate-50 text-slate-700 uppercase font-semibold text-xs">
                      <tr>
                        <th className="px-4 py-3 border-b w-1/3">Nguồn phát tán</th>
                        <th className="px-4 py-3 border-b w-1/4">Loại môi chất</th>
                        <th className="px-4 py-3 border-b">Lượng nạp (KG)</th>
                        <th className="px-4 py-3 border-b">Số lượng</th>
                        <th className="px-2 py-3 border-b w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {form.fugitiveEmissions.map((item, i) => (
                        <tr key={i}>
                          <td className="p-2"><InputField value={item.sourceName} onChange={(e:any) => handleTableChange('fugitiveEmissions', i, 'sourceName', e.target.value)} placeholder="VD: Máy lạnh..." hideLabel /></td>
                          <td className="p-2">
                              <SelectField value={item.refrigerant} onChange={(e:any) => handleTableChange('fugitiveEmissions', i, 'refrigerant', e.target.value)} hideLabel>
                                <option value="">-- Chọn môi chất --</option>
                                {REFRIGERANTS.map(r => <option key={r} value={r}>{r}</option>)}
                              </SelectField>
                          </td>
                          <td className="p-2"><InputField type="number" value={item.topUpAmount} onChange={(e:any) => handleTableChange('fugitiveEmissions', i, 'topUpAmount', e.target.value)} hideLabel /></td>
                          <td className="p-2"><InputField type="number" value={item.quantity} onChange={(e:any) => handleTableChange('fugitiveEmissions', i, 'quantity', e.target.value)} hideLabel /></td>
                          <td className="p-2 text-center">
                             <button type="button" onClick={() => removeRow('fugitiveEmissions', i)} className="text-slate-400 hover:text-red-500 p-2 rounded hover:bg-red-50 transition-colors"><Trash2 size={16} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 5.4 NƯỚC THẢI */}
              <div>
                 <h4 className="text-sm font-bold text-emerald-800 uppercase mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-cyan-500"></div> Xử lí nước thải sinh hoạt
                </h4>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                   <table className="w-full text-sm text-center text-slate-700">
                      <thead className="bg-slate-50 text-slate-700 font-semibold text-xs uppercase">
                        <tr>
                          <th className="px-2 py-3 border-b text-left w-40">Tháng</th>
                          {[...Array(12)].map((_, i) => <th key={i} className="px-1 py-3 border-b w-16">{i + 1}</th>)}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        <tr>
                          <td className="px-4 py-3 text-left font-medium">Số ngày làm việc</td>
                          {form.wastewaterTreatment.map((item, i) => (
                             <td key={i} className="p-1"><input className="w-full text-center p-1 border border-slate-200 rounded text-xs focus:border-emerald-500 focus:ring-1 outline-none" value={item.workDays} onChange={(e) => handleTableChange('wastewaterTreatment', i, 'workDays', e.target.value)} /></td>
                          ))}
                        </tr>
                        <tr>
                          <td className="px-4 py-3 text-left font-medium">Số lượng nhân viên</td>
                          {form.wastewaterTreatment.map((item, i) => (
                             <td key={i} className="p-1"><input className="w-full text-center p-1 border border-slate-200 rounded text-xs focus:border-emerald-500 focus:ring-1 outline-none" value={item.workerCount} onChange={(e) => handleTableChange('wastewaterTreatment', i, 'workerCount', e.target.value)} /></td>
                          ))}
                        </tr>
                      </tbody>
                   </table>
                </div>
              </div>

            </div>
        </SectionCard>

        {/* FOOTER ACTIONS */}
        <div className="flex justify-end gap-4 pt-6 pb-10 border-t border-slate-200">
             <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-lg mr-auto border border-emerald-100">
               <CheckCircle2 size={18} /><span className="text-sm font-medium">Dữ liệu tự động lưu nháp</span>
             </div>
             <Button variant="secondary" size="lg" onClick={() => navigate("/facilities")}>Hủy bỏ</Button>
             <Button type="submit" size="lg" variant="primary" icon={Save} className="px-8 shadow-emerald-500/30">Lưu Hồ Sơ</Button>
        </div>

      </main>
    </div>
  );
};

export default AddFacilityPage;