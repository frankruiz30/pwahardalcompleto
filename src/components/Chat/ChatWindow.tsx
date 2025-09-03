import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Send, Paperclip, Smile, Image, FileText, Download, Check, CheckCheck } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Message, Conversation } from '@/hooks/useChat';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { EmojiPicker } from './EmojiPicker';
import { FileUpload } from './FileUpload';

interface ChatWindowProps {
  conversation: Conversation | null;
  messages: Message[];
  onSendMessage: (content: string, messageType?: 'text' | 'file' | 'image', fileUrl?: string, fileName?: string) => void;
  loading: boolean;
}

export function ChatWindow({ conversation, messages, onSendMessage, loading }: ChatWindowProps) {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [newMessage, setNewMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSendMessage = () => {
    if (newMessage.trim() && conversation) {
      onSendMessage(newMessage.trim());
      setNewMessage('');
      setShowEmojiPicker(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!conversation) return;

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `chat-files/${conversation.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('chat-files')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('chat-files')
        .getPublicUrl(filePath);

      const messageType = file.type.startsWith('image/') ? 'image' : 'file';
      onSendMessage(file.name, messageType, data.publicUrl, file.name);
      
      toast({
        title: "Archivo enviado",
        description: "El archivo se ha enviado correctamente",
      });
    } catch (error) {
      console.error('Error uploading file:', error);
      toast({
        title: "Error",
        description: "No se pudo subir el archivo",
        variant: "destructive",
      });
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    setNewMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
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
          <Avatar className="w-10 h-10">
            {otherParticipants?.[0]?.user?.avatar_url && (
              <AvatarImage src={otherParticipants[0].user.avatar_url} alt="Avatar" />
            )}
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
                      {message.sender?.avatar_url && (
                        <AvatarImage src={message.sender.avatar_url} alt="Avatar" />
                      )}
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
                       {message.message_type === 'image' && message.file_url && (
                         <div className="mb-2">
                           <img 
                             src={message.file_url} 
                             alt={message.file_name || 'Imagen'}
                             className="max-w-full h-auto rounded"
                             style={{ maxHeight: '200px' }}
                           />
                         </div>
                       )}
                       {message.message_type === 'file' && message.file_url && (
                         <div className="flex items-center gap-2 mb-2 p-2 bg-background/10 rounded">
                           <FileText className="h-4 w-4" />
                           <span className="text-sm">{message.file_name}</span>
                           <Button 
                             size="sm" 
                             variant="ghost" 
                             onClick={() => window.open(message.file_url, '_blank')}
                           >
                             <Download className="h-3 w-3" />
                           </Button>
                         </div>
                       )}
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
                       {isOwn && (
                         <div className="flex items-center">
                           <Check className="h-3 w-3 text-muted-foreground" />
                         </div>
                       )}
                     </div>
                  </div>

                  {isOwn && (
                    <Avatar className="w-8 h-8">
                      {profile?.avatar_url && (
                        <AvatarImage src={profile.avatar_url} alt="Avatar" />
                      )}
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
        <div className="space-y-2 w-full">
          {showEmojiPicker && (
            <EmojiPicker onEmojiSelect={handleEmojiSelect} />
          )}
          
          {showFileUpload && (
            <FileUpload 
              onFileUpload={handleFileUpload} 
              onClose={() => setShowFileUpload(false)} 
            />
          )}
          
          <div className="flex gap-2 w-full">
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
              }}
              className="hidden"
              accept="image/*,.pdf,.doc,.docx,.txt"
            />
            
            <Button 
              variant="outline" 
              size="icon" 
              className="shrink-0"
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip className="h-4 w-4" />
            </Button>
            
            <Button 
              variant="outline" 
              size="icon" 
              className="shrink-0"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              <Smile className="h-4 w-4" />
            </Button>
            
            <Textarea
              placeholder="Escribe tu mensaje..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              className="flex-1 min-h-[40px] max-h-[120px] resize-none"
              rows={1}
            />
            
            <Button 
              onClick={handleSendMessage} 
              disabled={!newMessage.trim() || loading}
              size="icon"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}