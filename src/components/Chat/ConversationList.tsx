import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Conversation } from '@/hooks/useChat';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

interface ConversationListProps {
  conversations: Conversation[];
  activeConversation: string | null;
  onSelectConversation: (conversationId: string) => void;
  onNewConversation: () => void;
}

export function ConversationList({ 
  conversations, 
  activeConversation, 
  onSelectConversation, 
  onNewConversation 
}: ConversationListProps) {
  const { profile } = useAuth();

  return (
    <Card className="w-80 h-[600px] flex flex-col">
      <CardHeader className="border-b">
        <div className="flex items-center justify-between">
          <CardTitle>Conversaciones</CardTitle>
          <Button onClick={onNewConversation} size="icon" variant="outline">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full">
          <div className="p-4 space-y-2">
            {conversations.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <p className="text-sm">No hay conversaciones</p>
                <p className="text-xs mt-1">Inicia una nueva conversación</p>
              </div>
            ) : (
              conversations.map((conversation) => {
                const otherParticipants = conversation.participants?.filter(
                  p => p.user_id !== profile?.id
                );
                
                return (
                  <div
                    key={conversation.id}
                    onClick={() => onSelectConversation(conversation.id)}
                    className={`
                      p-3 rounded-lg cursor-pointer transition-colors
                      ${activeConversation === conversation.id 
                        ? 'bg-primary/10 border border-primary/20' 
                        : 'hover:bg-muted/50'
                      }
                    `}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="w-10 h-10">
                        {otherParticipants?.[0]?.user?.avatar_url && (
                          <AvatarImage src={otherParticipants[0].user.avatar_url} alt="Avatar" />
                        )}
                        <AvatarFallback>
                          {otherParticipants?.[0]?.user?.first_name?.[0] || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium text-sm truncate">
                            {conversation.title || 
                              otherParticipants?.map(p => 
                                `${p.user?.first_name || ''} ${p.user?.last_name || ''}`.trim()
                              ).join(', ') || 'Conversación'}
                          </h4>
                          {conversation.last_message_at && (
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(conversation.last_message_at), {
                                addSuffix: false,
                                locale: es
                              })}
                            </span>
                          )}
                        </div>
                        
                        <div className="flex flex-wrap gap-1 mb-2">
                          {otherParticipants?.map(p => (
                            <Badge key={p.id} variant="outline" className="text-xs">
                              {p.role === 'admin' && 'Admin'}
                              {p.role === 'client' && 'Cliente'}
                              {p.role === 'employee' && 'Empleado'}
                            </Badge>
                          ))}
                        </div>
                        
                        {conversation.last_message && (
                          <p className="text-xs text-muted-foreground truncate">
                            {conversation.last_message.content}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}