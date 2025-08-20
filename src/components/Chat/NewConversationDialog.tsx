import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';

interface User {
  id: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  role: string;
}

interface NewConversationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateConversation: (participantIds: string[], title?: string) => void;
}

export function NewConversationDialog({ 
  open, 
  onOpenChange, 
  onCreateConversation 
}: NewConversationDialogProps) {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch available users based on current user role
  useEffect(() => {
    const fetchUsers = async () => {
      if (!profile || !open) return;

      try {
        let query = supabase.from('profiles').select('id, first_name, last_name, email, role');

        // Filter users based on current user role
        if (profile.role === 'client') {
          // Clients can only talk to employees and admins
          query = query.in('role', ['employee', 'admin']);
        } else if (profile.role === 'employee') {
          // Employees can talk to clients and admins
          query = query.in('role', ['client', 'admin']);
        } else if (profile.role === 'admin') {
          // Admins can talk to everyone
          query = query.neq('id', profile.id); // Exclude self
        }

        const { data, error } = await query;

        if (error) throw error;
        setAvailableUsers(data || []);
      } catch (error) {
        console.error('Error fetching users:', error);
        toast({
          title: "Error",
          description: "No se pudieron cargar los usuarios",
          variant: "destructive",
        });
      }
    };

    fetchUsers();
  }, [profile, open, toast]);

  const handleUserToggle = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreateConversation = async () => {
    if (selectedUsers.length === 0) {
      toast({
        title: "Error",
        description: "Selecciona al menos un usuario",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await onCreateConversation(selectedUsers, title.trim() || undefined);
      
      // Reset form
      setTitle('');
      setSelectedUsers([]);
      onOpenChange(false);
      
      toast({
        title: "Éxito",
        description: "Conversación creada correctamente",
      });
    } catch (error) {
      console.error('Error creating conversation:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nueva Conversación</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="title">Título (opcional)</Label>
            <Input
              id="title"
              placeholder="Nombre de la conversación"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <Label>Participantes</Label>
            <ScrollArea className="h-64 mt-2 border rounded-md">
              <div className="p-4 space-y-2">
                {availableUsers.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No hay usuarios disponibles
                  </p>
                ) : (
                  availableUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center space-x-3 p-2 rounded-lg hover:bg-muted/50"
                    >
                      <Checkbox
                        id={user.id}
                        checked={selectedUsers.includes(user.id)}
                        onCheckedChange={() => handleUserToggle(user.id)}
                      />
                      
                      <div className="flex items-center gap-3 flex-1">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="text-xs">
                            {user.first_name?.[0] || user.email?.[0] || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <p className="text-sm font-medium">
                            {user.first_name && user.last_name
                              ? `${user.first_name} ${user.last_name}`
                              : user.email}
                          </p>
                          <Badge variant="outline" className="text-xs">
                            {user.role === 'admin' && 'Administrador'}
                            {user.role === 'client' && 'Cliente'}
                            {user.role === 'employee' && 'Empleado'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button 
            onClick={handleCreateConversation}
            disabled={selectedUsers.length === 0 || loading}
          >
            {loading ? 'Creando...' : 'Crear Conversación'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}