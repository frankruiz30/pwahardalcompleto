import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, MessageSquare, Star, User, Calendar, Eye, EyeOff } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface Feedback {
  id: string;
  comment: string;
  rating: number;
  is_public: boolean;
  created_at: string;
  project_id: string;
  client_id: string;
  projects?: {
    name: string;
  };
  profiles?: {
    first_name: string;
    last_name: string;
    email: string;
  };
}

export default function AdminFeedback() {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchFeedback();
  }, []);

  const fetchFeedback = async () => {
    try {
      const { data, error } = await supabase
        .from('feedback')
        .select(`
          *,
          projects(name),
          profiles(first_name, last_name, email)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFeedback(data as Feedback[] || []);
    } catch (error) {
      console.error('Error fetching feedback:', error);
      toast({
        title: 'Error',
        description: 'No se pudo cargar el feedback',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const togglePublicVisibility = async (feedbackId: string, isPublic: boolean) => {
    setUpdatingId(feedbackId);
    try {
      const { error } = await supabase
        .from('feedback')
        .update({ is_public: isPublic } as any)
        .eq('id', feedbackId);

      if (error) throw error;

      setFeedback(feedback.map(item => 
        item.id === feedbackId ? { ...item, is_public: isPublic } : item
      ));

      toast({
        title: 'Visibilidad actualizada',
        description: `El feedback ahora es ${isPublic ? 'público' : 'privado'}`,
      });
    } catch (error) {
      console.error('Error updating feedback visibility:', error);
      toast({
        title: 'Error',
        description: 'No se pudo actualizar la visibilidad',
        variant: 'destructive',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-muted-foreground'
            }`}
          />
        ))}
      </div>
    );
  };

  const getAverageRating = () => {
    if (feedback.length === 0) return 0;
    const totalRating = feedback.reduce((sum, item) => sum + (item.rating || 0), 0);
    return (totalRating / feedback.length).toFixed(1);
  };

  const getPublicFeedbackCount = () => {
    return feedback.filter(item => item.is_public).length;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Gestión de Feedback</h1>
          <p className="text-muted-foreground">
            Administra y modera los comentarios de los clientes
          </p>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Feedback</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{feedback.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Promedio Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getAverageRating()}/5</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Feedback Público</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getPublicFeedbackCount()}</div>
          </CardContent>
        </Card>
      </div>

      {feedback.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No hay feedback registrado</h3>
            <p className="text-muted-foreground text-center">
              Los comentarios de los clientes aparecerán aquí cuando sean enviados.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {feedback.map((item) => (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-semibold">
                        {item.profiles?.first_name && item.profiles?.last_name
                          ? `${item.profiles.first_name} ${item.profiles.last_name}`
                          : item.profiles?.email || 'Cliente anónimo'}
                      </span>
                      {item.rating && renderStars(item.rating)}
                    </div>
                    <CardDescription className="flex items-center gap-2">
                      {item.projects && (
                        <>
                          Proyecto: {item.projects.name}
                          <span className="text-muted-foreground">•</span>
                        </>
                      )}
                      <Calendar className="h-3 w-3" />
                      {format(new Date(item.created_at), 'dd/MM/yyyy HH:mm', { locale: es })}
                    </CardDescription>
                    <div className="flex gap-2">
                      <Badge variant={item.is_public ? 'default' : 'secondary'}>
                        {item.is_public ? 'Público' : 'Privado'}
                      </Badge>
                      {item.rating && (
                        <Badge variant="outline">
                          {item.rating}/5 estrellas
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Label htmlFor={`public-${item.id}`} className="text-sm">
                      {item.is_public ? (
                        <Eye className="h-4 w-4" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </Label>
                    <Switch
                      id={`public-${item.id}`}
                      checked={item.is_public}
                      onCheckedChange={(checked) => togglePublicVisibility(item.id, checked)}
                      disabled={updatingId === item.id}
                    />
                    {updatingId === item.id && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                  </div>
                </div>
              </CardHeader>
              
              {item.comment && (
                <CardContent>
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">Comentario:</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      "{item.comment}"
                    </p>
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}