import {
  LayoutDashboard,
  Building,
  Cloud,
  Recycle,
  BarChart,
  PieChart,
  Settings,
  Leaf,
} from "lucide-react";

const navItems = [
  { name: "Tổng Quan", icon: LayoutDashboard, href: "#", active: true },
  { name: "Cơ sở", icon: Building, href: "#", active: false },
  { name: "Khí thải", icon: Cloud, href: "#", active: false },
  { name: "Bù trừ phát thải", icon: Recycle, href: "#", active: false },
  { name: "Báo cáo", icon: BarChart, href: "#", active: false },
  { name: "Phân tích", icon: PieChart, href: "#", active: false },
  { name: "Cài đặt", icon: Settings, href: "#", active: false },
];

const Sidebar = () => {
  return (
    <aside className="fixed left-0 top-0 flex h-screen w-[280px] flex-col border-r bg-white">
      {/* Logo Header */}
      <div className="flex h-16 items-center justify-center border-b px-4">
        <Leaf className="mr-2 h-6 w-6 text-green-600" />
        <h1 className="text-xl font-bold">Green Track</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        <ul>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.name}>
                <a
                  href={item.href}
                  className={`flex items-center rounded-md p-2 text-sm font-medium ${
                    item.active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <Icon className="mr-3 h-5 w-5" />
                  <span>{item.name}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Profile Footer */}
      <div className="border-t p-4">
        <div className="flex items-center gap-3">
          {/* Avatar Placeholder */}
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary font-bold text-secondary-foreground">
            TU
          </div>
          <div className="flex-1">
            <p className="font-semibold text-sm">Test User</p>
            <p className="text-xs text-muted-foreground">Admin</p>
          </div>
          <span className="text-xs font-medium text-green-500">Active</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
