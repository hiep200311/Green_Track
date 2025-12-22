import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Menu,
  Search,
  Settings,
  LogOut,
  ChevronRight,
  Plus,
  LayoutDashboard,
  Globe,
} from 'lucide-react';
import { useSidebar } from '@/contexts/SidebarContext';
import { useAuth } from '@/contexts/AuthContext';
import { useSearch } from '@/hooks/useSearch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

// Mock Data
const mockNotifications = [

  {
    id: 2,
    title: 'Báo cáo hoàn thành',
    content: 'Báo cáo kiểm kê KNK năm 2024 đã được tạo thành công.',
    time: '1 giờ trước',
    read: false,
    type: 'success',
  },
  {
    id: 3,
    title: 'Cập nhật hệ thống',
    content: 'Hệ thống sẽ bảo trì vào lúc 22:00 tối nay.',
    time: '1 ngày trước',
    read: true,
    type: 'info',
  },
];

const mockMessages = [
  {
    id: 1,
    sender: 'Nguyễn Văn A',
    avatar: '',
    content: 'Đã cập nhật số liệu điện năng tháng 10, nhờ anh kiểm tra giúp.',
    time: '10 phút trước',
    unread: true,
  },
  {
    id: 2,
    sender: 'Hỗ trợ kỹ thuật',
    avatar: '',
    content: 'Yêu cầu hỗ trợ #1234 của bạn đã được xử lý.',
    time: '2 giờ trước',
    unread: true,
  },
  {
    id: 3,
    sender: 'Trần Thị B',
    avatar: '',
    content: 'Gửi anh bản nháp báo cáo ESG quý 3.',
    time: '1 ngày trước',
    unread: true,
  },
];

