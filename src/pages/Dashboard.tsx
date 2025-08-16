import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LayoutDashboard, Users, FolderOpen, CheckSquare, Star, Calculator } from 'lucide-react';

export default function Dashboard() {
  const { profile } = useAuth();

  const getWelcomeMessage = () => {
    const name = profile?.first_name ? `, ${profile.first_name}` : '';
    switch (profile?.role) {
      case 'admin':
        return `¡Bienvenido${name}! Panel de administración de HARDAL S.A.`;
      case 'client':
        return `¡Bienvenido${name}! Gestiona tus proyectos y cotizaciones.`;
      case 'employee':
        return `¡Bienvenido${name}! Aquí tienes tus tareas asignadas.`;
      default:
        return '¡Bienvenido al dashboard!';
    }
  };

  const quickStats = [
    { title: 'Proyectos', value: '12', icon: FolderOpen, color: 'text-blue-600' },
    { title: 'Tareas', value: '8', icon: CheckSquare, color: 'text-green-600' },
    { title: 'Servicios', value: '4', icon: Star, color: 'text-purple-600' },
    { title: 'Cotizaciones', value: '6', icon: Calculator, color: 'text-orange-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary to-secondary rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">{getWelcomeMessage()}</h1>
        <p className="opacity-90">
          {profile?.role === 'admin' && 'Gestiona empleados, proyectos y servicios desde este panel.'}
          {profile?.role === 'client' && 'Revisa el estado de tus proyectos y crea nuevas cotizaciones.'}
          {profile?.role === 'employee' && 'Mantente al día con tus tareas y proyectos asignados.'}
        </p>
        <Badge variant="secondary" className="mt-4 capitalize">
          {profile?.role}
        </Badge>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickStats.map((stat, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                Total en el sistema
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Actividad Reciente</CardTitle>
          <CardDescription>
            Últimas actualizaciones en tus proyectos y tareas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Proyecto "App Móvil E-commerce" actualizado</p>
                <p className="text-xs text-muted-foreground">Hace 2 horas</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Nueva tarea asignada: "Diseño UI/UX"</p>
                <p className="text-xs text-muted-foreground">Hace 4 horas</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Cotización "Web Corporativa" enviada</p>
                <p className="text-xs text-muted-foreground">Hace 1 día</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}