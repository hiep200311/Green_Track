import React from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";

const MainLayout: React.FC = () => {
  return (
    <div className="bg-gray-50 min-h-screen">
      <Sidebar />
      <div className="ml-[280px]">
        <div className="h-16">
          <Header />
        </div>

        <main
          className="p-6 overflow-y-auto"
          style={{ height: "calc(100vh - 64px)" }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
