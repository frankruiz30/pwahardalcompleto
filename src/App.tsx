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
import EmployeeTasks from "./pages/employee/Tasks";
import EmployeeProjects from "./pages/employee/Projects";
import AdminProjects from "./pages/admin/Projects";
import AdminUsers from "./pages/admin/Users";
import AdminServices from "./pages/admin/Services";
import AdminQuotes from "./pages/admin/Quotes";
import AdminReports from "./pages/admin/Reports";
import AdminTasks from "./pages/admin/Tasks";
import AdminFeedback from "./pages/admin/Feedback";
import Profile from "./pages/Profile";
import Chat from "./pages/Chat";
import NotFound from "./pages/NotFound";

import ForgotPassword from './pages/ForgotPassword';  // Importa el nuevo componente

import ResetPassword from './pages/ResetPassword'; // Importa el componente
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="system" storageKey="hardal-ui-theme">
      <BrowserRouter>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/admin-login" element={<AdminLoginPage />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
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
              <Route path="/employee/tasks" element={
                <ProtectedRoute allowedRoles={['employee']}>
                  <DashboardLayout>
                    <EmployeeTasks />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              <Route path="/employee/projects" element={
                <ProtectedRoute allowedRoles={['employee']}>
                  <DashboardLayout>
                    <EmployeeProjects />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              <Route path="/admin/projects" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <AdminProjects />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              <Route path="/admin/users" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <AdminUsers />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              <Route path="/admin/services" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <AdminServices />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              <Route path="/admin/quotes" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <AdminQuotes />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              <Route path="/admin/reports" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <AdminReports />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              <Route path="/admin/tasks" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <AdminTasks />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              <Route path="/admin/feedback" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <AdminFeedback />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <Profile />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              <Route path="/chat" element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <Chat />
                  </DashboardLayout>
                </ProtectedRoute>
              } />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </TooltipProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
