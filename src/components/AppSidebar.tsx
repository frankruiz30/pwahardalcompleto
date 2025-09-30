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
  const baseNavCls = "group rounded-md px-2 py-2 transition-all duration-200 ease-out";
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? `${baseNavCls} dark:bg-slate-700 bg-slate-200 dark:text-white text-slate-900`
      : `${baseNavCls} dark:text-white text-slate-900 dark:hover:bg-slate-700 hover:bg-slate-100 hover:translate-x-1`;

  return (
    <Sidebar collapsible="icon" className="bg-white text-slate-900 border-r border-slate-200 dark:bg-slate-800 dark:text-white dark:border-r-0">
      <SidebarContent className="bg-white text-slate-900 dark:bg-slate-800 dark:text-white">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-700/60">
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
                <span className="text-lg font-bold text-slate-900 dark:text-white">HARDAL S.A.</span>
                <p className="text-xs text-slate-600 dark:text-white/70 capitalize">
                  {profile?.role || 'Usuario'}
                </p>
              </div>
            )}
          </div>
        </div>

{/* Menu */}
<SidebarGroup>
  <SidebarGroupLabel className="text-slate-700 dark:text-white/70">
    {!collapsed && "Menú Principal"}
  </SidebarGroupLabel>
  <SidebarGroupContent>
    <SidebarMenu>
      {menuItems.map((item) => (
        <SidebarMenuItem key={item.title}>
          <NavLink
            to={item.url}
            end
            className={({ isActive }) =>
              `
              w-full flex items-center rounded-md px-3 py-2 text-sm font-medium
              transition-all duration-200 ease-out hover:translate-x-1
              ${collapsed ? "justify-center" : "justify-start"}
              ${isActive
                ? "text-primary"
                : "text-slate-600 dark:text-slate-300"}
              hover:bg-slate-100 dark:hover:bg-slate-700/60
              `
            }
          >
            <item.icon
              className={`h-4 w-4 ${collapsed ? "mx-auto" : "mr-2"} transition-transform duration-200 group-hover:scale-110`}
            />
            {!collapsed && <span>{item.title}</span>}
          </NavLink>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  </SidebarGroupContent>
</SidebarGroup>

{/* User Profile Section */}
{profile && (
  <SidebarGroup>
    <SidebarGroupLabel className="text-slate-700 dark:text-white/70">
      {!collapsed && "Mi Cuenta"}
    </SidebarGroupLabel>
    <SidebarGroupContent>
      <SidebarMenu>
        <SidebarMenuItem>
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `
              w-full flex items-center rounded-md px-3 py-2 text-sm font-medium
              transition-all duration-200 ease-out hover:translate-x-1
              ${collapsed ? "justify-center" : "justify-start"}
              ${isActive
                ? "text-primary"
                : "text-slate-600 dark:text-slate-300"}
              hover:bg-slate-100 dark:hover:bg-slate-700/60
              `
            }
          >
            <Settings
              className={`h-4 w-4 ${collapsed ? "mx-auto" : "mr-2"} transition-transform duration-200 group-hover:scale-110`}
            />
            {!collapsed && <span>Perfil</span>}
          </NavLink>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroupContent>
  </SidebarGroup>
)}

{/* Logout Button */}
<SidebarGroup>
  <SidebarGroupContent>
    <SidebarMenu>
      <SidebarMenuItem>
        <Button
          variant="ghost"
          onClick={signOut}
          aria-label="Cerrar sesión"
          className="w-full justify-start text-destructive hover:text-destructive hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-all duration-200 ease-out hover:translate-x-1"
        >
          <LogOut
            className={`h-4 w-4 ${collapsed ? "mx-auto" : "mr-2"}`}
          />
          {!collapsed && <span>Cerrar Sesión</span>}
        </Button>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarGroupContent>
</SidebarGroup>

          
        
      </SidebarContent>
    </Sidebar>
  );
}