import { lazy, Suspense } from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';

// --- COMPONENTS ---
import { ProtectedRoute } from '../components/ProtectedRoute';
import OnboardingGuard from '../components/guards/OnboardingGuard';
import LoadingScreen from '../components/ui/loading-screen';

// --- LAYOUTS (Lazy) ---
const MainLayout = lazy(() => import('../components/layout/MainLayout'));

// --- GUEST PAGES (Lazy) ---
const GuestPage = lazy(() => import('../pages/GuestPage/GuestPage'));
const FeaturesPage = lazy(() => import('../pages/GuestPage/FeaturePage'));
const AboutPage = lazy(() => import('../pages/GuestPage/AboutPage'));
const LoginPage = lazy(() => import('../pages/login-logout/LoginPage'));
const RegisterPage = lazy(() => import('../pages/login-logout/RegisterPage'));

// --- ONBOARDING PAGES (Lazy) ---
const CompanySetupPage = lazy(
  () => import('../pages/Onboarding/CompanySetupPage'),
);

// --- DASHBOARD PAGES (Lazy) ---
const Dashboard = lazy(() => import('../pages/Dashboard/Dashboard'));
const FacilitiesPage = lazy(
  () => import('../pages/Dashboard/Facilities/FacilitiesPage'),
);
const AddFacilityPage = lazy(
  () => import('../pages/Dashboard/Facilities/AddFacilityPageNew'),
);
const EditReportPage = lazy(
  () => import('../pages/Dashboard/Facilities/EditReportPage'),
);
const AddCompany = lazy(
  () => import('../pages/Dashboard/addcompany/CreateCompanyPage'),
);
const EmissionsPage = lazy(
  () => import('../pages/Dashboard/emissions/Emissions'),
);
const OffsetsPage = lazy(() => import('../pages/Offsets'));
const ReportsPage = lazy(() => import('../pages/Dashboard/report/ReportPage'));
const AnalyticsPage = lazy(
  () => import('../pages/Dashboard/analytics/Analytics'),
);
const SettingsPage = lazy(() => import('../pages/Dashboard/setting/Settings'));

const AppRoutes = () => {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* ==================================================== */}
        {/* 1. PUBLIC ROUTES (No Auth Required)                  */}
        {/* ==================================================== */}
        <Route path="/" element={<GuestPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* ==================================================== */}
        {/* ONBOARDING ROUTES (Protected, No Sidebar)            */}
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

        {/* ==================================================== */}
        {/* 2. PROTECTED ROUTES (Auth Required, With Sidebar)    */}
        {/* ==================================================== */}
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

          {/* Other Modules */}
          <Route path="/emissions" element={<EmissionsPage />} />
          <Route path="/offsets" element={<OffsetsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        {/* ==================================================== */}
        {/* 3. FALLBACK (404 -> Home)                            */}
        {/* ==================================================== */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
