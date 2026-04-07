import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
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

function ProtectedRoute({ component: Component, adminOnly = false }: { component: React.ComponentType, adminOnly?: boolean }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;
  
  if (!user) return <Redirect to="/login" />;
  
  if (adminOnly && user.role !== "admin") return <Redirect to="/home" />;
  
  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function Router() {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return null;

  return (
    <Switch>
      <Route path="/">
        {user ? <Redirect to="/home" /> : <Redirect to="/login" />}
      </Route>
      <Route path="/login" component={LoginPage} />
      <Route path="/home">
        <ProtectedRoute component={HomePage} />
      </Route>
      <Route path="/courses">
        <ProtectedRoute component={CourseListPage} />
      </Route>
      <Route path="/courses/:id">
        <ProtectedRoute component={CourseDetailPage} />
      </Route>
      <Route path="/series">
        <ProtectedRoute component={SeriesListPage} />
      </Route>
      <Route path="/series/:id">
        <ProtectedRoute component={SeriesDetailPage} />
      </Route>
      <Route path="/my-learning">
        <ProtectedRoute component={MyLearningPage} />
      </Route>
      <Route path="/profile">
        <ProtectedRoute component={ProfilePage} />
      </Route>
      <Route path="/admin">
        <ProtectedRoute component={AdminPage} adminOnly />
      </Route>
      <Route>
        <Layout><NotFound /></Layout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
