import React, { useState } from 'react';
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
  DropdownMenuGroup,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

// Mock Data
const mockNotifications = [
  {
    id: 1,
    title: 'Cảnh báo vượt ngưỡng',
    content: 'Phát thải tại Nhà máy A vượt quá 10% so với hạn mức tháng.',
    time: '5 phút trước',
    read: false,
    type: 'alert',
  },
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
  const [notifications, setNotifications] = useState(mockNotifications);
  const [messages, setMessages] = useState(mockMessages);

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;
  const unreadMessagesCount = messages.filter((m) => m.unread).length;

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markNotificationRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  };

  const markAllMessagesRead = () => {
    setMessages((prev) => prev.map((m) => ({ ...m, unread: false })));
  };

  const markMessageRead = (id: number) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, unread: false } : m)),
    );
  };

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
    <header className="h-16 border-b bg-white/80 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-30 w-full transition-all duration-200 shadow-sm relative">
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

      {/* Center: Search (Hidden on mobile) - Centered in available space */}
      <div className="hidden md:flex flex-1 items-center justify-center px-4 min-w-0">
        <div className="w-full max-w-md relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-green-600 transition-colors" />
          <Input
            ref={searchInputRef}
            type="search"
            placeholder="Tìm kiếm..."
            className="w-full bg-slate-50 border-slate-200 pl-10 focus-visible:ring-green-500/20 focus-visible:border-green-500 transition-all hover:bg-slate-100 focus:bg-white rounded-full"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 hidden lg:flex items-center gap-1">
            <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-slate-100 px-1.5 font-mono text-[10px] font-medium text-slate-500">
              <span className="text-xs">⌘/Ctrl</span> K
            </kbd>
          </div>

          {/* Search Results Dropdown */}
          {isFocused && query && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200">
              <div className="py-2">
                {results.length > 0 ? (
                  <>
                    <div className="px-3 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/50">
                      Kết quả tìm kiếm
                    </div>
                    {results.map((result) => (
                      <button
                        key={`${result.type}-${result.id}`}
                        className="w-full text-left px-4 py-2.5 hover:bg-green-50 flex items-start gap-3 transition-colors group"
                        onClick={() => {
                          navigate(result.url);
                          setQuery('');
                          setIsFocused(false);
                        }}
                      >
                        <div className="p-2 rounded-lg bg-slate-100 text-slate-500 group-hover:bg-green-100 group-hover:text-green-600 transition-colors">
                          {result.icon && <result.icon className="h-4 w-4" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-slate-900 truncate">
                            {result.title}
                          </div>
                          {result.description && (
                            <div className="text-xs text-slate-500 truncate">
                              {result.description}
                            </div>
                          )}
                        </div>
                        <div className="text-[10px] font-medium px-1.5 py-0.5 rounded border border-slate-200 text-slate-500 capitalize">
                          {result.type === 'page'
                            ? 'Trang'
                            : result.type === 'facility'
                              ? 'Cơ sở'
                              : result.type === 'emission'
                                ? 'Khí thải'
                                : 'Khác'}
                        </div>
                      </button>
                    ))}
                  </>
                ) : (
                  <div className="px-4 py-8 text-center text-slate-500">
                    <Search className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                    <p>Không tìm thấy kết quả nào cho "{query}"</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Side: Actions & Profile */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Quick Create Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              className="hidden sm:flex gap-2 bg-slate-900 hover:bg-slate-800 text-white shadow-md hover:shadow-lg transition-all rounded-md px-4"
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
              THAO TÁC NHANH
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-100 my-1" />
            <DropdownMenuItem asChild>
              <Link
                to="/facilities/new"
                className="flex items-center rounded-lg cursor-pointer hover:bg-slate-50 hover:text-slate-900 focus:bg-slate-50 focus:text-slate-900 py-2.5"
              >
                <Globe className="mr-3 h-4 w-4 text-slate-500" />
                <span className="text-slate-700">Thêm cơ sở</span>
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="h-8 w-px bg-slate-200 mx-2 hidden sm:block"></div>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative text-slate-500 hover:text-green-600 hover:bg-green-50 rounded-full transition-colors"
            >
              <Bell className="h-5 w-5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full ring-2 ring-white animate-pulse"></span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-80 p-0 rounded-xl border-slate-100 shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/50">
              <span className="font-semibold text-sm text-slate-900">
                Thông báo ({unreadNotificationsCount})
              </span>
              {unreadNotificationsCount > 0 && (
                <button
                  onClick={markAllNotificationsRead}
                  className="text-xs text-green-600 font-medium hover:underline cursor-pointer"
                >
                  Đánh dấu đã đọc
                </button>
              )}
            </div>
            <div className="max-h-[350px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  <Bell className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm">Bạn không có thông báo nào</p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <DropdownMenuItem
                    key={notif.id}
                    className={`flex flex-col items-start gap-1 p-3 cursor-pointer border-b border-slate-50 last:border-0 transition-colors ${
                      notif.read ? 'bg-white' : 'bg-green-50/30'
                    }`}
                    onClick={() => markNotificationRead(notif.id)}
                  >
                    <div className="flex items-start gap-3 w-full">
                      <div
                        className={`mt-1 p-1.5 rounded-full flex-shrink-0 ${
                          notif.type === 'alert'
                            ? 'bg-red-100 text-red-600'
                            : notif.type === 'success'
                              ? 'bg-green-100 text-green-600'
                              : 'bg-blue-100 text-blue-600'
                        }`}
                      >
                        {notif.type === 'alert' ? (
                          <div className="h-3 w-3 rounded-full bg-current" />
                        ) : notif.type === 'success' ? (
                          <div className="h-3 w-3 rounded-full bg-current" />
                        ) : (
                          <div className="h-3 w-3 rounded-full bg-current" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-semibold text-sm truncate ${
                              !notif.read ? 'text-slate-900' : 'text-slate-600'
                            }`}
                          >
                            {notif.title}
                          </span>
                          <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">
                            {notif.time}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mt-0.5">
                          {notif.content}
                        </p>
                      </div>
                      {!notif.read && (
                        <span className="h-2 w-2 rounded-full bg-green-500 flex-shrink-0 mt-2"></span>
                      )}
                    </div>
                  </DropdownMenuItem>
                ))
              )}
            </div>
            <div className="p-2 border-t border-slate-100 bg-slate-50/30 text-center">
              <Link
                to="/notifications"
                className="text-xs font-medium text-slate-500 hover:text-green-600 transition-colors flex items-center justify-center gap-1 group"
              >
                Xem tất cả thông báo
                <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Messages */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative text-slate-500 hover:text-green-600 hover:bg-green-50 rounded-full transition-colors hidden sm:flex"
            >
              <Mail className="h-5 w-5" />
              {unreadMessagesCount > 0 && (
                <Badge className="absolute -top-0.5 -right-0.5 h-4 w-4 p-0 flex items-center justify-center text-[10px] bg-green-600 hover:bg-green-700 border-2 border-white animate-in zoom-in-0 duration-300">
                  {unreadMessagesCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-80 p-0 rounded-xl border-slate-100 shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/50">
              <span className="font-semibold text-sm text-slate-900">
                Tin nhắn ({unreadMessagesCount})
              </span>
              {unreadMessagesCount > 0 && (
                <button
                  onClick={markAllMessagesRead}
                  className="text-xs text-green-600 font-medium hover:underline cursor-pointer"
                >
                  Đánh dấu đã đọc
                </button>
              )}
            </div>
            <div className="max-h-[350px] overflow-y-auto">
              {messages.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  <Mail className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm">Hộp thư đến trống</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <DropdownMenuItem
                    key={msg.id}
                    className={`flex items-start gap-3 p-3 cursor-pointer border-b border-slate-50 last:border-0 transition-colors ${
                      msg.unread ? 'bg-green-50/30' : 'bg-white'
                    }`}
                    onClick={() => markMessageRead(msg.id)}
                  >
                    <Avatar className="h-9 w-9 border border-slate-200 shadow-sm">
                      <AvatarFallback
                        className={`${
                          msg.unread
                            ? 'bg-green-100 text-green-700'
                            : 'bg-slate-100 text-slate-500'
                        } text-xs font-bold transition-colors`}
                      >
                        {msg.sender.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between w-full mb-0.5">
                        <span
                          className={`font-semibold text-sm truncate ${
                            msg.unread ? 'text-slate-900' : 'text-slate-600'
                          }`}
                        >
                          {msg.sender}
                        </span>
                        <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">
                          {msg.time}
                        </span>
                      </div>
                      <p
                        className={`text-xs line-clamp-1 truncate ${
                          msg.unread
                            ? 'text-slate-800 font-medium'
                            : 'text-slate-500'
                        }`}
                      >
                        {msg.content}
                      </p>
                    </div>
                    {msg.unread && (
                      <span className="h-2 w-2 rounded-full bg-blue-500 self-center"></span>
                    )}
                  </DropdownMenuItem>
                ))
              )}
            </div>
            <div className="p-2 border-t border-slate-100 bg-slate-50/30 text-center">
              <Link
                to="/messages"
                className="text-xs font-medium text-slate-500 hover:text-green-600 transition-colors flex items-center justify-center gap-1 group"
              >
                Xem tất cả tin nhắn
                <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="relative h-10 w-10 rounded-full ml-1 ring-2 ring-transparent hover:ring-green-100 transition-all p-0 overflow-hidden"
            >
              <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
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
            sideOffset={8}
          >
            <div className="flex flex-col space-y-1 p-4 bg-gradient-to-br from-slate-50 to-white border-b border-slate-100">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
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
                <DropdownMenuItem asChild>
                  <Link
                    to="/settings"
                    className="flex items-center rounded-lg cursor-pointer hover:bg-slate-50 focus:bg-slate-50 py-2.5 text-slate-600 focus:text-slate-900"
                  >
                    <Settings className="mr-3 h-4 w-4 text-slate-400" />
                    <span className="font-medium">Cài đặt tài khoản</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    to="/support"
                    className="flex items-center rounded-lg cursor-pointer hover:bg-slate-50 focus:bg-slate-50 py-2.5 text-slate-600 focus:text-slate-900"
                  >
                    <HelpCircle className="mr-3 h-4 w-4 text-slate-400" />
                    <span className="font-medium">Trợ giúp & Hỗ trợ</span>
                  </Link>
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
