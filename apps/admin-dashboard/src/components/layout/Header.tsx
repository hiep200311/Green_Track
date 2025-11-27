import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  Bell,
  CircleUser,
  Home,
  LineChart,
  Menu,
  Package,
  Package2,
  Search,
  ShoppingCart,
  Users,
  Mail,
  ChevronUp,
  LayoutDashboard,
  Building2,
  LogOut,
  Settings,
  HelpCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

const Header = () => {
  const { user, logout, isSystemAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6 sticky top-0 z-50 bg-white shadow-sm">

      {/* Mobile Menu Trigger */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>

        <SheetContent side="left" className="flex flex-col">
          <nav className="grid gap-2 text-lg font-medium">
            <Link to="#" className="flex items-center gap-2 text-lg font-semibold">
              <Package2 className="h-6 w-6" />
              <span className="sr-only">Green Track</span>
            </Link>

            <Link
              to="#"
              className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
            >
              <Home className="h-5 w-5" />
              Tổng Quan
            </Link>

            <Link
              to="/facilities"
              className="mx-[-0.65rem] flex items-center gap-4 rounded-xl bg-muted px-3 py-2 text-foreground hover:text-foreground"
            >
              <ShoppingCart className="h-5 w-5" />
              Cơ sở
              <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                6
              </Badge>
            </Link>

            <Link
              to="#"
              className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
            >
              <Package className="h-5 w-5" />
              Khí thải
            </Link>

            <Link
              to="#"
              className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
            >
              <Users className="h-5 w-5" />
              Bù trừ phát thải
            </Link>

            <Link
              to="#"
              className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
            >
              <LineChart className="h-5 w-5" />
              Báo cáo
            </Link>
          </nav>

          <div className="mt-auto">
            <Card>
              <CardHeader>
                <CardTitle>Upgrade to Pro</CardTitle>
                <CardDescription>
                  Unlock all features and get unlimited access to our support team.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button size="sm" className="w-full">Upgrade</Button>
              </CardContent>
            </Card>
          </div>
        </SheetContent>
      </Sheet>

      {/* Search Bar */}
      <div className="w-full flex-1">
        <form>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search..."
              className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
            />
          </div>
        </form>
      </div>

      {/* === THAO TÁC NHANH === */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className="hidden md:flex bg-blue-600 hover:bg-blue-700 text-white rounded-full gap-1 font-medium shadow-md transition-all uppercase text-xs px-4 h-9">
            THAO TÁC NHANH
            <ChevronUp className="ml-1 h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">

          <DropdownMenuItem >
            <div className="cursor-pointer p-2 flex items-center gap-3">
              <div className="h-9 w-9 rounded bg-gray-100 flex items-center justify-center border border-gray-200">
                <LayoutDashboard className="h-5 w-5 text-gray-500" />
              </div>
              <Link to="/dashboard" className="font-medium text-sm text-gray-700">Tổng Quan</Link>
            </div>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {/* Only show Add Company for SYSTEM_ADMIN */}
          {isSystemAdmin && (
            <DropdownMenuItem >
              <div className="cursor-pointer p-2 flex items-center gap-3">
                <div className="h-9 w-9 rounded bg-gray-100 flex items-center justify-center border border-gray-200">
                  <Building2 className="h-5 w-5 text-gray-500" />
                </div>
                <Link to="/add-company" className="font-medium text-sm text-gray-700">Tạo công ty</Link>
              </div>
            </DropdownMenuItem>
          )}

        </DropdownMenuContent>
      </DropdownMenu>

      {/* Icons */}
      <Button variant="ghost" size="icon">
        <Bell className="h-5 w-5" />
      </Button>

      <Button variant="ghost" size="icon">
        <Mail className="h-5 w-5" />
      </Button>

      {/* Language Selector */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="flex items-center gap-2">
            <div className="h-4 w-6">
              <svg className="w-full h-full" viewBox="0 0 900 600">
                <path fill="#da251d" d="M0 0h900v600H0z" />
                <path fill="#ff0" d="m450 150 105 323.6-274.4-199.8h338.8L345 473.6z" />
              </svg>
            </div>
            <span>VI</span>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuItem>
            <div className="h-4 w-6 mr-2 bg-gray-200" />
            <span>EN</span>
          </DropdownMenuItem>

          <DropdownMenuItem>
            <div className="h-4 w-6 mr-2">
              <svg className="w-full h-full" viewBox="0 0 900 600">
                <path fill="#da251d" d="M0 0h900v600H0z" />
                <path fill="#ff0" d="m450 150 105 323.6-274.4-199.8h338.8L345 473.6z" />
              </svg>
            </div>
            <span>VI</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* User Menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" size="icon" className="rounded-full">
            <CircleUser className="h-5 w-5" />
            <span className="sr-only">Toggle user menu</span>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuLabel>
            <div>
              <p className="font-medium">{user?.fullName}</p>
              <p className="text-xs text-gray-500 font-normal">{user?.email}</p>
              <p className="text-xs text-blue-600 font-medium mt-1">{user?.role}</p>
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuItem>
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </DropdownMenuItem>
          
          <DropdownMenuItem>
            <HelpCircle className="h-4 w-4 mr-2" />
            Support
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem>
            <div onClick={handleLogout} className="flex items-center cursor-pointer text-red-600 focus:text-red-600">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
};

export default Header;
