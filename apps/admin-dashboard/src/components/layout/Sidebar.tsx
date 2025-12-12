import {
  LayoutGrid,
  MapPin,
  Wind,
  FileText,
  Settings,
  Leaf,
  ChevronLeft,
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
  // { name: "Phân tích", icon: BarChart, href: "/analytics" },
  { name: 'Cài đặt', icon: Settings, href: '/settings' },
];

import { useCompany } from '@/contexts/CompanyContext';

const Sidebar = () => {
  const { isOpen, toggle } = useSidebar();
  const { companyName, logo, userName, userRole, userAvatar } = useCompany();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 flex h-screen flex-col border-r bg-white transition-all duration-300 ease-in-out z-40',
        isOpen ? 'w-[280px]' : 'w-[80px]',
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

      {/* Collapsed toggle button */}
      {!isOpen && (
        <TooltipProvider delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={toggle}
                className="mx-auto mt-3 p-2 rounded-lg hover:bg-green-50 transition-colors group"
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
                          <span className="whitespace-nowrap">{item.name}</span>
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

      {/* User Profile */}
      <div
        className={cn(
          'border-t transition-all duration-300',
          isOpen ? 'p-4' : 'p-3',
        )}
      >
        <TooltipProvider delayDuration={0}>
          <div
            className={cn(
              'flex items-center gap-3',
              !isOpen && 'justify-center',
            )}
          >
            {!isOpen ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-green-400 to-green-600 font-bold text-white cursor-pointer hover:shadow-lg hover:scale-105 transition overflow-hidden">
                    {userAvatar ? (
                      <img
                        src={userAvatar}
                        alt={userName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      userName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .substring(0, 2)
                        .toUpperCase()
                    )}
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p className="font-semibold">{userName}</p>
                  <p className="text-xs text-muted-foreground">{userRole}</p>
                </TooltipContent>
              </Tooltip>
            ) : (
              <>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white font-bold shadow-sm ring-2 ring-white overflow-hidden">
                  {userAvatar ? (
                    <img
                      src={userAvatar}
                      alt={userName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    userName
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .substring(0, 2)
                      .toUpperCase()
                  )}
                </div>
                <div className="flex-1 min-w-0 ml-1">
                  <p className="font-bold text-sm text-slate-900 truncate">
                    {userName}
                  </p>
                  <p className="text-xs text-slate-500 font-medium truncate">
                    {userRole}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 bg-emerald-50 px-2 py-1 rounded-full">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">
                    Active
                  </span>
                </div>
              </>
            )}
          </div>
        </TooltipProvider>
      </div>
    </aside>
  );
};

export default Sidebar;
