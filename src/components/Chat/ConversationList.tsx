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
    <Card className="w-80 h-[600px] flex flex-col bg-white border-0 shadow-sm">
      <CardHeader className="border-b bg-gray-50 py-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-800">Chats</CardTitle>
          <Button onClick={onNewConversation} size="icon" variant="ghost" className="text-gray-600 hover:bg-gray-200">
            <Plus className="h-5 w-5" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-0 bg-white">
        <ScrollArea className="h-full">
          <div className="divide-y divide-gray-100">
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
                      px-4 py-3 cursor-pointer transition-colors hover:bg-gray-50
                      ${activeConversation === conversation.id 
                        ? 'bg-gray-100' 
                        : ''
                      }
                    `}
                  >
                     <div className="flex items-center gap-3">
                        <div className="relative">
                          <Avatar className="w-12 h-12 ring-2 ring-gray-200">
                            <AvatarImage 
                              src={otherParticipants?.[0]?.user?.avatar_url} 
                              alt={`${otherParticipants?.[0]?.user?.first_name || 'Usuario'} Avatar`}
                              className="object-cover"
                            />
                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-medium">
                              {otherParticipants?.[0]?.user?.first_name?.[0] || 'U'}
                            </AvatarFallback>
                          </Avatar>
                         {/* Indicador de mensajes no leídos */}
                         <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                           <span className="text-white text-xs font-bold">2</span>
                         </div>
                       </div>
                       
                       <div className="flex-1 min-w-0">
                         <div className="flex items-center justify-between mb-1">
                           <h4 className="font-semibold text-gray-900 truncate">
                             {conversation.title || 
                               otherParticipants?.map(p => 
                                 `${p.user?.first_name || ''} ${p.user?.last_name || ''}`.trim()
                               ).join(', ') || 'Conversación'}
                           </h4>
                           {conversation.last_message_at && (
                             <span className="text-xs text-gray-500 ml-2 whitespace-nowrap">
                               {new Date(conversation.last_message_at).toLocaleTimeString('es-ES', {
                                 hour: '2-digit',
                                 minute: '2-digit'
                               })}
                             </span>
                           )}
                         </div>
                         
                         {conversation.last_message && (
                           <p className="text-sm text-gray-600 truncate">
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