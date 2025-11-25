import React, { useState, ChangeEvent, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Save,
  Building2,
  UserSquare2,
  Briefcase,
  MapPin,
  Factory,
  Flame,
  Zap,
  Droplet,
  Plus,
  Trash2,
  Image as ImageIcon,
  CheckCircle2,
  LucideIcon,
  ChevronRight,
  FileBarChart,
  ArrowLeft,
  Scale
} from "lucide-react";

/* ===================================================== */
/* 1. CONSTANTS & TYPES                                  */
/* ===================================================== */

// --- Options ---
const FIXED_FUELS = [
  { name: "Dầu DO (Diesel)", unit: "Lít", factor: 2.68 }, 
  { name: "Dầu FO (Mazut)", unit: "Lít", factor: 3.1 },
  { name: "Dầu thô", unit: "Lít", factor: 3.0 },
  { name: "Xăng (Gasoline)", unit: "Lít", factor: 2.3 },
  { name: "Khí hóa lỏng (LPG)", unit: "Kg", factor: 2.9 },
  { name: "Khí tự nhiên (NG)", unit: "m3", factor: 1.9 },
  { name: "Than đá (Antraxit)", unit: "Kg", factor: 2.4 },
  { name: "Than sub-bitum", unit: "Kg", factor: 2.2 },
  { name: "Sinh khối (Biomass)", unit: "Kg", factor: 0.1 }, 
  { name: "Than củi (Charcoal)", unit: "Kg", factor: 0.5 },
];

const MOBILE_FUELS = [
  { name: "Xăng (Gasoline)", unit: "Lít", factor: 2.3 },
  { name: "Dầu DO (Diesel)", unit: "Lít", factor: 2.68 },
  { name: "Khí hóa lỏng (LPG)", unit: "Kg", factor: 2.9 },
  { name: "Khí tự nhiên (NG)", unit: "Kg", factor: 2.7 },
];

const REFRIGERANTS = [
  { name: "R23", gwp: 14800 },
  { name: "R32", gwp: 675 },
  { name: "R134a", gwp: 1430 },
  { name: "R22", gwp: 1810 },
  { name: "R123", gwp: 77 },
  { name: "R410A", gwp: 2088 },
  { name: "R404A", gwp: 3922 },
  { name: "R407C", gwp: 1774 },
  { name: "CO2", gwp: 1 },
];

const DATA_SOURCES = ["Hóa đơn GTGT", "Sổ nhật ký vận hành", "Đồng hồ đo đếm", "Báo cáo kho", "Khác"];

// --- Interfaces ---

interface InfrastructureItem { name: string; area: string; }
interface ProcessStage { stage: string; input: string; energy: string; output: string; ghgEstimate: string; }
interface MachineItem { name: string; capacity: string; brand: string; fuelType: string; quantity: string; }

interface CombustionItem { fuelType: string; unit: string; activityData: string; dataSource: string; factor?: number; }
interface FugitiveItem { sourceName: string; refrigerant: string; topUpAmount: string; quantity: string; dataSource: string; gwp?: number; }
interface MonthlyData { month: number; val1: string; val2: string; dataSource?: string; } 

interface FacilityFormData {
  // 1.1 Tên cơ sở
  facilityName: string; capacity: string; address: string; businessLicense: string;
  // 1.2 Đại diện pháp luật
  repName: string; repDob: string; repNationality: string; repTitle: string; repContactAddress: string;
  
  // 1.3 Quy mô & Ranh giới (Scale & Boundaries)
  landArea: string; // Diện tích cơ sở thực hiện
  boundaryMethod: 'control' | 'financial'; // Phương pháp kiểm soát
  projectLocation: string; // Vị trí thực hiện dự án
  reportBoundaryDescription: string; // Ranh giới báo cáo (User nhập liệu)
  workerCount: string; // Số lượng lao động
  designCapacity: string; // Công suất thiết kế
  initialCapital: string; // Tổng vốn điều lệ ban đầu

  // 2.1 Ranh giới địa lý (Chi tiết)
  boundaryEast: string; boundaryWest: string; boundarySouth: string; boundaryNorth: string;
  
  // 2.2 Hạ tầng & CN
  infrastructureList: InfrastructureItem[];
  productionImage: File | null;
  productionDescription: string;
  processStages: ProcessStage[]; 
  machineList: MachineItem[]; 

  // Số liệu hoạt động (Data)
  // Scope 1
  fixedCombustion: CombustionItem[];
  mobileCombustion: CombustionItem[];
  fugitiveEmissions: FugitiveItem[];
  wastewater: MonthlyData[];

  // Scope 2
  electricity: MonthlyData[];
}

/* ===================================================== */
/* 2. UI COMPONENTS                                      */
/* ===================================================== */

