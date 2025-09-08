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
import { Switch } from '@/components/ui/switch';
import { Loader2, MessageSquare, Plus, Star, FolderOpen, ThumbsUp } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

interface Feedback {
  id: string;
  comment: string;
  rating: number;
  is_public: boolean;
  created_at: string;
  project_id: string | null;
  projects?: {
    name: string;
  } | null;
}

interface Project {
  id: string;
  name: string;
}

const feedbackSchema = z.object({
  project_id: z.string().optional(),
  rating: z.string().min(1, 'Selecciona una calificación'),
  comment: z.string().min(10, 'El comentario debe tener al menos 10 caracteres'),
  is_public: z.boolean().default(false),
});

export default function ClientFeedback() {
  const { profile } = useAuth();
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof feedbackSchema>>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      project_id: 'general',
      rating: '',
      comment: '',
      is_public: false,
    },
  });

  useEffect(() => {
    if (profile?.id) {
      fetchData();
    }
  }, [profile]);

  const fetchData = async () => {
    try {
      const [feedbackResponse, projectsResponse] = await Promise.all([
        supabase
          .from('feedback')
          .select(`
            *,
            projects (
              name
            )
          `)
          .eq('client_id', profile?.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('projects')
          .select('id, name')
          .eq('client_id', profile?.id)
          .order('name')
      ]);

      if (feedbackResponse.error) throw feedbackResponse.error;
      if (projectsResponse.error) throw projectsResponse.error;

      setFeedback((feedbackResponse.data || []) as unknown as Feedback[]);
      setProjects(projectsResponse.data || []);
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

  const onSubmit = async (values: z.infer<typeof feedbackSchema>) => {
    setCreating(true);
    try {
      const { error } = await supabase
        .from('feedback')
        .insert({
          client_id: profile?.id,
          project_id: values.project_id === 'general' ? null : values.project_id || null,
          rating: parseInt(values.rating),
          comment: values.comment,
          is_public: values.is_public,
        });

      if (error) throw error;

      toast({
        title: "¡Feedback enviado!",
        description: "Gracias por tu retroalimentación",
      });

      setDialogOpen(false);
      form.reset();
      fetchData();
    } catch (error) {
      console.error('Error creating feedback:', error);
      toast({
        title: "Error",
        description: "No se pudo enviar el feedback",
        variant: "destructive"
      });
    } finally {
      setCreating(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES');
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
        }`}
      />
    ));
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
          <h1 className="text-3xl font-bold">Mi Feedback</h1>
          <p className="text-muted-foreground">
            Comparte tu experiencia y ayúdanos a mejorar
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Feedback
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Enviar Feedback</DialogTitle>
              <DialogDescription>
                Comparte tu experiencia con nuestros servicios
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="project_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Proyecto (Opcional)</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un proyecto" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="general">Feedback general</SelectItem>
                          {projects.map((project) => (
                            <SelectItem key={project.id} value={project.id}>
                              {project.name}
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
                  name="rating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Calificación</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona una calificación" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1">⭐ 1 - Muy malo</SelectItem>
                          <SelectItem value="2">⭐⭐ 2 - Malo</SelectItem>
                          <SelectItem value="3">⭐⭐⭐ 3 - Regular</SelectItem>
                          <SelectItem value="4">⭐⭐⭐⭐ 4 - Bueno</SelectItem>
                          <SelectItem value="5">⭐⭐⭐⭐⭐ 5 - Excelente</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="comment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Comentario</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Comparte tu experiencia..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="is_public"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          Hacer público
                        </FormLabel>
                        <p className="text-sm text-muted-foreground">
                          Permitir que otros vean este feedback
                        </p>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={creating}>
                    {creating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Enviar Feedback
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {feedback.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No tienes feedback</h3>
            <p className="text-muted-foreground text-center mb-4">
              Comparte tu experiencia para ayudarnos a mejorar nuestros servicios.
            </p>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Enviar Feedback
                </Button>
              </DialogTrigger>
            </Dialog>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {feedback.map((item) => (
            <Card key={item.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    {item.projects?.name || 'Feedback General'}
                  </CardTitle>
                  <div className="flex items-center gap-1">
                    {renderStars(item.rating)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {item.projects && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <FolderOpen className="h-3 w-3" />
                      Proyecto
                    </Badge>
                  )}
                  {item.is_public && (
                    <Badge variant="outline" className="flex items-center gap-1">
                      <ThumbsUp className="h-3 w-3" />
                      Público
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm line-clamp-4">
                  {item.comment}
                </p>
                
                <p className="text-xs text-muted-foreground">
                  Enviado el {formatDate(item.created_at)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}