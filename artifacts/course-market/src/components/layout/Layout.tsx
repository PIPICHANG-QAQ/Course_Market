import { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { useAuth } from "@/contexts/AuthContext";

export function Layout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      {user && <Navbar />}
      <main className="flex-1 flex flex-col">{children}</main>
      {user && <Footer />}
    </div>
  );
}
