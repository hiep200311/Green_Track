import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  Filter,
  MapPin,
  MoreHorizontal,
  Factory,
  Building2,
  Warehouse,
  AlertCircle,
  CheckCircle2,
  ArrowUpRight,
  Download,
  Leaf
} from "lucide-react";

// Giả sử bạn dùng lại Button từ file BaseComponents hoặc định nghĩa nhanh tại đây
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

// --- MOCK DATA ---
const facilitiesData = [
  {
    id: "FAC-001",
    name: "Nhà máy Sản xuất A",
    type: "Factory",
    location: "KCN VSIP 1, Bình Dương",
    manager: "Nguyễn Văn Hùng",
    emissions: 450.5, // tCO2e
    emissionTrend: "+2.4%",
    status: "Active",
    utilization: 85,
  },
  {
    id: "FAC-002",
    name: "Văn phòng Chính HCM",
    type: "Office",
    location: "Quận 1, TP. Hồ Chí Minh",
    manager: "Trần Thị Mai",
    emissions: 45.2,
    emissionTrend: "-1.2%",
    status: "Active",
    utilization: 92,
  },
  {
    id: "FAC-003",
    name: "Kho vận Logistics B",
    type: "Warehouse",
    location: "Biên Hòa, Đồng Nai",
    manager: "Lê Quốc Bảo",
    emissions: 120.8,
    emissionTrend: "+0.5%",
    status: "Maintenance",
    utilization: 40,
  },
  {
    id: "FAC-004",
    name: "Nhà máy Chế biến C",
    type: "Factory",
    location: "KCN Long Hậu, Long An",
    manager: "Phạm Minh Tuấn",
    emissions: 380.1,
    emissionTrend: "-5.0%",
    status: "Active",
    utilization: 78,
  },
  {
    id: "FAC-005",
    name: "Chi nhánh Hà Nội",
    type: "Office",
    location: "Cầu Giấy, Hà Nội",
    manager: "Hoàng Thùy Linh",
    emissions: 32.4,
    emissionTrend: "+1.1%",
    status: "Active",
    utilization: 65,
  },
];

// --- HELPER COMPONENTS ---

const FacilityIcon = ({ type }: { type: string }) => {
  switch (type) {
    case "Factory": return <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Factory className="h-5 w-5" /></div>;
    case "Warehouse": return <div className="p-2 bg-orange-100 text-orange-600 rounded-lg"><Warehouse className="h-5 w-5" /></div>;
    default: return <div className="p-2 bg-purple-100 text-purple-600 rounded-lg"><Building2 className="h-5 w-5" /></div>;
  }
};

const StatusBadge = ({ status }: { status: string }) => {
  if (status === "Active") {
    return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700"><span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>Hoạt động</span>;
  }
  return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700"><span className="w-1.5 h-1.5 rounded-full bg-yellow-600"></span>Bảo trì</span>;
};

// =================================================================
// === MAIN PAGE COMPONENT
// =================================================================

