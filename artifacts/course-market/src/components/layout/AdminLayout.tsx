import { ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  Users,
  BarChart2,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Database,
  Monitor,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin/overview", label: "概览", icon: LayoutDashboard },
  { href: "/admin/courses", label: "课程管理", icon: BookOpen },
  { href: "/admin/series", label: "专题管理", icon: Layers },
  { href: "/admin/organizations", label: "机构管理", icon: Building2 },
  { href: "/admin/users", label: "用户管理", icon: Users },
  { href: "/admin/reports", label: "数据报表", icon: BarChart2 },
  { href: "/admin/dictionary", label: "字典管理", icon: Database },
  { href: "/admin/homepage", label: "页面管理", icon: Monitor },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <aside
      className={cn(
        "flex flex-col bg-slate-900 text-white",
        mobile
          ? "w-64 h-full"
          : "hidden lg:flex w-64 min-h-screen sticky top-0 h-screen"
      )}
    >
      <div className="flex items-center gap-2 px-6 py-5 border-b border-slate-700/60">
        <BookOpen className="h-6 w-6 text-blue-400" />
        <span className="font-bold text-lg">课程超市</span>
        <span className="text-xs text-slate-400 ml-1 mt-0.5">管理后台</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = location.pathname === href || location.pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              to={href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
              {active && <ChevronRight className="h-3.5 w-3.5 ml-auto" />}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-slate-700/60">
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="h-8 w-8 border border-slate-600">
            <AvatarFallback className="bg-blue-600 text-white text-xs font-semibold">
              {user?.avatarInitials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="flex-1 text-slate-300 hover:text-white hover:bg-slate-800 justify-start gap-2 text-xs"
            asChild
          >
            <Link to="/home">返回前台</Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-slate-300 hover:text-white hover:bg-slate-800"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 z-50">
            <Sidebar mobile />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <BookOpen className="h-5 w-5 text-blue-600" />
          <span className="font-semibold text-slate-800">课程超市管理后台</span>
        </header>

        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
