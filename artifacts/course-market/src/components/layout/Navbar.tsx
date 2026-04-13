import { useAuth } from "@/contexts/AuthContext";
import { Link, useLocation } from "react-router-dom";
import { BookOpen, LogOut, User, LayoutDashboard, PenLine, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { user, logout, showLoginModal } = useAuth();
  const location = useLocation();

  const publicLinks = [
    { href: "/home", label: "首页" },
    { href: "/courses", label: "课程" },
    { href: "/series", label: "专题" },
  ];

  const authLinks = user ? [
    { href: "/my-learning", label: "我的学习" },
    ...(user.role === "creator" ? [{ href: "/creator-space", label: "创作空间" }] : []),
  ] : [];

  const navLinks = [...publicLinks, ...authLinks];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/home" className="flex items-center gap-2 font-bold text-xl text-primary">
            <BookOpen className="h-6 w-6" />
            <span>课程超市</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  link.href === "/creator-space"
                    ? location.pathname.startsWith("/creator-space")
                      ? "text-violet-600"
                      : "text-violet-500 hover:text-violet-600"
                    : location.pathname.startsWith(link.href)
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {link.href === "/creator-space" ? (
                  <span className="flex items-center gap-1">
                    <PenLine className="h-3.5 w-3.5" />
                    {link.label}
                  </span>
                ) : link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full" data-testid="btn-user-menu">
                  <Avatar className="h-10 w-10 border border-primary/10">
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold">{user.avatarInitials}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/profile" className="w-full flex items-center cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    <span>个人中心</span>
                  </Link>
                </DropdownMenuItem>
                {user.role === "admin" && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin" className="w-full flex items-center cursor-pointer">
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      <span>管理后台</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                {user.role === "creator" && (
                  <DropdownMenuItem asChild>
                    <Link to="/creator-space" className="w-full flex items-center cursor-pointer text-violet-600 focus:text-violet-600">
                      <PenLine className="mr-2 h-4 w-4" />
                      <span>创作空间</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive cursor-pointer" data-testid="btn-logout">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>退出登录</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="default"
              size="sm"
              className="gap-2"
              onClick={() => showLoginModal()}
            >
              <LogIn className="h-4 w-4" />
              登录
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