const SectionCard: React.FC<{ title: string; subtitle?: string; icon: LucideIcon; children: React.ReactNode; className?: string }> = ({ title, subtitle, icon: Icon, children, className = "" }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6 ${className}`}>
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

const InputField: React.FC<any> = ({ label, className = "", error, hideLabel, ...props }) => (
  <div className={`w-full ${className}`}>
    {label && !hideLabel && <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>}
    <input
      className={`w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all disabled:bg-slate-100 ${error ? 'border-red-500' : ''}`}
      {...props}
    />
  </div>
);

/* ===================================================== */
/* 3. MAIN COMPONENT                                     */
/* ===================================================== */

const AddFacilityPage: React.FC = () => {
  const navigate = useNavigate();
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // --- INITIAL STATE ---
  const [form, setForm] = useState<FacilityFormData>({
    // 1.1
    facilityName: "", capacity: "", address: "", businessLicense: "",
    // 1.2
    repName: "", repDob: "", repNationality: "Việt Nam", repTitle: "", repContactAddress: "",
    // 1.3 Quy mô
    landArea: "", boundaryMethod: 'control', projectLocation: "", reportBoundaryDescription: "", 
    workerCount: "", designCapacity: "", initialCapital: "",
    
    // 2.1 Địa lý
    boundaryEast: "", boundaryWest: "", boundarySouth: "", boundaryNorth: "",
    // 2.2
    infrastructureList: [{ name: "Nhà xưởng", area: "" }, { name: "Văn phòng", area: "" }],
    productionImage: null, productionDescription: "",
    processStages: [{ stage: "", input: "", energy: "", output: "", ghgEstimate: "" }],
    machineList: [{ name: "", capacity: "", brand: "", fuelType: "", quantity: "" }],

    // Data
    fixedCombustion: [],
    mobileCombustion: [],
    fugitiveEmissions: [],
    wastewater: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, val1: "", val2: "" })),
    electricity: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, val1: "", val2: "", dataSource: "Hóa đơn điện lực" })),
  });

  // --- HANDLERS ---
  const handleChange = (field: keyof FacilityFormData, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleDeepChange = (list: keyof FacilityFormData, index: number, field: string, value: any) => {
    setForm(prev => ({
      ...prev,
      // @ts-ignore
      [list]: prev[list].map((item, i) => i === index ? { ...item, [field]: value } : item)
    }));
  };

  const addRow = (list: keyof FacilityFormData, template: any) => {
    // @ts-ignore
    setForm(prev => ({ ...prev, [list]: [...prev[list], template] }));
  };

  const removeRow = (list: keyof FacilityFormData, index: number) => {
    // @ts-ignore
    setForm(prev => ({ ...prev, [list]: prev[list].filter((_, i) => i !== index) }));
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setForm(prev => ({ ...prev, productionImage: file }));
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  // --- Calculation Logic ---
  const results = useMemo(() => {
    const fixed = form.fixedCombustion.reduce((acc, item) => acc + (parseFloat(item.activityData) || 0) * (item.factor || 0), 0) / 1000;
    const mobile = form.mobileCombustion.reduce((acc, item) => acc + (parseFloat(item.activityData) || 0) * (item.factor || 0), 0) / 1000;
    const fugitive = form.fugitiveEmissions.reduce((acc, item) => acc + ((parseFloat(item.topUpAmount) || 0) * (item.gwp || 0)), 0) / 1000;
    const wastewater = form.wastewater.reduce((acc, item) => acc + ((parseFloat(item.val1) || 0) * (parseFloat(item.val2) || 0) * 0.05), 0) / 1000; 
    const electricity = form.electricity.reduce((acc, item) => acc + (parseFloat(item.val1) || 0) * 0.7221, 0) / 1000;

    const scope1Total = fixed + mobile + fugitive + wastewater;
    const scope2Total = electricity;
    const total = scope1Total + scope2Total;

    return { fixed, mobile, fugitive, wastewater, scope1Total, scope2Total, total };
  }, [form]);

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 font-sans text-slate-800">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        {/* ======================= */}
        {/* 1. THÔNG TIN CHUNG      */}
        {/* ======================= */}
        <SectionCard title="1. Thông tin chung & Pháp lý" icon={Building2}>
          {/* 1.1 Tên cơ sở */}
          <div className="mb-6">
            <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">1.1 Thông tin Cơ sở</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField label="Tên cơ sở" value={form.facilityName} onChange={(e: any) => handleChange("facilityName", e.target.value)} placeholder="Nhập tên cơ sở..." />
              <InputField label="Công suất" value={form.capacity} onChange={(e: any) => handleChange("capacity", e.target.value)} placeholder="VD: 1,000 SP/năm" />
              <div className="md:col-span-2"><InputField label="Địa chỉ" value={form.address} onChange={(e: any) => handleChange("address", e.target.value)} /></div>
              <InputField label="Giấy phép kinh doanh" value={form.businessLicense} onChange={(e: any) => handleChange("businessLicense", e.target.value)} />
            </div>
          </div>

          {/* 1.2 Đại diện pháp luật */}
          <div className="mb-6">
             <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">1.2 Đại diện pháp luật</h4>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <InputField label="Họ và tên" value={form.repName} onChange={(e: any) => handleChange("repName", e.target.value)} />
                <InputField type="date" label="Ngày sinh" value={form.repDob} onChange={(e: any) => handleChange("repDob", e.target.value)} />
                <InputField label="Quốc tịch" value={form.repNationality} onChange={(e: any) => handleChange("repNationality", e.target.value)} />
                <InputField label="Chức danh" value={form.repTitle} onChange={(e: any) => handleChange("repTitle", e.target.value)} />
                <div className="md:col-span-2"><InputField label="Địa chỉ liên lạc" value={form.repContactAddress} onChange={(e: any) => handleChange("repContactAddress", e.target.value)} /></div>
             </div>
          </div>

          {/* 1.3 QUY MÔ & RANH GIỚI (Phần được thêm mới theo yêu cầu) */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2 flex items-center gap-2">
                <Scale size={16} className="text-emerald-600"/> 1.3 Quy mô & Ranh giới hoạt động
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <InputField label="Diện tích cơ sở thực hiện (m2)" value={form.landArea} onChange={(e: any) => handleChange("landArea", e.target.value)} placeholder="VD: 5,000" />
                <InputField label="Công suất thiết kế" value={form.designCapacity} onChange={(e: any) => handleChange("designCapacity", e.target.value)} />
                <InputField label="Tổng vốn điều lệ ban đầu" value={form.initialCapital} onChange={(e: any) => handleChange("initialCapital", e.target.value)} />
                <InputField label="Số lượng lao động" value={form.workerCount} onChange={(e: any) => handleChange("workerCount", e.target.value)} />
                <div className="md:col-span-2"><InputField label="Vị trí thực hiện dự án" value={form.projectLocation} onChange={(e: any) => handleChange("projectLocation", e.target.value)} /></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
                <div>
                     <label className="block text-sm font-bold text-slate-700 mb-2">Ranh giới tổ chức</label>
                     <div className="flex gap-4 mt-2">
                        <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded border border-slate-200 shadow-sm hover:border-emerald-500">
                            <input type="radio" name="method" checked={form.boundaryMethod === 'control'} onChange={() => handleChange('boundaryMethod', 'control')} className="text-emerald-600 focus:ring-emerald-500"/>
                            <span className="text-sm">Kiểm soát vận hành</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded border border-slate-200 shadow-sm hover:border-emerald-500">
                            <input type="radio" name="method" checked={form.boundaryMethod === 'financial'} onChange={() => handleChange('boundaryMethod', 'financial')} className="text-emerald-600 focus:ring-emerald-500"/>
                            <span className="text-sm">Kiểm soát tài chính</span>
                        </label>
                     </div>
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Ranh giới báo cáo</label>
                    <textarea 
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm shadow-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                        rows={2}
                        placeholder="Mô tả phạm vi báo cáo (hoặc ghi chú xem tại bảng nhập liệu Scope 1, 2)..."
                        value={form.reportBoundaryDescription}
                        onChange={(e) => handleChange("reportBoundaryDescription", e.target.value)}
                    />
                    <p className="text-xs text-slate-500 mt-1 italic">* User nhập liệu chi tiết ở bản Phạm vi nhận diện nguồn phát thải</p>
                </div>
            </div>
          </div>
        </SectionCard>

        {/* ======================= */}
        {/* 2. RANH GIỚI & HẠ TẦNG  */}
        {/* ======================= */}
        <SectionCard title="2. Cơ sở hạ tầng & Quy trình" icon={Factory}>
           {/* 2.1 Ranh giới địa lý */}
           <div className="mb-6">
             <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-2">
                <h4 className="text-sm font-bold text-slate-900 uppercase">2.1 Ranh giới địa lý của cơ sở</h4>
             </div>
             
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <InputField label="Phía Đông giáp" value={form.boundaryEast} onChange={(e: any) => handleChange("boundaryEast", e.target.value)} />
                <InputField label="Phía Tây giáp" value={form.boundaryWest} onChange={(e: any) => handleChange("boundaryWest", e.target.value)} />
                <InputField label="Phía Nam giáp" value={form.boundarySouth} onChange={(e: any) => handleChange("boundarySouth", e.target.value)} />
                <InputField label="Phía Bắc giáp" value={form.boundaryNorth} onChange={(e: any) => handleChange("boundaryNorth", e.target.value)} />
             </div>
           </div>

           {/* 2.2 Hạ tầng & Quy trình */}
           <div>
             <h4 className="text-sm font-bold text-slate-900 uppercase mb-4 border-b border-slate-100 pb-2">2.2 Cơ sở hạ tầng & Công nghệ</h4>
             
             {/* 2.2.1 Hạ tầng */}
             <div className="mb-6">
                <div className="flex justify-between mb-2">
                    <label className="text-sm font-semibold text-slate-700">2.2.1 Bảng hạng mục công trình</label>
                    <button type="button" onClick={() => addRow('infrastructureList', { name: "", area: "" })} className="text-emerald-600 text-xs font-bold hover:underline">+ Thêm hạng mục</button>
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
                                    <td className="p-2"><input className="w-full bg-transparent outline-none" placeholder="Tên hạng mục..." value={item.name} onChange={(e) => handleDeepChange('infrastructureList', idx, 'name', e.target.value)}/></td>
                                    <td className="p-2"><input className="w-full bg-transparent outline-none" placeholder="0" value={item.area} onChange={(e) => handleDeepChange('infrastructureList', idx, 'area', e.target.value)}/></td>
                                    <td className="p-2"><button onClick={() => removeRow('infrastructureList', idx)} className="text-red-400 hover:text-red-600"><Trash2 size={14}/></button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
             </div>

             {/* 2.2.2 Quy trình */}
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div>
                   <label className="text-sm font-semibold text-slate-700 mb-2 block">Sơ đồ quy trình sản xuất</label>
                   <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center bg-slate-50 cursor-pointer hover:bg-slate-100 relative h-40">
                      {previewImage ? <img src={previewImage} className="h-full object-contain" alt="Process" /> : <div className="text-center text-slate-400"><ImageIcon className="mx-auto mb-2"/><span>Tải ảnh sơ đồ</span></div>}
                      <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleImageUpload} accept="image/*" />
                   </div>
                </div>
                <div>
                    <label className="text-sm font-semibold text-slate-700 mb-2 block">Thuyết minh quy trình</label>
                    <textarea className="w-full h-40 p-3 border border-slate-300 rounded-lg text-sm focus:border-emerald-500 focus:ring-1 outline-none resize-none" placeholder="Mô tả tóm tắt quy trình..." value={form.productionDescription} onChange={(e) => handleChange("productionDescription", e.target.value)}></textarea>
                </div>
             </div>
             
             {/* Bảng phân tích công đoạn 2.3 */}
             <div className="mb-6">
                <div className="flex justify-between mb-2">
                    <label className="text-sm font-semibold text-slate-700">Bảng 2.3 Phân tích công đoạn sản xuất</label>
                    <button type="button" onClick={() => addRow('processStages', { stage: "", input: "", energy: "", output: "", ghgEstimate: "" })} className="text-emerald-600 text-xs font-bold hover:underline">+ Thêm công đoạn</button>
                </div>
                <div className="overflow-x-auto border rounded-lg">
                    <table className="w-full text-sm text-left min-w-[700px]">
                        <thead className="bg-slate-50 font-semibold text-slate-600">
                            <tr>
                                <th className="p-2">Công đoạn</th>
                                <th className="p-2">Nguyên liệu đầu vào</th>
                                <th className="p-2">Năng lượng sử dụng</th>
                                <th className="p-2">Đầu ra/Phát thải</th>
                                <th className="p-2">GHG ước tính</th>
                                <th className="p-2 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                             {form.processStages.map((item, idx) => (
                                <tr key={idx}>
                                    <td className="p-2"><input className="w-full border rounded px-2 py-1" value={item.stage} onChange={(e) => handleDeepChange('processStages', idx, 'stage', e.target.value)} /></td>
                                    <td className="p-2"><input className="w-full border rounded px-2 py-1" value={item.input} onChange={(e) => handleDeepChange('processStages', idx, 'input', e.target.value)} /></td>
                                    <td className="p-2"><input className="w-full border rounded px-2 py-1" value={item.energy} onChange={(e) => handleDeepChange('processStages', idx, 'energy', e.target.value)} /></td>
                                    <td className="p-2"><input className="w-full border rounded px-2 py-1" value={item.output} onChange={(e) => handleDeepChange('processStages', idx, 'output', e.target.value)} /></td>
                                    <td className="p-2"><input className="w-full border rounded px-2 py-1" value={item.ghgEstimate} onChange={(e) => handleDeepChange('processStages', idx, 'ghgEstimate', e.target.value)} /></td>
                                    <td className="p-2"><button onClick={() => removeRow('processStages', idx)} className="text-red-400 hover:text-red-600"><Trash2 size={14}/></button></td>
                                </tr>
                             ))}
                        </tbody>
                    </table>
                </div>
             </div>

              {/* Bảng Máy móc 2.4 */}
              <div className="mb-2">
                <div className="flex justify-between mb-2">
                    <label className="text-sm font-semibold text-slate-700">Bảng 2.4 Danh mục máy móc thiết bị</label>
                    <button type="button" onClick={() => addRow('machineList', { name: "", capacity: "", brand: "", fuelType: "", quantity: "" })} className="text-emerald-600 text-xs font-bold hover:underline">+ Thêm thiết bị</button>
                </div>
                <div className="overflow-x-auto border rounded-lg">
                    <table className="w-full text-sm text-left min-w-[600px]">
                        <thead className="bg-slate-50 font-semibold text-slate-600">
                            <tr>
                                <th className="p-2">Tên thiết bị</th>
                                <th className="p-2">Công suất</th>
                                <th className="p-2">Nhãn hiệu</th>
                                <th className="p-2">Nhiên liệu</th>
                                <th className="p-2 w-20">SL</th>
                                <th className="p-2 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                             {form.machineList.map((item, idx) => (
                                <tr key={idx}>
                                    <td className="p-2"><input className="w-full border rounded px-2 py-1" value={item.name} onChange={(e) => handleDeepChange('machineList', idx, 'name', e.target.value)} /></td>
                                    <td className="p-2"><input className="w-full border rounded px-2 py-1" value={item.capacity} onChange={(e) => handleDeepChange('machineList', idx, 'capacity', e.target.value)} /></td>
                                    <td className="p-2"><input className="w-full border rounded px-2 py-1" value={item.brand} onChange={(e) => handleDeepChange('machineList', idx, 'brand', e.target.value)} /></td>
                                    <td className="p-2"><input className="w-full border rounded px-2 py-1" value={item.fuelType} onChange={(e) => handleDeepChange('machineList', idx, 'fuelType', e.target.value)} /></td>
                                    <td className="p-2"><input className="w-full border rounded px-2 py-1" type="number" value={item.quantity} onChange={(e) => handleDeepChange('machineList', idx, 'quantity', e.target.value)} /></td>
                                    <td className="p-2"><button onClick={() => removeRow('machineList', idx)} className="text-red-400 hover:text-red-600"><Trash2 size={14}/></button></td>
                                </tr>
                             ))}
                        </tbody>
                    </table>
                </div>
             </div>
           </div>
        </SectionCard>

        {/* ======================= */}
        {/* 3. SỐ LIỆU (SCOPE 1)    */}
        {/* ======================= */}
        <SectionCard title="Số liệu hoạt động - Scope 1 (Trực tiếp)" subtitle="Phát thải từ quá trình đốt nhiên liệu, rò rỉ và xử lý chất thải" icon={Flame}>
            
            {/* NGUỒN CỐ ĐỊNH */}
            <div className="mb-8">
                <div className="flex justify-between items-center mb-2">
                    <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-orange-500"></div> Nguồn đốt cố định</h5>
                    <button onClick={() => addRow('fixedCombustion', { fuelType: "", unit: "", activityData: "", dataSource: "" })} className="text-xs bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded text-slate-600 font-medium">+ Thêm nguồn</button>
                </div>
                <table className="w-full text-sm text-left border border-slate-200 rounded-lg overflow-hidden">
                    <thead className="bg-slate-50 font-semibold text-slate-600 text-xs uppercase">
                        <tr><th className="p-2">Loại nhiên liệu</th><th className="p-2 w-24">Đơn vị</th><th className="p-2">Số liệu hoạt động</th><th className="p-2">Nguồn dữ liệu</th><th className="p-2 w-10"></th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {form.fixedCombustion.map((item, idx) => (
                            <tr key={idx}>
                                <td className="p-2">
                                    <select className="w-full border rounded p-1.5" value={item.fuelType} onChange={(e) => {
                                        const fuel = FIXED_FUELS.find(f => f.name === e.target.value);
                                        const newItems = [...form.fixedCombustion];
                                        newItems[idx] = { ...newItems[idx], fuelType: e.target.value, unit: fuel?.unit || "", factor: fuel?.factor };
                                        setForm({...form, fixedCombustion: newItems});
                                    }}>
                                        <option value="">Chọn nhiên liệu...</option>
                                        {FIXED_FUELS.map(f => <option key={f.name} value={f.name}>{f.name}</option>)}
                                    </select>
                                </td>
                                <td className="p-2"><input disabled className="w-full bg-slate-100 border rounded p-1.5 text-center" value={item.unit} /></td>
                                <td className="p-2"><input type="number" className="w-full border rounded p-1.5" placeholder="0.00" value={item.activityData} onChange={(e) => handleDeepChange('fixedCombustion', idx, 'activityData', e.target.value)} /></td>
                                <td className="p-2">
                                    <select className="w-full border rounded p-1.5" value={item.dataSource} onChange={(e) => handleDeepChange('fixedCombustion', idx, 'dataSource', e.target.value)}>
                                        <option value="">Nguồn...</option>
                                        {DATA_SOURCES.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </td>
                                <td className="p-2 text-center"><button onClick={() => removeRow('fixedCombustion', idx)} className="text-slate-400 hover:text-red-500"><Trash2 size={16}/></button></td>
                            </tr>
                        ))}
                         {form.fixedCombustion.length === 0 && <tr><td colSpan={5} className="p-4 text-center text-slate-400 italic">Chưa có dữ liệu</td></tr>}
                    </tbody>
                </table>
            </div>

            {/* NGUỒN DI ĐỘNG */}
            <div className="mb-8">
                <div className="flex justify-between items-center mb-2">
                    <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Nguồn đốt di động</h5>
                    <button onClick={() => addRow('mobileCombustion', { fuelType: "", unit: "", activityData: "", dataSource: "" })} className="text-xs bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded text-slate-600 font-medium">+ Thêm nguồn</button>
                </div>
                <table className="w-full text-sm text-left border border-slate-200 rounded-lg overflow-hidden">
                    <thead className="bg-slate-50 font-semibold text-slate-600 text-xs uppercase">
                         <tr><th className="p-2">Loại nhiên liệu</th><th className="p-2 w-24">Đơn vị</th><th className="p-2">Số liệu hoạt động</th><th className="p-2">Nguồn dữ liệu</th><th className="p-2 w-10"></th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {form.mobileCombustion.map((item, idx) => (
                            <tr key={idx}>
                                <td className="p-2">
                                    <select className="w-full border rounded p-1.5" value={item.fuelType} onChange={(e) => {
                                        const fuel = MOBILE_FUELS.find(f => f.name === e.target.value);
                                        const newItems = [...form.mobileCombustion];
                                        newItems[idx] = { ...newItems[idx], fuelType: e.target.value, unit: fuel?.unit || "", factor: fuel?.factor };
                                        setForm({...form, mobileCombustion: newItems});
                                    }}>
                                        <option value="">Chọn nhiên liệu...</option>
                                        {MOBILE_FUELS.map(f => <option key={f.name} value={f.name}>{f.name}</option>)}
                                    </select>
                                </td>
                                <td className="p-2"><input disabled className="w-full bg-slate-100 border rounded p-1.5 text-center" value={item.unit} /></td>
                                <td className="p-2"><input type="number" className="w-full border rounded p-1.5" placeholder="0.00" value={item.activityData} onChange={(e) => handleDeepChange('mobileCombustion', idx, 'activityData', e.target.value)} /></td>
                                <td className="p-2">
                                     <select className="w-full border rounded p-1.5" value={item.dataSource} onChange={(e) => handleDeepChange('mobileCombustion', idx, 'dataSource', e.target.value)}>
                                        <option value="">Nguồn...</option>
                                        {DATA_SOURCES.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </td>
                                <td className="p-2 text-center"><button onClick={() => removeRow('mobileCombustion', idx)} className="text-slate-400 hover:text-red-500"><Trash2 size={16}/></button></td>
                            </tr>
                        ))}
                        {form.mobileCombustion.length === 0 && <tr><td colSpan={5} className="p-4 text-center text-slate-400 italic">Chưa có dữ liệu</td></tr>}
                    </tbody>
                </table>
            </div>

            {/* PHÂN TÁN / RÒ RỈ */}
            <div className="mb-8">
                 <div className="flex justify-between items-center mb-2">
                    <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-purple-500"></div> Nguồn phân tán, rò rỉ</h5>
                    <button onClick={() => addRow('fugitiveEmissions', { sourceName: "", refrigerant: "", topUpAmount: "", quantity: "1", dataSource: "" })} className="text-xs bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded text-slate-600 font-medium">+ Thêm gas</button>
                </div>
                <table className="w-full text-sm text-left border border-slate-200 rounded-lg overflow-hidden">
                    <thead className="bg-slate-50 font-semibold text-slate-600 text-xs uppercase">
                         <tr><th className="p-2">Nguồn phát tán</th><th className="p-2">Môi chất lạnh</th><th className="p-2">Lượng nạp (Kg)</th><th className="p-2">Số lượng</th><th className="p-2 w-10"></th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {form.fugitiveEmissions.map((item, idx) => (
                            <tr key={idx}>
                                <td className="p-2"><input className="w-full border rounded p-1.5" placeholder="VD: Máy lạnh..." value={item.sourceName} onChange={(e) => handleDeepChange('fugitiveEmissions', idx, 'sourceName', e.target.value)} /></td>
                                <td className="p-2">
                                    <select className="w-full border rounded p-1.5" value={item.refrigerant} onChange={(e) => {
                                         const gas = REFRIGERANTS.find(g => g.name === e.target.value);
                                         const newItems = [...form.fugitiveEmissions];
                                         newItems[idx] = { ...newItems[idx], refrigerant: e.target.value, gwp: gas?.gwp };
                                         setForm({...form, fugitiveEmissions: newItems});
                                    }}>
                                        <option value="">Chọn môi chất...</option>
                                        {REFRIGERANTS.map(r => <option key={r.name} value={r.name}>{r.name}</option>)}
                                    </select>
                                </td>
                                <td className="p-2"><input type="number" className="w-full border rounded p-1.5" placeholder="0.00" value={item.topUpAmount} onChange={(e) => handleDeepChange('fugitiveEmissions', idx, 'topUpAmount', e.target.value)} /></td>
                                <td className="p-2"><input type="number" className="w-full border rounded p-1.5" value={item.quantity} onChange={(e) => handleDeepChange('fugitiveEmissions', idx, 'quantity', e.target.value)} /></td>
                                <td className="p-2 text-center"><button onClick={() => removeRow('fugitiveEmissions', idx)} className="text-slate-400 hover:text-red-500"><Trash2 size={16}/></button></td>
                            </tr>
                        ))}
                         {form.fugitiveEmissions.length === 0 && <tr><td colSpan={5} className="p-4 text-center text-slate-400 italic">Chưa có dữ liệu</td></tr>}
                    </tbody>
                </table>
            </div>

            {/* XỬ LÝ NƯỚC THẢI - BẢNG 12 THÁNG NGANG */}
             <div>
                <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-2"><div className="w-2 h-2 rounded-full bg-cyan-500"></div> Xử lý nước thải sinh hoạt (Theo tháng)</h5>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-sm text-center">
                        <thead className="bg-slate-50 font-semibold text-slate-600 text-xs">
                            <tr>
                                <th className="p-2 text-left min-w-[150px]">Chỉ số</th>
                                {form.wastewater.map(m => <th key={m.month} className="p-2 min-w-[60px]">{m.month}</th>)}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            <tr>
                                <td className="p-2 text-left font-medium">Số ngày làm việc</td>
                                {form.wastewater.map((m, idx) => (
                                    <td key={idx} className="p-1"><input className="w-full text-center border border-slate-200 rounded p-1 text-xs" value={m.val1} onChange={(e) => handleDeepChange('wastewater', idx, 'val1', e.target.value)} /></td>
                                ))}
                            </tr>
                             <tr>
                                <td className="p-2 text-left font-medium">Số lượng NV</td>
                                {form.wastewater.map((m, idx) => (
                                    <td key={idx} className="p-1"><input className="w-full text-center border border-slate-200 rounded p-1 text-xs" value={m.val2} onChange={(e) => handleDeepChange('wastewater', idx, 'val2', e.target.value)} /></td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </SectionCard>

        {/* ======================= */}
        {/* 4. SỐ LIỆU (SCOPE 2)    */}
        {/* ======================= */}
        <SectionCard title="Số liệu hoạt động - Scope 2 (Gián tiếp)" subtitle="Phát thải gián tiếp từ tiêu thụ năng lượng (Điện lưới)" icon={Zap}>
             <div>
                <h5 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-2"><div className="w-2 h-2 rounded-full bg-yellow-500"></div> Điện mua lưới (kWh)</h5>
                 <div className="overflow-hidden border border-slate-200 rounded-lg">
                     <table className="w-full text-sm text-left">
                         <thead className="bg-slate-50 font-semibold text-slate-600 text-xs uppercase">
                             <tr><th className="p-2">Tháng</th><th className="p-2">Lượng điện sử dụng (kWh)</th><th className="p-2">Nguồn dữ liệu</th></tr>
                         </thead>
                         <tbody className="divide-y divide-slate-100">
                             {form.electricity.map((item, idx) => (
                                 <tr key={idx}>
                                     <td className="p-2 font-medium w-20 text-center">{item.month}</td>
                                     <td className="p-2">
                                         <input type="number" className="w-full border rounded p-1.5" placeholder="0" value={item.val1} onChange={(e) => handleDeepChange('electricity', idx, 'val1', e.target.value)} />
                                     </td>
                                     <td className="p-2">
                                         <input className="w-full border rounded p-1.5" value={item.dataSource} onChange={(e) => handleDeepChange('electricity', idx, 'dataSource', e.target.value)} />
                                     </td>
                                 </tr>
                             ))}
                         </tbody>
                         <tfoot className="bg-slate-50 font-bold text-slate-700">
                             <tr>
                                 <td className="p-2 text-center">Tổng</td>
                                 <td className="p-2">{form.electricity.reduce((acc, curr) => acc + (parseFloat(curr.val1) || 0), 0).toLocaleString()} kWh</td>
                                 <td></td>
                             </tr>
                         </tfoot>
                     </table>
                 </div>
             </div>
        </SectionCard>

        {/* ======================= */}
        {/* 5. TỔNG HỢP (OUTPUT)    */}
        {/* ======================= */}
        <SectionCard title="Output: Tổng hợp kết quả kiểm kê" icon={FileBarChart}>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border border-slate-200 rounded-lg">
                    <thead className="bg-emerald-600 text-white font-semibold">
                        <tr>
                            <th className="p-3">STT</th>
                            <th className="p-3">Nguồn phát thải</th>
                            <th className="p-3 text-right">Kết quả (tCO2e)</th>
                            <th className="p-3 text-right">Phần trăm (%)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {/* Scope 1 Header */}
                        <tr className="bg-slate-50 font-bold">
                            <td className="p-3">I</td>
                            <td className="p-3">Phạm vi 1 (Phát thải trực tiếp)</td>
                            <td className="p-3 text-right">{results.scope1Total.toFixed(2)}</td>
                            <td className="p-3 text-right text-emerald-600">{results.total > 0 ? ((results.scope1Total / results.total) * 100).toFixed(1) : 0}%</td>
                        </tr>
                        {/* Details */}
                        <tr><td className="p-3 pl-6 text-slate-500">1</td><td className="p-3 pl-8">- Nguồn đốt cháy cố định</td><td className="p-3 text-right">{results.fixed.toFixed(2)}</td><td className="p-3"></td></tr>
                        <tr><td className="p-3 pl-6 text-slate-500">2</td><td className="p-3 pl-8">- Nguồn đốt cháy di động</td><td className="p-3 text-right">{results.mobile.toFixed(2)}</td><td className="p-3"></td></tr>
                        <tr><td className="p-3 pl-6 text-slate-500">3</td><td className="p-3 pl-8">- Nguồn thải phân tán (Rò rỉ)</td><td className="p-3 text-right">{results.fugitive.toFixed(2)}</td><td className="p-3"></td></tr>
                        <tr><td className="p-3 pl-6 text-slate-500">4</td><td className="p-3 pl-8">- Phát thải từ xử lý nước thải</td><td className="p-3 text-right">{results.wastewater.toFixed(2)}</td><td className="p-3"></td></tr>

                        {/* Scope 2 Header */}
                        <tr className="bg-slate-50 font-bold">
                             <td className="p-3">II</td>
                            <td className="p-3">Phạm vi 2 (Phát thải gián tiếp)</td>
                            <td className="p-3 text-right">{results.scope2Total.toFixed(2)}</td>
                            <td className="p-3 text-right text-emerald-600">{results.total > 0 ? ((results.scope2Total / results.total) * 100).toFixed(1) : 0}%</td>
                        </tr>
                        <tr><td className="p-3 pl-6 text-slate-500">5</td><td className="p-3 pl-8">- Điện lưới quốc gia</td><td className="p-3 text-right">{results.scope2Total.toFixed(2)}</td><td className="p-3"></td></tr>

                        {/* TOTAL */}
                        <tr className="bg-emerald-50 font-bold text-lg text-emerald-800 border-t-2 border-emerald-100">
                             <td className="p-3"></td>
                            <td className="p-3">TỔNG CỘNG</td>
                            <td className="p-3 text-right">{results.total.toFixed(2)}</td>
                            <td className="p-3 text-right">100%</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div className="mt-8 flex justify-center">
                 <div className="h-4 bg-slate-100 rounded-full w-full max-w-lg overflow-hidden flex">
                    <div style={{ width: `${results.total > 0 ? (results.scope1Total/results.total)*100 : 0}%` }} className="bg-orange-500 h-full"></div>
                    <div style={{ width: `${results.total > 0 ? (results.scope2Total/results.total)*100 : 0}%` }} className="bg-emerald-500 h-full"></div>
                 </div>
            </div>
            <div className="flex justify-center gap-6 mt-2 text-xs font-medium text-slate-500">
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-orange-500"></div> Scope 1</div>
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-emerald-500"></div> Scope 2</div>
            </div>

        </SectionCard>

        {/* Footer Actions */}
        <div className="flex justify-end gap-4 pt-4">
             <button type="button" onClick={() => navigate("/facilities")} className="px-6 py-3 bg-white border border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-50 shadow-sm">Hủy bỏ</button>
             <button type="button" className="px-8 py-3 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-200 flex items-center gap-2"><Save size={18}/> Lưu & Kết thúc</button>
        </div>

      </main>
    </div>
  );
};

export default AddFacilityPage;