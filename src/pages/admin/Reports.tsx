import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Users, Package, FileText, DollarSign, TrendingUp, Calendar } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface ReportData {
  totalUsers: number;
  totalClients: number;
  totalEmployees: number;
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalServices: number;
  activeServices: number;
  totalQuotes: number;
  pendingQuotes: number;
  approvedQuotes: number;
  totalRevenue: number;
  monthlyProjects: Array<{ month: string; count: number }>;
  servicesByCategory: Array<{ category: string; count: number }>;
  projectsByStatus: Array<{ status: string; count: number; color: string }>;
  recentActivity: Array<{ type: string; description: string; date: string }>;
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))'];

export default function AdminReports() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      // Fetch all data in parallel
      const [
        { data: users },
        { data: projects },
        { data: services },
        { data: quotes }
      ] = await Promise.all([
        supabase.from('profiles').select('role, created_at'),
        supabase.from('projects').select('status, created_at, budget'),
        supabase.from('services').select('category, is_active'),
        supabase.from('quotes').select('status, total_amount, created_at')
      ]);

      // Process users data
      const totalUsers = users?.length || 0;
      const totalClients = users?.filter(u => u.role === 'client').length || 0;
      const totalEmployees = users?.filter(u => u.role === 'employee').length || 0;

      // Process projects data
      const totalProjects = projects?.length || 0;
      const activeProjects = projects?.filter(p => p.status === 'in_progress').length || 0;
      const completedProjects = projects?.filter(p => p.status === 'completed').length || 0;

      // Process services data
      const totalServices = services?.length || 0;
      const activeServices = services?.filter(s => s.is_active).length || 0;

      // Process quotes data
      const totalQuotes = quotes?.length || 0;
      const pendingQuotes = quotes?.filter(q => q.status === 'pending').length || 0;
      const approvedQuotes = quotes?.filter(q => q.status === 'approved').length || 0;
      const totalRevenue = quotes?.filter(q => q.status === 'approved').reduce((acc, q) => acc + (q.total_amount || 0), 0) || 0;

      // Process monthly projects data
      const monthlyProjects = generateMonthlyData(projects || []);

      // Process services by category
      const categoryCount: { [key: string]: number } = {};
      services?.forEach(service => {
        const category = service.category || 'Sin categoría';
        categoryCount[category] = (categoryCount[category] || 0) + 1;
      });
      const servicesByCategory = Object.entries(categoryCount).map(([category, count]) => ({
        category,
        count
      }));

      // Process projects by status
      const statusCount: { [key: string]: number } = {};
      projects?.forEach(project => {
        statusCount[project.status] = (statusCount[project.status] || 0) + 1;
      });
      const projectsByStatus = Object.entries(statusCount).map(([status, count], index) => ({
        status: getStatusLabel(status),
        count,
        color: COLORS[index % COLORS.length]
      }));

      // Generate recent activity
      const recentActivity = generateRecentActivity(projects || [], quotes || [], users || []);

      setData({
        totalUsers,
        totalClients,
        totalEmployees,
        totalProjects,
        activeProjects,
        completedProjects,
        totalServices,
        activeServices,
        totalQuotes,
        pendingQuotes,
        approvedQuotes,
        totalRevenue,
        monthlyProjects,
        servicesByCategory,
        projectsByStatus,
        recentActivity
      });

    } catch (error) {
      console.error('Error fetching report data:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar los datos del reporte",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const generateMonthlyData = (projects: any[]) => {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const monthlyCount = Array(12).fill(0);
    
    projects.forEach(project => {
      const month = new Date(project.created_at).getMonth();
      monthlyCount[month]++;
    });

    return months.map((month, index) => ({
      month,
      count: monthlyCount[index]
    }));
  };

  const generateRecentActivity = (projects: any[], quotes: any[], users: any[]) => {
    const activities = [];
    
    // Recent projects
    projects.slice(-5).forEach(project => {
      activities.push({
        type: 'project',
        description: `Nuevo proyecto creado: ${project.name || 'Sin nombre'}`,
        date: project.created_at
      });
    });

    // Recent quotes
    quotes.slice(-5).forEach(quote => {
      activities.push({
        type: 'quote',
        description: `Nueva cotización ${quote.status === 'approved' ? 'aprobada' : 'creada'}`,
        date: quote.created_at
      });
    });

    // Recent users
    users.slice(-5).forEach(user => {
      activities.push({
        type: 'user',
        description: `Nuevo usuario registrado: ${user.role}`,
        date: user.created_at
      });
    });

    return activities
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendiente';
      case 'in_progress': return 'En Progreso';
      case 'completed': return 'Completado';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">Cargando reportes...</div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reportes y Análisis</h1>
        <p className="text-muted-foreground">Vista general del rendimiento del sistema</p>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Usuarios</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              {data.totalClients} clientes, {data.totalEmployees} empleados
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Proyectos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalProjects}</div>
            <p className="text-xs text-muted-foreground">
              {data.activeProjects} activos, {data.completedProjects} completados
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cotizaciones</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalQuotes}</div>
            <p className="text-xs text-muted-foreground">
              {data.pendingQuotes} pendientes, {data.approvedQuotes} aprobadas
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${data.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              De cotizaciones aprobadas
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="charts" className="w-full">
        <TabsList>
          <TabsTrigger value="charts">Gráficos</TabsTrigger>
          <TabsTrigger value="activity">Actividad Reciente</TabsTrigger>
        </TabsList>
        
        <TabsContent value="charts" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Monthly Projects Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Proyectos por Mes</CardTitle>
                <CardDescription>Número de proyectos creados cada mes</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data.monthlyProjects}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(var(--primary))" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Projects by Status */}
            <Card>
              <CardHeader>
                <CardTitle>Proyectos por Estado</CardTitle>
                <CardDescription>Distribución del estado de los proyectos</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={data.projectsByStatus}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ status, count }) => `${status}: ${count}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {data.projectsByStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Services by Category */}
            <Card>
              <CardHeader>
                <CardTitle>Servicios por Categoría</CardTitle>
                <CardDescription>Distribución de servicios por categoría</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data.servicesByCategory} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="category" type="category" width={100} />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(var(--secondary))" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Summary Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Resumen Estadístico</CardTitle>
                <CardDescription>Métricas clave del sistema</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Servicios Activos</span>
                  <Badge variant="default">{data.activeServices}/{data.totalServices}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Tasa de Aprobación</span>
                  <Badge variant="outline">
                    {data.totalQuotes > 0 ? Math.round((data.approvedQuotes / data.totalQuotes) * 100) : 0}%
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Proyectos Completados</span>
                  <Badge variant="secondary">
                    {data.totalProjects > 0 ? Math.round((data.completedProjects / data.totalProjects) * 100) : 0}%
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Ingreso Promedio</span>
                  <Badge variant="outline">
                    ${data.approvedQuotes > 0 ? Math.round(data.totalRevenue / data.approvedQuotes).toLocaleString() : 0}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Actividad Reciente</CardTitle>
              <CardDescription>Últimas actividades en el sistema</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 rounded-lg border">
                    <div className="flex-shrink-0">
                      {activity.type === 'project' && <Package className="h-5 w-5 text-primary" />}
                      {activity.type === 'quote' && <FileText className="h-5 w-5 text-secondary" />}
                      {activity.type === 'user' && <Users className="h-5 w-5 text-accent" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(activity.date).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}