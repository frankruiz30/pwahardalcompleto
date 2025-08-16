import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAuth } from "@/hooks/useAuth";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { profile } = useAuth();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="h-14 border-b bg-background/80 backdrop-blur-sm flex items-center justify-between px-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <div>
                <h1 className="font-semibold">
                  {profile?.first_name && profile?.last_name
                    ? `Bienvenido, ${profile.first_name} ${profile.last_name}`
                    : 'Dashboard'
                  }
                </h1>
                <p className="text-xs text-muted-foreground capitalize">
                  {profile?.role === 'admin' && 'Administrador'}
                  {profile?.role === 'client' && 'Cliente'}
                  {profile?.role === 'employee' && 'Empleado'}
                </p>
              </div>
            </div>
            <ThemeToggle />
          </header>
          
          {/* Main Content */}
          <main className="flex-1 p-6 bg-muted/30">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}