import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  CircleUser,
  Menu,
  Package2,
  Search,
  LayoutGrid,
  MapPin,
  Wind,
  Globe,
  FileText,
  BarChart,
  Settings,
  ChevronUp,
  ChevronDown,
  LayoutDashboard,
  Building2,
  LifeBuoy,
  LogOut,
} from "lucide-react";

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
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useSidebar } from "@/contexts/SidebarContext";

const Header = () => {
  const { toggle } = useSidebar();
  const [language, setLanguage] = useState<"en" | "vi">("vi");
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center gap-4 border-b bg-white px-4 lg:px-6">
      {/* Desktop Sidebar Toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="hidden lg:flex"
        onClick={toggle}
      >
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle sidebar</span>
      </Button>

      {/* Mobile Sidebar */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>

        <SheetContent side="left" className="flex flex-col">
          <nav className="grid gap-2 text-lg font-medium">
            <Link
              to="/"
              className="flex items-center gap-2 text-lg font-semibold"
            >
              <Package2 className="h-6 w-6" />
              <span className="sr-only">Green Track</span>
            </Link>

            {/* Navigation links (same as Sidebar) */}
            <Link
              to="/"
              className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
            >
              <LayoutGrid className="h-5 w-5" />
              Tổng Quan
            </Link>
            <Link
              to="/facilities"
              className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
            >
              <MapPin className="h-5 w-5" />
              Cơ sở
            </Link>
            <Link
              to="/emissions"
              className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
            >
              <Wind className="h-5 w-5" />
              Khí thải
            </Link>
            <Link
              to="/offsets"
              className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
            >
              <Globe className="h-5 w-5" />
              Bù trừ phát thải
            </Link>
            <Link
              to="/reports"
              className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
            >
              <FileText className="h-5 w-5" />
              Báo cáo
            </Link>
            <Link
              to="/analytics"
              className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
            >
              <BarChart className="h-5 w-5" />
              Phân tích
            </Link>
            <Link
              to="/settings"
              className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
            >
              <Settings className="h-5 w-5" />
              Cài đặt
            </Link>
          </nav>

          {/* Upgrade Card */}
          <div className="mt-auto">
            <Card>
              <CardHeader>
                <CardTitle>Upgrade to Pro</CardTitle>
                <CardDescription>
                  Unlock all features and get unlimited access to our support
                  team.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button size="sm" className="w-full">
                  Upgrade
                </Button>
              </CardContent>
            </Card>
          </div>
        </SheetContent>
      </Sheet>

      {/* Search */}
      <div className="flex-1">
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

      {/* Quick Actions */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className="hidden md:flex bg-blue-600 hover:bg-blue-700 text-white rounded-full gap-1 font-medium shadow-md transition-all uppercase text-xs px-4 h-9">
            THAO TÁC NHANH
            <ChevronUp className="ml-1 h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuItem>
            <div className="cursor-pointer p-2 flex items-center gap-3">
              <div className="h-9 w-9 rounded bg-gray-100 flex items-center justify-center border border-gray-200">
                <LayoutDashboard className="h-5 w-5 text-gray-500" />
              </div>
              <Link
                to="/dashboard"
                className="font-medium text-sm text-gray-700"
              >
                Tổng Quan
              </Link>
            </div>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem>
            <div className="cursor-pointer p-2 flex items-center gap-3">
              <div className="h-9 w-9 rounded bg-gray-100 flex items-center justify-center border border-gray-200">
                <Building2 className="h-5 w-5 text-gray-500" />
              </div>
              <Link
                to="/add-company"
                className="font-medium text-sm text-gray-700"
              >
                Tạo công ty
              </Link>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Icons */}
      <Button variant="ghost" size="icon">
        <Bell className="h-5 w-5" />
      </Button>
      {/* Language Selector – Professional UI with real flags */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="flex items-center gap-2"
            aria-label="Select language"
          >
            <img
              src={
                language === "en"
                  ? "https://flagcdn.com/gb.svg"
                  : "https://flagcdn.com/vn.svg"
              }
              alt={language === "en" ? "English" : "Vietnamese"}
              className="h-5 w-8"
            />
            <span className="hidden sm:inline">
              {language === "en" ? "English" : "Vietnamese"}
            </span>
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          className="w-48 bg-white rounded-md shadow-lg border border-gray-200"
        >
          {/* English */}
          <DropdownMenuItem asChild>
            <button
              className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-100 rounded"
              onClick={() => {
                setLanguage("en");
                navigate("/en", { replace: true });
              }}
            >
              <img
                src="https://flagcdn.com/gb.svg"
                alt="English"
                className="h-5 w-8"
              />
              <span>English</span>
            </button>
          </DropdownMenuItem>

          {/* Vietnamese */}
          <DropdownMenuItem asChild>
            <button
              className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-100 rounded"
              onClick={() => {
                setLanguage("vi");
                navigate("/vi", { replace: true });
              }}
            >
              <img
                src="https://flagcdn.com/vn.svg"
                alt="Vietnamese"
                className="h-5 w-8"
              />
              <span>Vietnamese</span>
            </button>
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
            <div className="flex items-center gap-2">
              <CircleUser className="h-5 w-5" />
              My Account
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link
              to="/settings"
              className="flex items-center gap-2 px-2 py-1.5 hover:bg-muted rounded"
            >
              <Settings className="h-4 w-4" />
              Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link
              to="/support"
              className="flex items-center gap-2 px-2 py-1.5 hover:bg-muted rounded"
            >
              <LifeBuoy className="h-4 w-4" />
              Support
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link
              to="/logout"
              className="flex items-center gap-2 px-2 py-1.5 hover:bg-muted rounded text-destructive"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
};

export default Header;
