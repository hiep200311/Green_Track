import React from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import { SidebarProvider, useSidebar } from '@/contexts/SidebarContext';
import { cn } from '@/lib/utils';
import { Outlet } from 'react-router-dom';

// No props are required for the layout component
type MainLayoutProps = {};

const MainLayoutContent: React.FC<MainLayoutProps> = () => {
  const { isOpen } = useSidebar();
  return (
    <div className="bg-gray-50 min-h-screen flex">
      <Sidebar />
      <div
        className={cn(
          "transition-all duration-300 ease-in-out flex flex-col flex-1 min-w-0",
          // Mobile (<lg): luôn 0
          "ml-0",
          // Desktop (lg+): chừa chỗ theo sidebar
          isOpen ? "lg:ml-[280px]" : "lg:ml-[60px]",
        )}
      >
        <Header />
        <main
          className="p-3 sm:p-4 md:p-6 overflow-y-auto"
          style={{ height: 'calc(100vh - 64px)' }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

import { CompanyProvider } from '@/contexts/CompanyContext';
import { DashboardProvider } from '@/contexts/DashboardContext';

const MainLayout: React.FC = () => (
  <CompanyProvider>
    <SidebarProvider>
      <DashboardProvider>
        <MainLayoutContent />
      </DashboardProvider>
    </SidebarProvider>
  </CompanyProvider>
);

export default MainLayout;
