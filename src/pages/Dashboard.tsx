import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LayoutDashboard, Users, FolderOpen, CheckSquare, Star, Calculator } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export default function Dashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    projects: 0,
    tasks: 0,
    services: 0,
    quotes: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      const [projectsRes, tasksRes, servicesRes, quotesRes] = await Promise.all([
        supabase.from('projects').select('id', { count: 'exact' }),
        supabase.from('tasks').select('id', { count: 'exact' }),
        supabase.from('services').select('id', { count: 'exact' }),
        supabase.from('quotes').select('id', { count: 'exact' })
      ]);

      setStats({
        projects: projectsRes.count || 0,
        tasks: tasksRes.count || 0,
        services: servicesRes.count || 0,
        quotes: quotesRes.count || 0
      });
    };

    const fetchRecentActivity = async () => {
      const activities = [];
      
      const { data: projects } = await supabase
        .from('projects')
        .select('name, updated_at')
        .order('updated_at', { ascending: false })
        .limit(2);
      
      const { data: tasks } = await supabase
        .from('tasks')
        .select('title, created_at')
        .order('created_at', { ascending: false })
        .limit(2);
      
      const { data: quotes } = await supabase
        .from('quotes')
        .select('description, created_at')
        .order('created_at', { ascending: false })
        .limit(1);

      if (projects) {
        projects.forEach(project => {
          activities.push({
            type: 'project',
            message: `Proyecto "${project.name}" actualizado`,
            timestamp: project.updated_at,
            color: 'bg-green-500'
          });
        });
      }

      if (tasks) {
        tasks.forEach(task => {
          activities.push({
            type: 'task',
            message: `Nueva tarea asignada: "${task.title}"`,
            timestamp: task.created_at,
            color: 'bg-blue-500'
          });
        });
      }

      if (quotes) {
        quotes.forEach(quote => {
          activities.push({
            type: 'quote',
            message: `Cotización "${quote.description}" enviada`,
            timestamp: quote.created_at,
            color: 'bg-orange-500'
          });
        });
      }

      activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setRecentActivity(activities.slice(0, 3));
    };

    fetchStats();
    fetchRecentActivity();
  }, []);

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
    { title: 'Proyectos', value: stats.projects.toString(), icon: FolderOpen, color: 'text-blue-600' },
    { title: 'Tareas', value: stats.tasks.toString(), icon: CheckSquare, color: 'text-green-600' },
    { title: 'Servicios', value: stats.services.toString(), icon: Star, color: 'text-purple-600' },
    { title: 'Cotizaciones', value: stats.quotes.toString(), icon: Calculator, color: 'text-orange-600' },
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
            {recentActivity.length > 0 ? (
              recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center space-x-4">
                  <div className={`w-2 h-2 ${activity.color} rounded-full`}></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(activity.timestamp).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No hay actividad reciente
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}