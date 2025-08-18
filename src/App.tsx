import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ProtectedRoute } from "@/components/ui/protected-route";
import { DashboardLayout } from "@/components/DashboardLayout";
import Index from "./pages/Index";
import AuthPage from "./pages/AuthPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import Dashboard from "./pages/Dashboard";
import ClientProjects from "./pages/client/Projects";
import ClientQuotes from "./pages/client/Quotes";
import ClientFeedback from "./pages/client/Feedback";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="system" storageKey="hardal-ui-theme">
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/admin-login" element={<AdminLoginPage />} />
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <Dashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              <Route path="/client/projects" element={
                <ProtectedRoute allowedRoles={['client']}>
                  <DashboardLayout>
                    <ClientProjects />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              <Route path="/client/quotes" element={
                <ProtectedRoute allowedRoles={['client']}>
                  <DashboardLayout>
                    <ClientQuotes />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              <Route path="/client/feedback" element={
                <ProtectedRoute allowedRoles={['client']}>
                  <DashboardLayout>
                    <ClientFeedback />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
