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
          'transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] flex flex-col flex-1 min-w-0 bg-[#F8F9FB]',
          'ml-0',
          isOpen ? 'lg:ml-[280px]' : 'lg:ml-[90px]',
        )}
      >
        <Header />
        <main
          className="p-4 sm:p-6 lg:p-10 overflow-y-auto no-scrollbar"
          style={{ height: 'calc(100vh - 80px)' }}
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
