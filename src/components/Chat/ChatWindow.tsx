import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Send, Paperclip, Smile } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Message, Conversation } from '@/hooks/useChat';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

interface ChatWindowProps {
  conversation: Conversation | null;
  messages: Message[];
  onSendMessage: (content: string) => void;
  loading: boolean;
}

export function ChatWindow({ conversation, messages, onSendMessage, loading }: ChatWindowProps) {
  const { profile } = useAuth();
  const [newMessage, setNewMessage] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const handleSendMessage = () => {
    if (newMessage.trim() && conversation) {
      onSendMessage(newMessage.trim());
      setNewMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  if (!conversation) {
    return (
      <Card className="flex-1 flex items-center justify-center">
        <CardContent>
          <div className="text-center text-muted-foreground">
            <h3 className="text-lg font-semibold mb-2">Selecciona una conversación</h3>
            <p>Elige una conversación para comenzar a chatear</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const otherParticipants = conversation.participants?.filter(p => p.user_id !== profile?.id);

  return (
    <Card className="flex-1 flex flex-col h-[600px]">
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback>
              {otherParticipants?.[0]?.user?.first_name?.[0] || 'U'}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold">
              {conversation.title || 
                otherParticipants?.map(p => 
                  `${p.user?.first_name || ''} ${p.user?.last_name || ''}`.trim()
                ).join(', ') || 'Conversación'}
            </h3>
            <div className="flex gap-2">
              {otherParticipants?.map(p => (
                <Badge key={p.id} variant="secondary" className="text-xs">
                  {p.role === 'admin' && 'Administrador'}
                  {p.role === 'client' && 'Cliente'}
                  {p.role === 'employee' && 'Empleado'}
                </Badge>
              ))}
            </div>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full p-4" ref={scrollAreaRef}>
          <div className="space-y-4">
            {messages.map((message) => {
              const isOwn = message.sender_id === profile?.id;
              return (
                <div
                  key={message.id}
                  className={`flex gap-3 ${isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  {!isOwn && (
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="text-xs">
                        {message.sender?.first_name?.[0] || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  <div className={`max-w-[70%] ${isOwn ? 'order-first' : ''}`}>
                    <div
                      className={`rounded-lg px-3 py-2 ${
                        isOwn
                          ? 'bg-primary text-primary-foreground ml-auto'
                          : 'bg-muted'
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                    </div>
                    <div className={`flex items-center gap-2 mt-1 text-xs text-muted-foreground ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      {!isOwn && (
                        <span className="font-medium">
                          {message.sender?.first_name} {message.sender?.last_name}
                        </span>
                      )}
                      <span>
                        {formatDistanceToNow(new Date(message.created_at), {
                          addSuffix: true,
                          locale: es
                        })}
                      </span>
                    </div>
                  </div>

                  {isOwn && (
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="text-xs">
                        {profile?.first_name?.[0] || 'T'}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>

      <CardFooter className="border-t">
        <div className="flex gap-2 w-full">
          <Button variant="outline" size="icon" className="shrink-0">
            <Paperclip className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="shrink-0">
            <Smile className="h-4 w-4" />
          </Button>
          <Input
            placeholder="Escribe tu mensaje..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            className="flex-1"
          />
          <Button 
            onClick={handleSendMessage} 
            disabled={!newMessage.trim() || loading}
            size="icon"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}