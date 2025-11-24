import { Route, Routes } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";
import Dashboard from "../pages/Dashboard";
import ReportPage from "@/pages/ReportPage";
import Settings from "@/pages/Settings";
import Facilities from "@/pages/Facilities";
import Emissions from "@/pages/Emissions";
import Offsets from "@/pages/Offsets";
import Analytics from "@/pages/Analytics";

const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <MainLayout>
            <Dashboard />
          </MainLayout>
        }
      />
      <Route
        path="/reports"
        element={
          <MainLayout>
            <ReportPage />
          </MainLayout>
        }
      />
      <Route
        path="/settings"
        element={
          <MainLayout>
            <Settings />
          </MainLayout>
        }
      />
      <Route
        path="/facilities"
        element={
          <MainLayout>
            <Facilities />
          </MainLayout>
        }
      />
      <Route
        path="/emissions"
        element={
          <MainLayout>
            <Emissions />
          </MainLayout>
        }
      />
      <Route
        path="/offsets"
        element={
          <MainLayout>
            <Offsets />
          </MainLayout>
        }
      />
      <Route
        path="/analytics"
        element={
          <MainLayout>
            <Analytics />
          </MainLayout>
        }
      />
      {/* Removed pages not owned by this developer */}
      {/* Add other routes here, e.g., <Route path="users" element={<MainLayout><UsersPage /></MainLayout>} /> */}
    </Routes>
  );
};

export default AppRoutes;
