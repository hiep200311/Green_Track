import { Route, Routes, Navigate, Outlet } from "react-router-dom";

// --- COMPONENTS ---
import { ProtectedRoute } from "../components/ProtectedRoute";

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
import AddFacilityPage from "../pages/Dashboard/Facilities/AddFacilityPageNew";
import AddCompany from "../pages/Dashboard/addcompany/CreateCompanyPage";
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
            <Route element={
                <ProtectedRoute>
                    <MainLayout />
                </ProtectedRoute>
            }>
                {/* Dashboard Overview */}
                <Route path="/dashboard" element={<Dashboard />} />
                {/* Facilities Management */}
                <Route path="/facilities" element={<FacilitiesPage />} />
                <Route path="/facilities/new" element={<AddFacilityPage />} />
                {/* Add Company - Only SYSTEM_ADMIN can access */}
                <Route path="/add-company" element={
                    <ProtectedRoute requiredRole="SYSTEM_ADMIN">
                        <AddCompany />
                    </ProtectedRoute>
                } />
                {/* <Route path="/reports" element={<ReportsPage />} /> */}
            </Route>

            {/* ==================================================== */}
            {/* 3. FALLBACK (Sai đường dẫn -> Về trang chủ)          */}
            {/* ==================================================== */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default AppRoutes;