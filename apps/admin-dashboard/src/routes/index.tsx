import { Route, Routes, Navigate, Outlet } from 'react-router-dom';

// --- COMPONENTS ---
import { ProtectedRoute } from '../components/ProtectedRoute';
import OnboardingGuard from '../components/guards/OnboardingGuard';

// --- LAYOUTS ---
import MainLayout from '../components/layout/MainLayout';

// --- GUEST PAGES ---
import GuestPage from '../pages/GuestPage/GuestPage';
import FeaturesPage from '../pages/GuestPage/FeaturePage';
import AboutPage from '../pages/GuestPage/AboutPage';
import LoginPage from '../pages/login-logout/LoginPage';
import RegisterPage from '../pages/login-logout/RegisterPage';
import AuthCallbackPage from '../pages/login-logout/AuthCallbackPage';

// --- ONBOARDING PAGES ---
import CompanySetupPage from '../pages/Onboarding/CompanySetupPage';

// --- DASHBOARD PAGES ---
import Dashboard from '../pages/Dashboard/Dashboard';
import FacilitiesPage from '../pages/Dashboard/Facilities/FacilitiesPageNew';
import EditFacilityPage from '../pages/Dashboard/Facilities/EditFacilityPage';
import AddFacilityPage from '../pages/Dashboard/Facilities/AddFacilityPageNew';
import EditReportPage from '../pages/Dashboard/Facilities/EditReportPage';
import AddCompany from '../pages/Dashboard/addcompany/CreateCompanyPage';
import EmissionsPage from '../pages/Dashboard/emissions/Emissions';
import OffsetsPage from '../pages/Offsets';
import ReportsPage from '../pages/Dashboard/report/ReportPage';
import AnalyticsPage from '../pages/Dashboard/analytics/Analytics';
import SettingsPage from '../pages/Dashboard/setting/Settings';
import { CarbonCalculator } from '../components/tools/CarbonCalculator';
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
      <Route path="/auth/callback" element={<AuthCallbackPage />} />

      {/* ==================================================== */}
      {/* ONBOARDING ROUTES (Protected but not wrapped in MainLayout) */}
      {/* ==================================================== */}
      <Route
        path="/onboarding/company"
        element={
          <ProtectedRoute>
            <OnboardingGuard>
              <CompanySetupPage />
            </OnboardingGuard>
          </ProtectedRoute>
        }
      />

      <Route
        path="/onboarding/facility"
        element={
          <ProtectedRoute>
            <OnboardingGuard>
              <AddFacilityPage />
            </OnboardingGuard>
          </ProtectedRoute>
        }
      />

      {/* ==================================================== */}
      {/* 2. PROTECTED ROUTES (Yêu cầu đăng nhập, Có Sidebar)  */}
      {/* ==================================================== */}
      {/* Protected Routes - Require Authentication */}
      <Route
        element={
          <ProtectedRoute>
            <OnboardingGuard>
              <MainLayout />
            </OnboardingGuard>
          </ProtectedRoute>
        }
      >
        {/* Dashboard Overview */}
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Facilities Management */}
        <Route path="/facilities" element={<FacilitiesPage />} />
        <Route path="/facilities/new" element={<AddFacilityPage />} />
        <Route
          path="/facilities/edit-info/:facilityId"
          element={<EditFacilityPage />}
        />
        <Route
          path="/facilities/view/:reportId"
          element={<AddFacilityPage />}
        />
        <Route
          path="/facilities/edit/:facilityId/report/:reportId"
          element={<EditReportPage />}
        />
        {/* Add Company - Only SYSTEM_ADMIN can access */}
        <Route
          path="/add-company"
          element={
            <ProtectedRoute requiredRole="SYSTEM_ADMIN">
              <AddCompany />
            </ProtectedRoute>
          }
        />
        <Route path="/emissions" element={<EmissionsPage />} />
        <Route path="/offsets" element={<OffsetsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/carbon-calculator" element={<CarbonCalculator />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      {/* ==================================================== */}
      {/* 3. FALLBACK (Sai đường dẫn -> Về trang chủ)          */}
      {/* ==================================================== */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
