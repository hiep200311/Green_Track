import React from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { SidebarProvider, useSidebar } from "@/contexts/SidebarContext";
import { cn } from "@/lib/utils";

type MainLayoutProps = {
  children: React.ReactNode;
};

const MainLayoutContent: React.FC<MainLayoutProps> = ({ children }) => {
  const { isOpen } = useSidebar();

  return (
    <div className="bg-gray-50 min-h-screen">
      <Sidebar />
      <div
        className={cn(
          "transition-all duration-300 ease-in-out",
          isOpen ? "lg:ml-[280px]" : "lg:ml-[80px]"
        )}
      >
        <div className="h-16">
          <Header />
        </div>
        <main
          className="p-6 overflow-y-auto"
          style={{ height: "calc(100vh - 64px)" }}
        >
          {children}
        </main>
      </div>
    </div>
  );
};

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <SidebarProvider>
      <MainLayoutContent>{children}</MainLayoutContent>
    </SidebarProvider>
  );
};

export default MainLayout;
