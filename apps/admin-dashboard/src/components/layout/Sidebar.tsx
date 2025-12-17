import {
  LayoutGrid,
  MapPin,
  Wind,
  FileText,
  Settings,
  Leaf,
  ChevronLeft,
  Calculator,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useSidebar } from '@/contexts/SidebarContext';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const navItems = [
  { name: 'Tổng Quan', icon: LayoutGrid, href: '/dashboard' },
  { name: 'Cơ sở', icon: MapPin, href: '/facilities' },
  { name: 'Khí thải', icon: Wind, href: '/emissions' },
  // { name: "Bù trừ phát thải", icon: Globe, href: "/offsets" },
  { name: 'Báo cáo', icon: FileText, href: '/reports' },
  { name: 'Công cụ Carbon', icon: Calculator, href: '/carbon-calculator' },
  // { name: "Phân tích", icon: BarChart, href: "/analytics" },
  { name: 'Cài đặt', icon: Settings, href: '/settings' },
];

import { useCompany } from '@/contexts/CompanyContext';

const Sidebar = () => {
  const { isOpen, toggle } = useSidebar();
  const { companyName, logo } = useCompany();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={toggle}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 flex h-screen flex-col border-r bg-white transition-all duration-300 ease-in-out',
          // Mobile: overlay behavior - hidden when closed, shown when open
          'z-50 lg:z-40',
          'w-[280px]',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          // Desktop: always visible with width change
          'lg:translate-x-0',
          isOpen ? 'lg:w-[280px]' : 'lg:w-[80px]',
        )}
      >
        {/* Logo Header */}
        <div
          className={cn(
            'flex h-16 items-center border-b px-4 transition-all duration-300',
            isOpen ? 'justify-between' : 'justify-center',
          )}
        >
          <div
            className={cn(
              'flex items-center',
              !isOpen && 'justify-center w-full',
            )}
          >
            <div
              className={cn(
                'flex items-center justify-center rounded-lg bg-green-50 transition-all duration-300 overflow-hidden',
                isOpen ? 'h-8 w-8 mr-2' : 'h-10 w-10',
              )}
            >
              {logo ? (
                <img
                  src={logo}
                  alt="Logo"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Leaf
                  className={cn(
                    'text-green-600 transition-all duration-300',
                    isOpen ? 'h-5 w-5' : 'h-6 w-6',
                  )}
                />
              )}
            </div>
            {isOpen && (
              <h1 className="text-xl font-bold whitespace-nowrap">
                {companyName}
              </h1>
            )}
          </div>

          {isOpen && (
            <button
              onClick={toggle}
              className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
              aria-label="Toggle sidebar"
            >
              <ChevronLeft className="h-4 w-4 text-gray-600" />
            </button>
          )}
        </div>

        {/* Collapsed toggle button - Hidden on mobile */}
        {!isOpen && (
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={toggle}
                  className="hidden lg:flex mx-auto mt-3 p-2 rounded-lg hover:bg-green-50 transition-colors group"
                  aria-label="Expand sidebar"
                >
                  <ChevronLeft className="h-5 w-5 text-gray-600 rotate-180 group-hover:text-green-600 transition-colors" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="font-medium">
                Mở rộng menu
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}

        {/* Navigation */}
        <nav className={cn('flex-1 p-3 overflow-y-auto', !isOpen && 'px-2')}>
          <TooltipProvider delayDuration={0}>
            <ul className={cn('space-y-1', !isOpen && 'space-y-2')}>
              {navItems.map((item) => {
                const Icon = item.icon;

                return (
                  <li key={item.name}>
                    <NavLink
                      to={item.href}
                      className={({ isActive }) =>
                        cn(
                          'relative flex items-center rounded-lg text-sm font-medium transition-all duration-200 group',
                          isOpen ? 'p-2.5' : 'p-3 justify-center',
                          isActive
                            ? 'bg-primary text-white shadow-sm'
                            : 'text-gray-700 hover:bg-accent hover:text-accent-foreground',
                          !isOpen &&
                            !isActive &&
                            'hover:shadow-sm hover:bg-green-50',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {/* ACTIVE INDICATOR */}
                          {!isOpen && isActive && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full" />
                          )}

                          {/* ICON WITH PROPER COLORS */}
                          <Icon
                            className={cn(
                              'flex-shrink-0 transition-all duration-200',
                              isActive
                                ? 'text-white'
                                : 'text-gray-700 group-hover:text-gray-900',
                              isOpen ? 'h-5 w-5 mr-3' : 'h-6 w-6',
                            )}
                            strokeWidth={2}
                          />

                          {isOpen && (
                            <span className="whitespace-nowrap">
                              {item.name}
                            </span>
                          )}

                          {!isOpen && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="absolute inset-0" />
                              </TooltipTrigger>
                              <TooltipContent
                                side="right"
                                className="font-medium"
                              >
                                {item.name}
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </TooltipProvider>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