const Header: React.FC = () => {
  const { toggle } = useSidebar();
  const { user, logout } = useAuth();
  const location = useLocation();
  const { query, setQuery, results, navigate } = useSearch();
  const [isFocused, setIsFocused] = useState(false);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  // --- STATE FOR NOTIFICATIONS & MESSAGES ---
  // const [notifications, setNotifications] = useState(mockNotifications);
  // const [messages, setMessages] = useState(mockMessages);

  // const unreadNotificationsCount = notifications.filter((n) => !n.read).length;
  // const unreadMessagesCount = messages.filter((m) => m.unread).length;

  // const markAllNotificationsRead = () => {
  //   setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  // };

  // const markNotificationRead = (id: number) => {
  //   setNotifications((prev) =>
  //     prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
  //   );
  // };

  // const markAllMessagesRead = () => {
  //   setMessages((prev) => prev.map((m) => ({ ...m, unread: false })));
  // };

  // const markMessageRead = (id: number) => {
  //   setMessages((prev) =>
  //     prev.map((m) => (m.id === id ? { ...m, unread: false } : m)),
  //   );
  // };

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const getBreadcrumbs = () => {
    const pathnames = location.pathname.split('/').filter((x) => x);
    return (
      <div className="hidden md:flex items-center text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4 px-3 py-1 bg-slate-50 rounded-full border border-slate-100/50">
        <Link
          to="/dashboard"
          className="hover:text-slate-900 transition-colors flex items-center gap-1"
        >
          <LayoutDashboard className="h-3 w-3" />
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
              <ChevronRight className="h-3 w-3 mx-1.5 opacity-30" />
              {isLast ? (
                <span className="text-slate-900 font-black">{label}</span>
              ) : (
                <Link
                  to={to}
                  className="hover:text-slate-900 transition-colors"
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
    <header className="h-20 bg-white/80 backdrop-blur-xl px-4 sm:px-6 md:px-8 flex items-center justify-between sticky top-0 z-30 w-full transition-all duration-300 border-b border-slate-50/50 shadow-[0_2px_20px_rgba(0,0,0,0.01)]">
      <div className="flex items-center gap-4 min-w-0">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggle}
          className="lg:hidden flex-shrink-0 hover:bg-slate-100 text-slate-400 h-10 w-10 rounded-xl"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-1 overflow-hidden">
          {getBreadcrumbs()}
        </div>
      </div>

      <div className="hidden lg:flex flex-1 items-center justify-center px-8 min-w-0 max-w-xl mx-auto">
        <div className="w-full relative group">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-slate-900 transition-colors"
            strokeWidth={2.5}
          />
          <Input
            ref={searchInputRef}
            type="search"
            placeholder="Khám phá hệ thống... (⌘K)"
            className="w-full h-11 bg-slate-50/50 border-0 pl-11 focus-visible:ring-0 focus:bg-white transition-all rounded-2xl text-sm font-medium placeholder:text-slate-300 placeholder:font-bold shadow-none"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          />
          {isFocused && query && (
            <div className="absolute top-[calc(100%+12px)] left-0 right-0 bg-white rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.12)] border border-slate-50 overflow-hidden z-50 animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="p-2">
                {results.length > 0 ? (
                  <>
                    <div className="px-4 py-3 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
                      Kết quả tương thích
                    </div>
                    {results.map((result) => (
                      <button
                        key={`${result.type}-${result.id}`}
                        className="w-full text-left px-4 py-3.5 hover:bg-slate-50 rounded-2xl flex items-center gap-4 transition-all group"
                        onClick={() => {
                          navigate(result.url);
                          setQuery('');
                          setIsFocused(false);
                        }}
                      >
                        <div className="h-10 w-10 rounded-xl bg-slate-50 text-slate-400 group-hover:bg-slate-900 group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm">
                          {result.icon && (
                            <result.icon
                              className="h-4 w-4"
                              strokeWidth={2.5}
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-black text-slate-900 uppercase tracking-tight truncate">
                            {result.title}
                          </div>
                          {result.description && (
                            <div className="text-[10px] text-slate-400 font-medium truncate italic leading-none mt-1">
                              {result.description}
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </>
                ) : (
                  <div className="px-4 py-10 text-center">
                    <div className="h-12 w-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Search className="h-5 w-5 text-slate-200" />
                    </div>
                    <p className="text-xs font-bold text-slate-400">
                      Không tìm thấy thực thể "{query}"
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              className="h-10 w-10 bg-slate-900 border-0 hover:bg-black text-white shadow-lg shadow-slate-200 transition-all rounded-xl p-0 flex items-center justify-center transform active:scale-95 group"
            >
              <Plus
                className="h-5 w-5 group-hover:rotate-90 transition-transform duration-500"
                strokeWidth={3}
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={12}
            className="w-64 p-2 rounded-3xl border-slate-50 shadow-[0_20px_50px_rgba(0,0,0,0.1)] animate-in slide-in-from-top-2 duration-300"
          >
            <DropdownMenuLabel className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] px-4 py-3">
              Khởi tạo dữ liệu
            </DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link
                to="/facilities/new"
                className="flex items-center gap-4 py-3 px-4 rounded-2xl cursor-pointer hover:bg-slate-50 transition-colors group"
              >
                <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all">
                  <Globe className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-slate-700">
                  Thêm cơ sở mới
                </span>
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="h-6 w-px bg-slate-100 mx-2"></div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-3 group outline-none">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-xs font-black text-slate-900 uppercase tracking-tight">
                  {user?.fullName?.split(' ').pop() || 'Admin'}
                </span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                  {user?.role?.replace('COMPANY_', '') || 'QUẢN TRỊ'}
                </span>
              </div>
              <div className="relative h-11 w-11 p-0.5 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 group-hover:from-slate-900 group-hover:to-slate-800 transition-all duration-500 transform active:scale-95">
                <Avatar className="h-full w-full rounded-[0.9rem] border-2 border-white shadow-sm overflow-hidden bg-white">
                  <AvatarImage
                    src={user?.avatar || ''}
                    alt={user?.fullName || 'User'}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-slate-50 text-slate-900 font-black text-sm uppercase flex items-center justify-center">
                    {user?.fullName ? user.fullName.charAt(0) : 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 h-3.5 w-3.5 bg-emerald-500 border-2 border-white rounded-full shadow-sm" />
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-72 p-2 rounded-[2rem] border-slate-50 shadow-[0_30px_60px_rgba(0,0,0,0.12)] overflow-hidden animate-in slide-in-from-top-4 duration-500"
            align="end"
            sideOffset={15}
          >
            <div className="p-4 bg-slate-50/50 rounded-[1.5rem] mb-2">
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14 rounded-2xl border-4 border-white shadow-md bg-white overflow-hidden">
                  <AvatarImage
                    src={user?.avatar || ''}
                    className="object-cover"
                  />
                  <AvatarFallback className="text-slate-900 font-black text-xl flex items-center justify-center">
                    {user?.fullName?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-xs font-black text-slate-900 uppercase tracking-tight truncate leading-none mb-1">
                    {user?.fullName || 'Company Administrator'}
                  </p>
                  <p className="text-xs leading-none text-slate-500 truncate max-w-[160px]">
                    {user?.googleEmail || 'company@greentrack.com'}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <DropdownMenuItem asChild>
                <Link
                  to="/settings"
                  className="flex items-center gap-3 py-3 px-4 rounded-2xl cursor-pointer hover:bg-slate-50 transition-all group"
                >
                  <div className="h-9 w-9 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all shadow-sm">
                    <Settings className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-bold text-slate-700">
                    Thiết lập tài khoản
                  </span>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator className="bg-slate-50 mx-4 my-2" />

              <DropdownMenuItem
                className="flex items-center gap-3 py-3 px-4 rounded-2xl cursor-pointer text-rose-600 focus:bg-rose-50 hover:bg-rose-50 transition-all group"
                onClick={logout}
              >
                <div className="h-9 w-9 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500 group-hover:bg-rose-500 group-hover:text-white transition-all">
                  <LogOut className="h-4 w-4" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                  Đăng xuất
                </span>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Header;
