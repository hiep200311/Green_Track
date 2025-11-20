import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard, // Tổng Quan
  Building2,       // Cơ sở
  Cloud,           // Khí thải
  Recycle,         // Bù trừ phát thải
  BarChart3,       // Báo cáo
  PieChart,        // Phân tích
  Settings,        // Cài đặt
  LogOut,          // Đăng xuất
  Leaf,            // Logo
} from "lucide-react";

const Sidebar = () => {
  const location = useLocation();

  // Danh sách menu chính xác theo yêu cầu của bạn
  const navItems = [
    { name: "Tổng Quan", icon: LayoutDashboard, path: "/dashboard" },
    { name: "Cơ sở", icon: Building2, path: "/facilities" },
    { name: "Khí thải", icon: Cloud, path: "/emissions" },
    { name: "Bù trừ phát thải", icon: Recycle, path: "/offsets" },
    { name: "Báo cáo", icon: BarChart3, path: "/reports" },
    { name: "Phân tích", icon: PieChart, path: "/analytics" },
    { name: "Cài đặt", icon: Settings, path: "/settings" },
  ];

  return (
    <aside className="fixed left-0 top-0 flex h-screen w-[280px] flex-col border-r bg-white z-50">
      {/* 1. Logo Header */}
      <div className="flex h-16 items-center justify-center border-b px-4 bg-white">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Leaf className="mr-2 h-6 w-6 text-green-600" />
            <h1 className="text-xl font-bold text-slate-900">Green Track</h1>
        </Link>
      </div>

      {/* 2. Navigation List */}
      <nav className="flex-1 space-y-1 p-4 overflow-y-auto custom-scrollbar">
        <div className="px-2 mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Menu Chính
        </div>
        
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            // Kiểm tra active: so sánh đường dẫn hiện tại với path của item
            const isActive = location.pathname === item.path;

            return (
              <li key={item.name}>
                <Link
                  to={item.path}
                  className={`flex items-center rounded-md p-2 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-green-600 text-white shadow-md" // Style khi được chọn
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900" // Style mặc định
                  }`}
                >
                  <Icon className={`mr-3 h-5 w-5 ${isActive ? "text-white" : "text-slate-500"}`} />
                  <span>{item.name}</span>
                </Link>
              </li>
            );
          })}

          {/* Nút Đăng xuất */}
          <li className="pt-4 mt-4 border-t border-slate-100">
            <button className="flex w-full items-center rounded-md p-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors group">
                <LogOut className="mr-3 h-5 w-5 group-hover:text-red-700" />
                <span>Đăng xuất</span>
            </button>
          </li>
        </ul>
      </nav>

      {/* 3. User Profile Footer */}
      <div className="border-t p-4 bg-slate-50">
        <div className="flex items-center gap-3">
          {/* Avatar Placeholder */}
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-bold text-green-700 border border-green-200 shadow-sm">
            TU
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-slate-900 truncate">Test User</p>
            <p className="text-xs text-slate-500 truncate">admin@greentrack.vn</p>
          </div>
          <span className="flex h-2.5 w-2.5 rounded-full bg-green-500 shadow-sm ring-2 ring-white" title="Online"></span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;