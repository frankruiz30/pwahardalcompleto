import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, MessageSquare, Star, User, Calendar, Eye, EyeOff, Search, Filter, Reply, Send, TrendingUp, BarChart3 } from 'lucide-react';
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
  admin_response?: string;
  responded_at?: string;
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
  const [filteredFeedback, setFilteredFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [responseText, setResponseText] = useState('');
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [responding, setResponding] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchFeedback();
  }, []);

  useEffect(() => {
    filterFeedback();
  }, [feedback, searchTerm, ratingFilter, statusFilter]);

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
      const feedbackData = data as Feedback[] || [];
      setFeedback(feedbackData);
      setFilteredFeedback(feedbackData);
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

  const filterFeedback = () => {
    let filtered = [...feedback];

    // Filter by search term
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(item => 
        item.comment?.toLowerCase().includes(search) ||
        item.profiles?.first_name?.toLowerCase().includes(search) ||
        item.profiles?.last_name?.toLowerCase().includes(search) ||
        item.projects?.name?.toLowerCase().includes(search)
      );
    }

    // Filter by rating
    if (ratingFilter !== 'all') {
      filtered = filtered.filter(item => item.rating === parseInt(ratingFilter));
    }

    // Filter by status
    if (statusFilter !== 'all') {
      if (statusFilter === 'public') {
        filtered = filtered.filter(item => item.is_public);
      } else if (statusFilter === 'private') {
        filtered = filtered.filter(item => !item.is_public);
      } else if (statusFilter === 'responded') {
        filtered = filtered.filter(item => item.admin_response);
      } else if (statusFilter === 'pending') {
        filtered = filtered.filter(item => !item.admin_response);
      }
    }

    setFilteredFeedback(filtered);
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

  const submitResponse = async (feedbackId: string) => {
    if (!responseText.trim()) return;
    
    setResponding(true);
    try {
      const { error } = await supabase
        .from('feedback')
        .update({ 
          admin_response: responseText,
          responded_at: new Date().toISOString()
        } as any)
        .eq('id', feedbackId);

      if (error) throw error;

      setFeedback(feedback.map(item => 
        item.id === feedbackId ? { 
          ...item, 
          admin_response: responseText,
          responded_at: new Date().toISOString()
        } : item
      ));

      setResponseText('');
      setRespondingId(null);

      toast({
        title: 'Respuesta enviada',
        description: 'Tu respuesta ha sido guardada correctamente',
      });
    } catch (error) {
      console.error('Error submitting response:', error);
      toast({
        title: 'Error',
        description: 'No se pudo enviar la respuesta',
        variant: 'destructive',
      });
    } finally {
      setResponding(false);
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

  const getResponsedCount = () => {
    return feedback.filter(item => item.admin_response).length;
  };

  const getRatingDistribution = () => {
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    feedback.forEach(item => {
      if (item.rating >= 1 && item.rating <= 5) {
        distribution[item.rating as keyof typeof distribution]++;
      }
    });
    return distribution;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const ratingDistribution = getRatingDistribution();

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
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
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
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Con Respuesta</CardTitle>
            <Reply className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getResponsedCount()}</div>
          </CardContent>
        </Card>
      </div>

      {/* Rating Distribution Chart */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Distribución de Calificaciones
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(ratingDistribution).reverse().map(([rating, count]) => (
              <div key={rating} className="flex items-center gap-4">
                <div className="flex items-center gap-1 w-20">
                  <span className="text-sm font-medium">{rating}</span>
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                </div>
                <div className="flex-1 bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary rounded-full h-2 transition-all duration-300"
                    style={{ 
                      width: feedback.length > 0 ? `${(count / feedback.length) * 100}%` : '0%' 
                    }}
                  />
                </div>
                <span className="text-sm text-muted-foreground w-8">{count}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar en comentarios..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={ratingFilter} onValueChange={setRatingFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por rating" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las calificaciones</SelectItem>
                <SelectItem value="5">⭐⭐⭐⭐⭐ 5 estrellas</SelectItem>
                <SelectItem value="4">⭐⭐⭐⭐ 4 estrellas</SelectItem>
                <SelectItem value="3">⭐⭐⭐ 3 estrellas</SelectItem>
                <SelectItem value="2">⭐⭐ 2 estrellas</SelectItem>
                <SelectItem value="1">⭐ 1 estrella</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="public">Público</SelectItem>
                <SelectItem value="private">Privado</SelectItem>
                <SelectItem value="responded">Con respuesta</SelectItem>
                <SelectItem value="pending">Sin respuesta</SelectItem>
              </SelectContent>
            </Select>
            <div className="text-sm text-muted-foreground flex items-center">
              Mostrando: {filteredFeedback.length} de {feedback.length}
            </div>
          </div>
        </CardContent>
      </Card>

      {filteredFeedback.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {feedback.length === 0 ? 'No hay feedback registrado' : 'No se encontraron resultados'}
            </h3>
            <p className="text-muted-foreground text-center">
              {feedback.length === 0 
                ? 'Los comentarios de los clientes aparecerán aquí cuando sean enviados.'
                : 'Intenta ajustar los filtros para encontrar el feedback que buscas.'
              }
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {filteredFeedback.map((item) => (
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
                      {item.admin_response && (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          Respondido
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
              
              <CardContent className="space-y-4">
                {item.comment && (
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">Comentario:</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed bg-muted/50 p-3 rounded-lg">
                      "{item.comment}"
                    </p>
                  </div>
                )}

                {/* Admin Response Section */}
                {item.admin_response ? (
                  <div className="space-y-2 border-t pt-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-sm flex items-center gap-2">
                        <Reply className="h-4 w-4" />
                        Respuesta del Administrador:
                      </h4>
                      {item.responded_at && (
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(item.responded_at), 'dd/MM/yyyy HH:mm', { locale: es })}
                        </span>
                      )}
                    </div>
                    <p className="text-sm bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg border-l-4 border-blue-500">
                      {item.admin_response}
                    </p>
                  </div>
                ) : (
                  <div className="border-t pt-4">
                    {respondingId === item.id ? (
                      <div className="space-y-3">
                        <Label className="text-sm font-semibold">Escribir respuesta:</Label>
                        <Textarea
                          placeholder="Escribe una respuesta al cliente..."
                          value={responseText}
                          onChange={(e) => setResponseText(e.target.value)}
                          rows={3}
                        />
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            onClick={() => submitResponse(item.id)}
                            disabled={responding || !responseText.trim()}
                          >
                            {responding ? (
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <Send className="h-4 w-4 mr-2" />
                            )}
                            Enviar Respuesta
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => {
                              setRespondingId(null);
                              setResponseText('');
                            }}
                          >
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => setRespondingId(item.id)}
                        className="flex items-center gap-2"
                      >
                        <Reply className="h-4 w-4" />
                        Responder
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}