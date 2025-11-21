import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Building2,
  UserSquare2,
  Briefcase,
  UploadCloud
} from "lucide-react";

// --- UI COMPONENTS (Reused) ---
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ghost" | "white", size?: "sm" | "md" | "lg" }> = ({ variant = "primary", size = "md", className = "", children, ...props }) => {
    const base = "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none disabled:opacity-50";
    const variants = {
        primary: "bg-green-600 text-white hover:bg-green-700 shadow-sm",
        outline: "border border-slate-200 bg-white hover:bg-slate-50 text-slate-900",
        ghost: "hover:bg-slate-100 text-slate-700",
        white: "bg-white text-green-700 hover:bg-slate-100 shadow-sm"
    };
    const sizes = { sm: "h-9 px-3 text-xs", md: "h-10 px-4 py-2 text-sm", lg: "h-12 px-8 text-base" };
    return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>{children}</button>;
};

const InputGroup = ({ label, required = false, children }: { label: string, required?: boolean, children: React.ReactNode }) => (
    <div className="space-y-1.5">
        <label className="block text-sm font-medium text-slate-700">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        {children}
    </div>
);

const SectionHeader = ({ title, icon: Icon }: { title: string, icon: any }) => (
    <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
        <div className="p-1.5 bg-green-50 text-green-600 rounded-lg">
            <Icon className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
    </div>
);

// =================================================================
// === MAIN COMPONENT
// =================================================================

const AddFacilityPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    // 1.1 Tên cơ sở
    facilityName: "",
    capacity: "",
    address: "",
    businessLicense: "",
    
    // 1.2 Đại diện pháp luật
    repName: "",
    repDob: "",
    repNationality: "Việt Nam",
    repTitle: "",
    repContactAddress: "",

    // 1.3 Lĩnh vực hoạt động
    projectScale: "",
    initialCapital: "",
    designCapacity: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Submitting Data:", formData);
    // Giả lập API call
    setTimeout(() => {
        alert("Đã thêm cơ sở thành công!");
        navigate("/facilities");
    }, 1000);
  };

  return (
    <div className="p-6 max-w-[1200px] mx-auto min-h-screen bg-slate-50/50 font-sans text-slate-900 pb-20">
      
      {/* --- HEADER --- */}
      <div className="flex items-center gap-4 mb-8">
        <Link to="/facilities" className="p-2 hover:bg-white rounded-full border border-transparent hover:border-slate-200 transition-colors">
            <ArrowLeft className="h-5 w-5 text-slate-500" />
        </Link>
        <div>
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                <Link to="/dashboard" className="hover:text-green-600">Dashboard</Link> / 
                <Link to="/facilities" className="hover:text-green-600">Cơ sở</Link> / 
                <span>Thêm mới</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Thêm Hồ sơ Cơ sở Mới</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* --- SECTION 1.1: THÔNG TIN CƠ SỞ --- */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <SectionHeader title="1.1 Thông tin chung Cơ sở" icon={Building2} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputGroup label="Tên cơ sở" required>
                    <input 
                        type="text" name="facilityName" required
                        placeholder="Ví dụ: Nhà máy Sản xuất A"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-shadow"
                        value={formData.facilityName} onChange={handleChange}
                    />
                </InputGroup>

                <InputGroup label="Công suất hoạt động">
                    <input 
                        type="text" name="capacity"
                        placeholder="Ví dụ: 1000 sản phẩm/ngày"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-shadow"
                        value={formData.capacity} onChange={handleChange}
                    />
                </InputGroup>

                <div className="md:col-span-2">
                    <InputGroup label="Địa chỉ cơ sở" required>
                        <input 
                            type="text" name="address" required
                            placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-shadow"
                            value={formData.address} onChange={handleChange}
                        />
                    </InputGroup>
                </div>

                <div className="md:col-span-2">
                    <InputGroup label="Giấy phép kinh doanh (Mã số hoặc File)">
                        <div className="flex gap-2">
                            <input 
                                type="text" name="businessLicense"
                                placeholder="Nhập mã số doanh nghiệp..."
                                className="flex-1 px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-shadow"
                                value={formData.businessLicense} onChange={handleChange}
                            />
                            <button type="button" className="px-4 py-2 border border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center gap-2">
                                <UploadCloud className="h-4 w-4" /> Tải tài liệu
                            </button>
                        </div>
                    </InputGroup>
                </div>
            </div>
        </div>

        {/* --- SECTION 1.2: ĐẠI DIỆN PHÁP LUẬT --- */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <SectionHeader title="1.2 Đại diện Pháp luật" icon={UserSquare2} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <InputGroup label="Họ và tên đại diện" required>
                    <input 
                        type="text" name="repName" required
                        placeholder="Nguyễn Văn A"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-shadow"
                        value={formData.repName} onChange={handleChange}
                    />
                </InputGroup>

                <InputGroup label="Ngày sinh">
                    <input 
                        type="date" name="repDob"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-shadow"
                        value={formData.repDob} onChange={handleChange}
                    />
                </InputGroup>

                <InputGroup label="Quốc tịch">
                    <input 
                        type="text" name="repNationality"
                        placeholder="Việt Nam"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-shadow"
                        value={formData.repNationality} onChange={handleChange}
                    />
                </InputGroup>

                <InputGroup label="Chức danh">
                    <input 
                        type="text" name="repTitle"
                        placeholder="Giám đốc / Tổng giám đốc"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-shadow"
                        value={formData.repTitle} onChange={handleChange}
                    />
                </InputGroup>

                <div className="md:col-span-2">
                    <InputGroup label="Địa chỉ liên lạc">
                        <input 
                            type="text" name="repContactAddress"
                            placeholder="Địa chỉ thường trú hoặc liên lạc"
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-shadow"
                            value={formData.repContactAddress} onChange={handleChange}
                        />
                    </InputGroup>
                </div>
            </div>
        </div>

        {/* --- SECTION 1.3: LĨNH VỰC HOẠT ĐỘNG --- */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <SectionHeader title="1.3 Lĩnh vực Hoạt động Kinh doanh & Sản xuất" icon={Briefcase} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputGroup label="Quy mô dự án">
                    <select 
                        name="projectScale"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-shadow bg-white"
                        value={formData.projectScale} onChange={handleChange}
                    >
                        <option value="">-- Chọn quy mô --</option>
                        <option value="Small">Nhỏ (Dưới 50 nhân sự)</option>
                        <option value="Medium">Vừa (50 - 200 nhân sự)</option>
                        <option value="Large">Lớn (Trên 200 nhân sự)</option>
                    </select>
                </InputGroup>

                <InputGroup label="Tổng vốn điều lệ ban đầu (VNĐ)">
                    <input 
                        type="number" name="initialCapital"
                        placeholder="0"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-shadow"
                        value={formData.initialCapital} onChange={handleChange}
                    />
                </InputGroup>

                <div className="md:col-span-2">
                    <InputGroup label="Công suất thiết kế (Chi tiết)">
                        <textarea 
                            name="designCapacity"
                            rows={3}
                            placeholder="Mô tả chi tiết về công suất thiết kế của nhà máy/cơ sở..."
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-shadow resize-none"
                            value={formData.designCapacity} onChange={handleChange}
                        ></textarea>
                    </InputGroup>
                </div>
            </div>
        </div>

        {/* --- FORM ACTIONS --- */}
        <div className="flex items-center justify-end gap-4 pt-4">
            <Button type="button" variant="ghost" size="lg" onClick={() => navigate('/facilities')}>
                Hủy bỏ
            </Button>
            <Button type="submit" variant="primary" size="lg" className="gap-2 min-w-[150px]">
                <Save className="h-5 w-5" /> Lưu Hồ Sơ
            </Button>
        </div>

      </form>
    </div>
  );
};

export default AddFacilityPage;