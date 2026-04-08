import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import {
  login as apiLogin,
  logout as apiLogout,
  getMe,
} from "@workspace/api-client-react";
import type { UserResponse } from "@workspace/api-client-react";

interface AuthContextType {
  user: UserResponse | null;
  login: (email: string, pass: string) => Promise<UserResponse | null>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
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