const FacilitiesPage = () => {
  const [searchTerm, setSearchTerm] = useState("");

  // Filter data (Giả lập đơn giản)
  const filteredData = facilitiesData.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 max-w-[1600px] mx-auto min-h-screen bg-slate-50/50 font-sans text-slate-900">
      
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <Link to="/dashboard" className="hover:text-green-600">Dashboard</Link> / <span>Quản lý cơ sở</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Danh sách Cơ sở & Địa điểm</h1>
        </div>
        <div className="flex items-center gap-3">
           <Button variant="outline" size="sm" className="gap-2 bg-white">
              <Download className="h-4 w-4" /> Xuất Excel
           </Button>
           <Link to="/facilities/new">
             <Button variant="primary" size="sm" className="gap-2">
                <Plus className="h-4 w-4" /> Thêm cơ sở mới
             </Button>
           </Link>
        </div>
      </div>

      {/* --- STATS SUMMARY --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
                <Building2 className="h-6 w-6" />
            </div>
            <div>
                <p className="text-sm text-slate-500 font-medium">Tổng số cơ sở</p>
                <p className="text-2xl font-bold text-slate-900">05 <span className="text-sm font-normal text-slate-400">địa điểm</span></p>
            </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-full">
                <Leaf className="h-6 w-6" />
            </div>
            <div>
                <p className="text-sm text-slate-500 font-medium">Tổng phát thải (T10)</p>
                <p className="text-2xl font-bold text-slate-900">1,029 <span className="text-sm font-normal text-slate-400">tCO2e</span></p>
            </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-orange-50 text-orange-600 rounded-full">
                <AlertCircle className="h-6 w-6" />
            </div>
            <div>
                <p className="text-sm text-slate-500 font-medium">Cảnh báo hiệu suất</p>
                <p className="text-2xl font-bold text-slate-900">01 <span className="text-sm font-normal text-slate-400">cơ sở vượt ngưỡng</span></p>
            </div>
        </div>
      </div>

      {/* --- TOOLBAR --- */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Tìm kiếm theo tên, mã hoặc địa chỉ..." 
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-100">
                  <Filter className="h-4 w-4" /> Lọc: Tất cả
              </div>
              <select className="px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-100 outline-none">
                  <option>Sắp xếp: Mới nhất</option>
                  <option>Phát thải: Cao - Thấp</option>
                  <option>Tên: A - Z</option>
              </select>
          </div>
      </div>

      {/* --- TABLE LIST --- */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                  <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Cơ sở</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Địa điểm</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Khí thải (T10)</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Hiệu suất</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Trạng thái</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Hành động</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                      {filteredData.map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                              {/* Name Column */}
                              <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-4">
                                      <FacilityIcon type={item.type} />
                                      <div>
                                          <div className="font-semibold text-slate-900">{item.name}</div>
                                          <div className="text-xs text-slate-500">ID: {item.id} • Quản lý: {item.manager}</div>
                                      </div>
                                  </div>
                              </td>

                              {/* Location Column */}
                              <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-2 text-sm text-slate-600">
                                      <MapPin className="h-4 w-4 text-slate-400" />
                                      {item.location}
                                  </div>
                              </td>

                              {/* Emissions Column */}
                              <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm font-bold text-slate-900">{item.emissions} <span className="font-normal text-slate-500">tCO2e</span></div>
                                  <div className={`text-xs font-medium flex items-center gap-1 mt-1 ${item.emissionTrend.startsWith('+') ? 'text-red-600' : 'text-green-600'}`}>
                                      {item.emissionTrend.startsWith('+') ? <ArrowUpRight className="h-3 w-3"/> : <CheckCircle2 className="h-3 w-3"/>}
                                      {item.emissionTrend}
                                  </div>
                              </td>

                              {/* Utilization (Progress Bar) */}
                              <td className="px-6 py-4 whitespace-nowrap w-48">
                                  <div className="flex justify-between items-center mb-1">
                                      <span className="text-xs text-slate-500">Công suất</span>
                                      <span className="text-xs font-bold text-slate-700">{item.utilization}%</span>
                                  </div>
                                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                                      <div 
                                        className={`h-1.5 rounded-full ${item.utilization > 90 ? 'bg-red-500' : 'bg-blue-500'}`} 
                                        style={{width: `${item.utilization}%`}}
                                      ></div>
                                  </div>
                              </td>

                              {/* Status Column */}
                              <td className="px-6 py-4 whitespace-nowrap">
                                  <StatusBadge status={item.status} />
                              </td>

                              {/* Actions Column */}
                              <td className="px-6 py-4 whitespace-nowrap text-right">
                                  <button className="p-2 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                                      <MoreHorizontal className="h-5 w-5" />
                                  </button>
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
          
          {/* Pagination Mock */}
          <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-slate-50/50">
              <div className="text-sm text-slate-500">Hiển thị 1-5 trên tổng số 12</div>
              <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="bg-white disabled:opacity-50" disabled>Trước</Button>
                  <Button variant="outline" size="sm" className="bg-white">Sau</Button>
              </div>
          </div>
      </div>

    </div>
  );
};

export default FacilitiesPage;