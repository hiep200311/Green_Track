import { Route, Routes } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";
import Dashboard from "../pages/Dashboard";

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<MainLayout><Dashboard /></MainLayout>} />
            {/* Add other routes here, e.g., <Route path="users" element={<MainLayout><UsersPage /></MainLayout>} /> */}
        </Routes>
    )
}

export default AppRoutes;
