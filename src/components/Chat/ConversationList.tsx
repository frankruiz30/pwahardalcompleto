import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Conversation } from '@/hooks/useChat';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

interface ConversationListProps {
  conversations: Conversation[];
  activeConversation: string | null;
  onSelectConversation: (conversationId: string) => void;
  onNewConversation: () => void;
  unreadCounts?: Record<string, number>;
}

export function ConversationList({ 
  conversations, 
  activeConversation, 
  onSelectConversation, 
  onNewConversation,
  unreadCounts = {}
}: ConversationListProps) {
  const { profile } = useAuth();

  const getPublicAvatarUrl = (raw?: string | null) => {
    if (!raw) return undefined;
    return /^https?:\/\//i.test(raw)
      ? raw
      : supabase.storage.from('avatars').getPublicUrl(raw).data.publicUrl;
  };

  return (
    <Card className="w-80 h-[600px] flex flex-col border border-slate-200 dark:border-0 shadow-sm bg-white text-slate-900 dark:bg-slate-800 dark:text-white">
      <CardHeader className="border-b border-slate-200 dark:border-white/10 bg-transparent py-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-900 dark:text-white">Chats</CardTitle>
          <Button onClick={onNewConversation} size="icon" variant="ghost" className="text-slate-900 hover:bg-slate-100 dark:text-white dark:hover:bg-white/10">
            <Plus className="h-5 w-5" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-0 bg-transparent">
        <ScrollArea className="h-full">
          <div className="divide-y divide-slate-200 dark:divide-white/10">
            {conversations.length === 0 ? (
              <div className="text-center text-slate-600 dark:text-white/70 py-8">
                <p className="text-sm">No hay conversaciones</p>
                <p className="text-xs mt-1">Inicia una nueva conversación</p>
              </div>
            ) : (
              conversations.map((conversation) => {
                const otherParticipants = conversation.participants?.filter(
                  p => p.user_id !== profile?.id
                );
                const peerUser = otherParticipants?.[0]?.user;
                const displayName = (peerUser?.first_name || peerUser?.last_name)
                  ? `${peerUser?.first_name || ''} ${peerUser?.last_name || ''}`.trim()
                  : (conversation.title || 'Conversación');
                const displayAvatarUrl = getPublicAvatarUrl(peerUser?.avatar_url);
                
                return (
                  <div
                    key={conversation.id}
                    onClick={() => onSelectConversation(conversation.id)}
                    className={`
                      px-4 py-3 cursor-pointer transition-colors
                      dark:hover:bg-white/10 hover:bg-slate-100
                      ${activeConversation === conversation.id 
                        ? 'dark:bg-white/10 bg-slate-100' 
                        : ''
                      }
                    `}
                  >
                     <div className="flex items-center gap-3">
                        <div className="relative">
                          <Avatar className="w-12 h-12 ring-2 ring-slate-200 dark:ring-white/20">
                            <AvatarImage 
                              src={displayAvatarUrl}
                              alt={`${displayName || 'Usuario'} Avatar`}
                              className="object-cover"
                            />
                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-700 text-white font-medium">
                              {(displayName || 'U').charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                         {/* Indicador de mensajes no leídos (tiempo real) */}
                         {unreadCounts[conversation.id] ? (
                           <div className="absolute -top-1 -right-1 min-w-[20px] h-5 bg-green-500 rounded-full flex items-center justify-center px-1">
                             <span className="text-white text-xs font-bold">{unreadCounts[conversation.id]}</span>
                           </div>
                         ) : null}
                       </div>
                       
                       <div className="flex-1 min-w-0">
                         <div className="flex items-center justify-between mb-1">
                           <h4 className="font-semibold text-slate-900 dark:text-white truncate">
                             {conversation.title || displayName ||
                               otherParticipants?.map(p => 
                                 `${p.user?.first_name || ''} ${p.user?.last_name || ''}`.trim()
                               ).join(', ') || 'Conversación'}
                           </h4>
                           {conversation.last_message_at && (
                             <span className="text-xs text-slate-500 dark:text-white/60 ml-2 whitespace-nowrap">
                               {new Date(conversation.last_message_at).toLocaleTimeString('es-ES', {
                                 hour: '2-digit',
                                 minute: '2-digit'
                               })}
                             </span>
                           )}
                         </div>
                         
                         {conversation.last_message && (
                           <p className="text-sm text-slate-600 dark:text-white/70 truncate">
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