import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { Layout } from "@/components/layout/Layout";
import NotFound from "@/pages/not-found";

import LoginPage from "@/pages/login";
import HomePage from "@/pages/home";
import CourseListPage from "@/pages/courses/index";
import CourseDetailPage from "@/pages/courses/[id]";
import SeriesListPage from "@/pages/series/index";
import SeriesDetailPage from "@/pages/series/[id]";
import MyLearningPage from "@/pages/my-learning";
import ProfilePage from "@/pages/profile";
import AdminPage from "@/pages/admin";

const queryClient = new QueryClient();

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;

  if (!user) return <Navigate to="/login" replace />;

  if (adminOnly && user.role !== "admin") return <Navigate to="/home" replace />;

  return <Layout>{children}</Layout>;
}

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;

  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <BrowserRouter basename={base}>
      <Routes>
        <Route path="/" element={user ? <Navigate to="/home" replace /> : <Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/courses" element={<ProtectedRoute><CourseListPage /></ProtectedRoute>} />
        <Route path="/courses/:id" element={<ProtectedRoute><CourseDetailPage /></ProtectedRoute>} />
        <Route path="/series" element={<ProtectedRoute><SeriesListPage /></ProtectedRoute>} />
        <Route path="/series/:id" element={<ProtectedRoute><SeriesDetailPage /></ProtectedRoute>} />
        <Route path="/my-learning" element={<ProtectedRoute><MyLearningPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminPage /></ProtectedRoute>} />
        <Route path="*" element={<Layout><NotFound /></Layout>} />
      </Routes>
    </BrowserRouter>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Router />
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
