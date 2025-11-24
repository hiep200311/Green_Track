import { Route, Routes, Navigate } from "react-router-dom";

// --- LAYOUTS ---
import MainLayout from "../components/layout/MainLayout";

// --- GUEST PAGES ---
import GuestPage from "../pages/GuestPage/GuestPage";
import FeaturesPage from "../pages/GuestPage/FeaturePage";
import AboutPage from "../pages/GuestPage/AboutPage";
import LoginPage from "../pages/login-logout/LoginPage";
import RegisterPage from "../pages/login-logout/RegisterPage";

// --- DASHBOARD PAGES ---
import Dashboard from "../pages/Dashboard/Dashboard";
import FacilitiesPage from "../pages/Dashboard/Facilities/FacilitiesPage";
import AddFacilityPage from "../pages/Dashboard/Facilities/AddFacilityPage";
import AddCompany from "../pages/Dashboard/addcompany/CreateCompanyPage";

// --- OTHER PAGES ---
import ReportPage from "@/pages/Dashboard/report/ReportPage";
import Settings from "@/pages/Dashboard/setting/Settings";
import Emissions from "@/pages/Emissions";
import Offsets from "@/pages/Offsets";
import Analytics from "@/pages/Dashboard/analytics/Analytics";

const AppRoutes = () => {
  return (
    <Routes>
      {/* ==================================================== */}
      {/* 1. PUBLIC ROUTES (Không cần đăng nhập, không có Sidebar) */}
      {/* ==================================================== */}
      <Route path="/" element={<GuestPage />} />
      <Route path="/features" element={<FeaturesPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* ==================================================== */}
      {/* 2. PROTECTED ROUTES (Yêu cầu đăng nhập, Có Sidebar)  */}
      {/* ==================================================== */}
      <Route element={<MainLayout />}>
        {/* Dashboard Overview */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Facilities Management */}
        <Route path="/facilities" element={<FacilitiesPage />} />
        <Route path="/facilities/new" element={<AddFacilityPage />} />

        {/* Add Company */}
        <Route path="/add-company" element={<AddCompany />} />

        {/* Reports */}
        <Route path="/reports" element={<ReportPage />} />

        {/* Settings */}
        <Route path="/settings" element={<Settings />} />

        {/* Emissions */}
        <Route path="/emissions" element={<Emissions />} />

        {/* Offsets */}
        <Route path="/offsets" element={<Offsets />} />

        {/* Analytics */}
        <Route path="/analytics" element={<Analytics />} />
      </Route>

      {/* ==================================================== */}
      {/* 3. FALLBACK (Sai đường dẫn -> Về trang chủ)          */}
      {/* ==================================================== */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
