import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Calculator, Plus, DollarSign, Star } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

interface Quote {
  id: string;
  description: string;
  status: string;
  total_amount: number;
  created_at: string;
  service_id: string;
  services: {
    name: string;
    category: string;
  };
}

interface Service {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
}

const quoteSchema = z.object({
  service_id: z.string().min(1, 'Selecciona un servicio'),
  description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres'),
});

export default function ClientQuotes() {
  const { profile } = useAuth();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof quoteSchema>>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      service_id: '',
      description: '',
    },
  });

  useEffect(() => {
    if (profile?.id) {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    try {
      const [quotesResponse, servicesResponse] = await Promise.all([
        supabase
          .from('quotes')
          .select(`
            *,
            services (
              name,
              category
            )
          `)
          .eq('client_id', profile?.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('services')
          .select('*')
          .eq('is_active', true)
          .order('name')
      ]);

      if (quotesResponse.error) throw quotesResponse.error;
      if (servicesResponse.error) throw servicesResponse.error;

      setQuotes(quotesResponse.data || []);
      setServices(servicesResponse.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar los datos",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (values: z.infer<typeof quoteSchema>) => {
    setCreating(true);
    try {
      const selectedService = services.find(s => s.id === values.service_id);
      
      const { error } = await supabase
        .from('quotes')
        .insert({
          service_id: values.service_id,
          client_id: profile?.id,
          description: values.description,
          total_amount: selectedService?.price || 0,
          status: 'pending'
        });

      if (error) throw error;

      toast({
        title: "¡Cotización creada!",
        description: "Tu solicitud ha sido enviada exitosamente",
      });

      setDialogOpen(false);
      form.reset();
      fetchData();
    } catch (error) {
      console.error('Error creating quote:', error);
      toast({
        title: "Error",
        description: "No se pudo crear la cotización",
        variant: "destructive"
      });
    } finally {
      setCreating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Mis Cotizaciones</h1>
          <p className="text-muted-foreground">
            Gestiona tus solicitudes de cotización
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Cotización
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Solicitar Cotización</DialogTitle>
              <DialogDescription>
                Completa los detalles para solicitar una nueva cotización
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="service_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Servicio</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un servicio" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {services.map((service) => (
                            <SelectItem key={service.id} value={service.id}>
                              <div className="flex items-center justify-between w-full">
                                <span>{service.name}</span>
                                <span className="text-sm text-muted-foreground ml-2">
                                  {formatCurrency(service.price)}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descripción del Proyecto</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe tu proyecto en detalle..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={creating}>
                    {creating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Solicitar Cotización
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {quotes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Calculator className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No tienes cotizaciones</h3>
            <p className="text-muted-foreground text-center mb-4">
              Comienza solicitando tu primera cotización para alguno de nuestros servicios.
            </p>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Solicitar Cotización
                </Button>
              </DialogTrigger>
            </Dialog>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quotes.map((quote) => (
            <Card key={quote.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Star className="h-4 w-4" />
                    {quote.services.name}
                  </CardTitle>
                  <Badge className={getStatusColor(quote.status)}>
                    {quote.status === 'approved' && 'Aprobada'}
                    {quote.status === 'pending' && 'Pendiente'}
                    {quote.status === 'rejected' && 'Rechazada'}
                    {!['approved', 'pending', 'rejected'].includes(quote.status) && quote.status}
                  </Badge>
                </div>
                <CardDescription>
                  {quote.services.category}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium text-lg">
                    {formatCurrency(quote.total_amount)}
                  </span>
                </div>
                
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {quote.description}
                </p>
                
                <p className="text-xs text-muted-foreground">
                  Solicitada el {formatDate(quote.created_at)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}