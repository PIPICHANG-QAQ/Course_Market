import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import {
  login as apiLogin,
  logout as apiLogout,
  getMe,
} from "@workspace/api-client-react";
import type { UserResponse } from "@workspace/api-client-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, LogIn } from "lucide-react";

interface AuthContextType {
  user: UserResponse | null;
  login: (email: string, pass: string) => Promise<UserResponse | null>;
  logout: () => void;
  isLoading: boolean;
  requireLogin: (message?: string) => Promise<boolean>;
  showLoginModal: (message?: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [modalEmail, setModalEmail] = useState("");
  const [modalPassword, setModalPassword] = useState("");
  const [modalError, setModalError] = useState("");
  const [modalLoading, setModalLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resolveRef, setResolveRef] = useState<((v: boolean) => void) | null>(null);

  useEffect(() => {
    getMe()
      .then(u => setUser(u))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (email: string, pass: string) => {
    try {
      const u = await apiLogin({ email, password: pass });
      setUser(u);
      return u;
    } catch {
      return null;
    }
  };

  const logout = async () => {
    try {
      await apiLogout();
    } catch {}
    setUser(null);
  };

  const showLoginModal = useCallback((message?: string) => {
    if (user) return;
    setModalMessage(message ?? "请登录后继续操作");
    setModalEmail("");
    setModalPassword("");
    setModalError("");
    setModalLoading(false);
    setShowPassword(false);
    setModalOpen(true);
  }, [user]);

  const requireLogin = useCallback((message?: string): Promise<boolean> => {
    if (user) return Promise.resolve(true);
    return new Promise<boolean>((resolve) => {
      setModalMessage(message ?? "请登录后继续操作");
      setModalEmail("");
      setModalPassword("");
      setModalError("");
      setModalLoading(false);
      setShowPassword(false);
      setResolveRef(() => resolve);
      setModalOpen(true);
    });
  }, [user]);

  const handleModalLogin = async () => {
    if (!modalEmail.trim() || !modalPassword.trim()) {
      setModalError("请填写邮箱和密码");
      return;
    }
    setModalLoading(true);
    setModalError("");
    try {
      const u = await apiLogin({ email: modalEmail, password: modalPassword });
      setUser(u);
      setModalOpen(false);
      resolveRef?.(true);
      setResolveRef(null);
    } catch {
      setModalError("登录失败，请检查邮箱和密码");
    } finally {
      setModalLoading(false);
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    resolveRef?.(false);
    setResolveRef(null);
  };

  const quickFill = (email: string) => {
    setModalEmail(email);
    setModalPassword("123456");
    setModalError("");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading, requireLogin, showLoginModal }}>
      {children}
      <Dialog open={modalOpen} onOpenChange={(open) => { if (!open) handleModalClose(); }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LogIn className="h-5 w-5 text-blue-500" />
              登录
            </DialogTitle>
            <DialogDescription>{modalMessage}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>邮箱地址</Label>
              <Input
                type="email"
                placeholder="请输入邮箱"
                value={modalEmail}
                onChange={e => { setModalEmail(e.target.value); setModalError(""); }}
                onKeyDown={e => e.key === "Enter" && handleModalLogin()}
              />
            </div>
            <div className="space-y-1.5">
              <Label>密码</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="请输入密码"
                  value={modalPassword}
                  onChange={e => { setModalPassword(e.target.value); setModalError(""); }}
                  onKeyDown={e => e.key === "Enter" && handleModalLogin()}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            {modalError && (
              <p className="text-sm text-red-500">{modalError}</p>
            )}
            <Button className="w-full" onClick={handleModalLogin} disabled={modalLoading}>
              {modalLoading ? "登录中…" : "登录"}
            </Button>
            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs text-center text-slate-400 mb-2">演示账号快速填充</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => quickFill("teacher@edu.cn")}>
                  教师账号
                </Button>
                <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => quickFill("creator@edu.cn")}>
                  创作者账号
                </Button>
                <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => quickFill("admin@edu.cn")}>
                  管理员
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
