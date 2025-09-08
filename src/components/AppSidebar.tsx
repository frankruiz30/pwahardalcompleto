import { useLocation, NavLink } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  Users, 
  FolderOpen, 
  CheckSquare, 
  Star, 
  Settings, 
  LogOut,
  Calculator,
  MessageSquare,
  BarChart3,
  MessageCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";

const adminItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Empleados", url: "/admin/users", icon: Users },
  { title: "Proyectos", url: "/admin/projects", icon: FolderOpen },
  { title: "Tareas", url: "/admin/tasks", icon: CheckSquare },
  { title: "Servicios", url: "/admin/services", icon: Star },
  { title: "Cotizaciones", url: "/admin/quotes", icon: Calculator },
  { title: "Feedback", url: "/admin/feedback", icon: MessageSquare },
  { title: "Reportes", url: "/admin/reports", icon: BarChart3 },
  { title: "Chat", url: "/chat", icon: MessageCircle },
];

const clientItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Mis Proyectos", url: "/client/projects", icon: FolderOpen },
  { title: "Cotizaciones", url: "/client/quotes", icon: Calculator },
  { title: "Feedback", url: "/client/feedback", icon: MessageSquare },
  { title: "Chat", url: "/chat", icon: MessageCircle },
];

const employeeItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Mis Tareas", url: "/employee/tasks", icon: CheckSquare },
  { title: "Proyectos", url: "/employee/projects", icon: FolderOpen },
  { title: "Chat", url: "/chat", icon: MessageCircle },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const { profile, signOut } = useAuth();
  const location = useLocation();
  const currentPath = location.pathname;
  const collapsed = state === "collapsed";

  const getMenuItems = () => {
    switch (profile?.role) {
      case 'admin':
        return adminItems;
      case 'client':
        return clientItems;
      case 'employee':
        return employeeItems;
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();
  const isActive = (path: string) => currentPath === path;
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive ? "bg-primary text-primary-foreground" : "hover:bg-accent hover:text-accent-foreground";

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        {/* Header */}
        <div className="p-4 border-b">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg overflow-hidden">
              <img 
                src="/lovable-uploads/78fcb3b3-d429-4ac0-9dfa-ed5e91ed430b.png" 
                alt="HARDAL S.A." 
                className="w-full h-full object-contain"
              />
            </div>
            {!collapsed && (
              <div>
                <span className="text-lg font-bold">HARDAL S.A.</span>
                <p className="text-xs text-muted-foreground capitalize">
                  {profile?.role || 'Usuario'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Menu */}
        <SidebarGroup>
          <SidebarGroupLabel>
            {!collapsed && "Menú Principal"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} end className={getNavCls}>
                      <item.icon className={`h-4 w-4 ${collapsed ? 'mx-auto' : 'mr-2'}`} />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* User Profile Section */}
        {profile && (
          <SidebarGroup>
            <SidebarGroupLabel>
              {!collapsed && "Mi Cuenta"}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <NavLink to="/profile" className={getNavCls}>
                      <Settings className={`h-4 w-4 ${collapsed ? 'mx-auto' : 'mr-2'}`} />
                      {!collapsed && <span>Perfil</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Button 
                      variant="ghost" 
                      onClick={signOut}
                      className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <LogOut className={`h-4 w-4 ${collapsed ? 'mx-auto' : 'mr-2'}`} />
                      {!collapsed && <span>Cerrar Sesión</span>}
                    </Button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  );
}