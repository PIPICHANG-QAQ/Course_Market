import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { LearningProvider } from "@/contexts/LearningContext";
import { DictProvider } from "@/contexts/DictContext";
import { HomepageProvider } from "@/contexts/HomepageContext";
import { Layout } from "@/components/layout/Layout";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { CreatorLayout } from "@/components/layout/CreatorLayout";
import NotFound from "@/pages/not-found";

import PortalPage from "@/pages/portal";
import LoginPage from "@/pages/login";
import AdminLoginPage from "@/pages/admin-login";
import HomePage from "@/pages/home";
import CourseListPage from "@/pages/courses/index";
import CourseDetailPage from "@/pages/courses/[id]";
import SeriesListPage from "@/pages/series/index";
import SeriesDetailPage from "@/pages/series/[id]";
import MyLearningPage from "@/pages/my-learning";
import ProfilePage from "@/pages/profile";
import CertificatePage from "@/pages/certificate";
import CreatorCoursesListPage from "@/pages/creator-space";
import CreatorDashboardPage from "@/pages/creator/dashboard";
import AdminCourseEditorForCreator from "@/pages/admin/course-editor";

import AdminOverviewPage from "@/pages/admin/overview";
import AdminCoursesPage from "@/pages/admin/courses";
import AdminSeriesPage from "@/pages/admin/series";
import AdminUsersPage from "@/pages/admin/users";
import AdminOrganizationsPage from "@/pages/admin/organizations";
import AdminReportsPage from "@/pages/admin/reports";
import AdminDictionaryPage from "@/pages/admin/dictionary";
import AdminHomepagePage from "@/pages/admin/homepage";

import type { Course } from "@/data/mockData";
import { CreatorCoursesProvider, useCreatorCourses } from "@/contexts/CreatorCoursesContext";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;

  if (!user) return <Navigate to="/login" replace />;

  return <Layout>{children}</Layout>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;

  if (!user) return <Navigate to="/admin/login" replace />;

  if (user.role !== "admin") return <Navigate to="/home" replace />;

  return <AdminLayout>{children}</AdminLayout>;
}

function CreatorRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;

  if (!user) return <Navigate to="/login" replace />;

  if (user.role !== "creator") return <Navigate to="/home" replace />;

  return <CreatorLayout>{children}</CreatorLayout>;
}

function CreatorSpaceUploadPage() {
  const { courses, setCourses } = useCreatorCourses();
  const handleSave = (updated: Course) => {
    setCourses(prev => {
      const exists = prev.find(c => c.id === updated.id);
      return exists ? prev.map(c => c.id === updated.id ? updated : c) : [...prev, updated];
    });
  };
  return <AdminCourseEditorForCreator allCourses={courses} onSave={handleSave} basePath="/creator-space/courses" />;
}

function CreatorSpaceRoutes() {
  return (
    <CreatorCoursesProvider>
      <Routes>
        <Route path="courses/:id" element={<CreatorRoute><CreatorCoursesListPage /></CreatorRoute>} />
        <Route path="courses" element={<CreatorRoute><CreatorCoursesListPage /></CreatorRoute>} />
        <Route path="new" element={<CreatorRoute><CreatorSpaceUploadPage /></CreatorRoute>} />
        <Route path="" element={<CreatorRoute><CreatorDashboardPage /></CreatorRoute>} />
      </Routes>
    </CreatorCoursesProvider>
  );
}

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;

  const base = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <BrowserRouter basename={base}>
      <Routes>
        <Route path="/" element={
          user?.role === "admin" ? <Navigate to="/admin/overview" replace /> :
          user ? <Navigate to="/home" replace /> :
          <Navigate to="/portal" replace />
        } />
        <Route path="/portal" element={<PortalPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/courses" element={<ProtectedRoute><CourseListPage /></ProtectedRoute>} />
        <Route path="/courses/:id" element={<ProtectedRoute><CourseDetailPage /></ProtectedRoute>} />
        <Route path="/series" element={<ProtectedRoute><SeriesListPage /></ProtectedRoute>} />
        <Route path="/series/:id" element={<ProtectedRoute><SeriesDetailPage /></ProtectedRoute>} />
        <Route path="/my-learning" element={<ProtectedRoute><MyLearningPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/certificate/:id" element={<ProtectedRoute><CertificatePage /></ProtectedRoute>} />

        <Route path="/creator-space/*" element={<CreatorSpaceRoutes />} />

        <Route path="/admin" element={<Navigate to="/admin/overview" replace />} />
        <Route path="/admin/overview" element={<AdminRoute><AdminOverviewPage /></AdminRoute>} />
        <Route path="/admin/courses" element={<AdminRoute><AdminCoursesPage /></AdminRoute>} />
        <Route path="/admin/courses/:id" element={<AdminRoute><AdminCoursesPage /></AdminRoute>} />
        <Route path="/admin/series" element={<AdminRoute><AdminSeriesPage /></AdminRoute>} />
        <Route path="/admin/users" element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
        <Route path="/admin/organizations" element={<AdminRoute><AdminOrganizationsPage /></AdminRoute>} />
        <Route path="/admin/reports" element={<AdminRoute><AdminReportsPage /></AdminRoute>} />
        <Route path="/admin/dictionary" element={<AdminRoute><AdminDictionaryPage /></AdminRoute>} />
        <Route path="/admin/homepage" element={<AdminRoute><AdminHomepagePage /></AdminRoute>} />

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
          <DictProvider>
            <HomepageProvider>
              <LearningProvider>
                <Router />
                <Toaster />
              </LearningProvider>
            </HomepageProvider>
          </DictProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
