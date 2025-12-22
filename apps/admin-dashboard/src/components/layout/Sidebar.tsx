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
  { name: 'Cơ sở vận hành', icon: MapPin, href: '/facilities' },
  { name: 'Quản lý phát thải', icon: Wind, href: '/emissions' },
  { name: 'Báo cáo định kỳ', icon: FileText, href: '/reports' },
  { name: 'Công cụ Carbon', icon: Calculator, href: '/carbon-calculator' },
  { name: 'Thiết lập', icon: Settings, href: '/settings' },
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
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden transition-all duration-500"
          onClick={toggle}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 flex h-screen flex-col border-r-0 bg-white transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]',
          'z-50 lg:z-40 shadow-[20px_0_50px_rgba(0,0,0,0.02)]',
          isOpen ? 'translate-x-0 w-[280px]' : '-translate-x-full w-[80px]',
          'lg:translate-x-0',
          isOpen ? 'lg:w-[280px]' : 'lg:w-[90px]',
        )}
      >
        {/* Logo Header Container */}
        <div
          className={cn(
            'flex h-24 items-center px-6 transition-all duration-500',
            isOpen ? 'justify-between' : 'justify-center',
          )}
        >
          <div
            className={cn(
              'flex items-center gap-4',
              !isOpen && 'justify-center w-full',
            )}
          >
            <div
              className={cn(
                'flex items-center justify-center rounded-[1.25rem] bg-slate-900 text-white shadow-xl shadow-slate-200 transition-all duration-500 transform',
                isOpen ? 'h-11 w-11' : 'h-12 w-12 hover:rotate-12',
              )}
            >
              {logo ? (
                <img src={logo} alt="Logo" className="h-7 w-7 object-contain" />
              ) : (
                <Leaf
                  className={cn(
                    'text-emerald-400',
                    isOpen ? 'h-6 w-6' : 'h-7 w-7',
                  )}
                  strokeWidth={2.5}
                />
              )}
            </div>
            {isOpen && (
              <div className="flex flex-col leading-tight animate-in fade-in slide-in-from-left-2 duration-500">
                <span className="text-sm font-black text-slate-900 uppercase tracking-tighter">
                  GreenTrack
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Enterprise
                </span>
              </div>
            )}
          </div>

          {isOpen && (
            <button
              onClick={toggle}
              className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all active:scale-90"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Section */}
        <nav
          className={cn(
            'flex-1 px-4 py-4 space-y-8 overflow-y-auto no-scrollbar',
            !isOpen && 'px-3',
          )}
        >
          <div>
            {isOpen && (
              <p className="px-4 mb-4 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] animate-in fade-in duration-700">
                Menu chính
              </p>
            )}

            <TooltipProvider delayDuration={0}>
              <ul className="space-y-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.name} className="relative group">
                      <NavLink
                        to={item.href}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center rounded-[1.25rem] transition-all duration-300 relative z-10',
                            isOpen
                              ? 'px-4 py-3.5'
                              : 'h-14 w-14 justify-center mx-auto',
                            isActive
                              ? 'bg-slate-900 text-white shadow-lg shadow-slate-200'
                              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900',
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon
                              className={cn(
                                'flex-shrink-0 transition-transform duration-500 group-hover:scale-110',
                                isActive ? 'text-white' : 'text-inherit',
                                isOpen ? 'h-5 w-5 mr-4' : 'h-6 w-6',
                              )}
                              strokeWidth={isActive ? 2.5 : 2}
                            />

                            {isOpen && (
                              <span className="text-sm font-bold tracking-tight whitespace-nowrap">
                                {item.name}
                              </span>
                            )}

                            {!isOpen && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="absolute inset-0 rounded-[1.25rem]" />
                                </TooltipTrigger>
                                <TooltipContent
                                  side="right"
                                  sideOffset={15}
                                  className="bg-slate-900 text-white border-0 px-4 py-2 rounded-xl text-xs font-bold shadow-2xl"
                                >
                                  {item.name}
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </>
                        )}
                      </NavLink>

                      {/* Hover Particle / Glow Effect */}
                      <div className="absolute inset-0 bg-slate-900/5 rounded-[1.25rem] scale-90 opacity-0 group-hover:scale-110 group-hover:opacity-100 transition-all duration-500 -z-0 pointer-events-none" />
                    </li>
                  );
                })}
              </ul>
            </TooltipProvider>
          </div>
        </nav>

        {/* Sidebar Footer / User Context */}
        <div className="p-4 border-t border-slate-50">
          <div
            className={cn(
              'flex items-center bg-slate-50 rounded-2xl p-2 transition-all duration-500',
              !isOpen && 'justify-center bg-transparent',
            )}
          >
            <div className="h-10 w-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-slate-900 font-black text-xs border border-slate-100">
              {companyName?.[0] || 'C'}
            </div>
            {isOpen && (
              <div className="ml-3 overflow-hidden animate-in fade-in duration-500">
                <p className="text-[11px] font-black text-slate-900 uppercase truncate leading-none mb-1">
                  {companyName}
                </p>
                <div className="flex items-center gap-1.5">
                  <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    Đang tải dữ liệu...
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Collapse Trigger for Desktop (Floating Badge Style) */}
        {!isOpen && (
          <button
            onClick={toggle}
            className="hidden lg:flex absolute -right-4 top-10 h-8 w-8 bg-white border border-slate-100 shadow-xl rounded-full items-center justify-center text-slate-400 hover:text-slate-900 hover:scale-110 transition-all"
          >
            <ChevronLeft className="h-4 w-4 rotate-180" />
          </button>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
