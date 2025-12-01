import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Bell,
  Menu,
  Mail,
  Search,
  Settings,
  HelpCircle,
  LogOut,
  ChevronRight,
  Plus,
  LayoutDashboard,
  FileText,
  BarChart3,
  Globe,
} from 'lucide-react';
import { useSidebar } from '@/contexts/SidebarContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

const Header: React.FC = () => {
  const { toggle } = useSidebar();
  const { user, logout } = useAuth();
  const location = useLocation();

  // Generate breadcrumbs based on path
  const getBreadcrumbs = () => {
    const pathnames = location.pathname.split('/').filter((x) => x);
    return (
      <div className="hidden md:flex items-center text-sm text-muted-foreground ml-4">
        <Link
          to="/dashboard"
          className="hover:text-foreground transition-colors flex items-center gap-1"
        >
          <LayoutDashboard className="h-4 w-4" />
        </Link>
        {pathnames.map((value, index) => {
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;
          const isLast = index === pathnames.length - 1;
          const label =
            {
              dashboard: 'Tổng quan',
              emissions: 'Khí thải',
              offsets: 'Bù trừ',
              reports: 'Báo cáo',
              analytics: 'Phân tích',
              settings: 'Cài đặt',
              facilities: 'Cơ sở',
              'add-company': 'Thêm công ty',
            }[value] || value;

          return (
            <React.Fragment key={to}>
              <ChevronRight className="h-4 w-4 mx-1" />
              {isLast ? (
                <span className="font-medium text-foreground capitalize">
                  {label}
                </span>
              ) : (
                <Link
                  to={to}
                  className="hover:text-foreground transition-colors capitalize"
                >
                  {label}
                </Link>
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  return (
    <header className="h-16 border-b bg-white/80 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-30 w-full transition-all duration-200 shadow-sm">
      {/* Left Side: Toggle & Breadcrumbs */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggle}
          className="lg:hidden hover:bg-slate-100 text-slate-600"
        >
          <Menu className="h-5 w-5" />
        </Button>

        {getBreadcrumbs()}
      </div>

      {/* Center: Search (Hidden on mobile) */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-4 min-w-0">
        <div className="relative w-full group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-green-600 transition-colors" />
          <Input
            type="search"
            placeholder="Tìm kiếm..."
            className="w-full bg-slate-50 border-slate-200 pl-10 focus-visible:ring-green-500/20 focus-visible:border-green-500 transition-all hover:bg-slate-100 focus:bg-white rounded-full"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 hidden lg:flex items-center gap-1">
            <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-slate-100 px-1.5 font-mono text-[10px] font-medium text-slate-500">
              <span className="text-xs">⌘</span>K
            </kbd>
          </div>
        </div>
      </div>

      {/* Right Side: Actions & Profile */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Quick Create Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              className="hidden sm:flex gap-2 bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg transition-all rounded-full px-4"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden lg:inline font-medium">Tạo mới</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-56 p-2 rounded-xl border-slate-100 shadow-xl"
          >
            <DropdownMenuLabel className="text-xs font-bold text-slate-500 uppercase tracking-wider px-2 py-1.5">
              Thao tác nhanh
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-100 my-1" />
            <DropdownMenuItem className="flex items-center rounded-lg cursor-pointer hover:bg-green-50 hover:text-green-700 focus:bg-green-50 focus:text-green-700 py-2.5">
              <FileText className="mr-3 h-4 w-4" /> Báo cáo mới
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-center rounded-lg cursor-pointer hover:bg-green-50 hover:text-green-700 focus:bg-green-50 focus:text-green-700 py-2.5">
              <Globe className="mr-3 h-4 w-4" /> Thêm cơ sở
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-center rounded-lg cursor-pointer hover:bg-green-50 hover:text-green-700 focus:bg-green-50 focus:text-green-700 py-2.5">
              <BarChart3 className="mr-3 h-4 w-4" /> Nhập dữ liệu
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="h-8 w-px bg-slate-200 mx-2 hidden sm:block"></div>

        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          className="relative text-slate-500 hover:text-green-600 hover:bg-green-50 rounded-full transition-colors"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full ring-2 ring-white animate-pulse"></span>
        </Button>

        {/* Messages */}
        <Button
          variant="ghost"
          size="icon"
          className="relative text-slate-500 hover:text-green-600 hover:bg-green-50 rounded-full transition-colors hidden sm:flex"
        >
          <Mail className="h-5 w-5" />
          <Badge className="absolute -top-0.5 -right-0.5 h-4 w-4 p-0 flex items-center justify-center text-[10px] bg-green-600 hover:bg-green-700 border-2 border-white">
            3
          </Badge>
        </Button>

        {/* User Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="relative h-10 w-10 rounded-full ml-1 ring-2 ring-transparent hover:ring-green-100 transition-all p-0 overflow-hidden"
            >
              <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                {/* @ts-ignore */}
                <AvatarImage
                  src={user?.avatar || ''}
                  alt={user?.fullName || 'User'}
                  className="object-cover"
                />
                <AvatarFallback className="bg-gradient-to-br from-green-100 to-green-200 text-green-700 font-bold">
                  {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-72 p-0 rounded-xl border-slate-100 shadow-xl overflow-hidden"
            align="end"
          >
            <div className="flex flex-col space-y-1 p-4 bg-gradient-to-br from-slate-50 to-white border-b border-slate-100">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                  {/* @ts-ignore */}
                  <AvatarImage src={user?.avatar || ''} />
                  <AvatarFallback className="bg-green-100 text-green-700 font-bold text-lg">
                    {user?.fullName
                      ? user.fullName.charAt(0).toUpperCase()
                      : 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <p className="text-sm font-bold text-slate-900 leading-none mb-1">
                    {user?.fullName || 'Company Administrator'}
                  </p>
                  <p className="text-xs leading-none text-slate-500 truncate max-w-[160px]">
                    {user?.email || 'company@greentrack.com'}
                  </p>
                </div>
              </div>
              <div className="pt-2">
                <Badge
                  variant="secondary"
                  className="w-fit text-[10px] font-bold bg-green-100 text-green-700 hover:bg-green-200 border-0 px-2 py-0.5"
                >
                  {user?.role || 'COMPANY_ADMIN'}
                </Badge>
              </div>
            </div>

            <div className="p-2">
              <DropdownMenuGroup>
                <DropdownMenuItem className="flex items-center rounded-lg cursor-pointer hover:bg-slate-50 focus:bg-slate-50 py-2.5 text-slate-600 focus:text-slate-900">
                  <Settings className="mr-3 h-4 w-4 text-slate-400" />
                  <span className="font-medium">Cài đặt tài khoản</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="flex items-center rounded-lg cursor-pointer hover:bg-slate-50 focus:bg-slate-50 py-2.5 text-slate-600 focus:text-slate-900">
                  <HelpCircle className="mr-3 h-4 w-4 text-slate-400" />
                  <span className="font-medium">Trợ giúp & Hỗ trợ</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator className="bg-slate-100 my-1" />
              <DropdownMenuItem
                className="flex items-center rounded-lg cursor-pointer text-red-600 focus:text-red-700 focus:bg-red-50 hover:bg-red-50 py-2.5"
                onClick={logout}
              >
                <LogOut className="mr-3 h-4 w-4" />
                <span className="font-medium">Đăng xuất</span>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Header;
