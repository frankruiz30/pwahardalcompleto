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



  
  const getPublicAvatarUrl = (raw?: string | null) => {
    if (!raw) return undefined;
    return /^https?:\/\//i.test(raw)
      ? raw
      : supabase.storage.from('avatars').getPublicUrl(raw).data.publicUrl;
  };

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
  const peer = otherParticipants?.[0];
  const peerFromMessages = messages.find(m => m.sender_id !== profile?.id)?.sender;
  const peerUser = peer?.user;
  const senderUser = peerFromMessages;
  const displayName = (peerUser?.first_name || peerUser?.last_name)
    ? `${peerUser?.first_name || ''} ${peerUser?.last_name || ''}`.trim()
    : (senderUser ? `${senderUser.first_name || ''} ${senderUser.last_name || ''}`.trim() : undefined);
  const displayAvatarUrl =
    getPublicAvatarUrl(peerUser?.avatar_url) ||
    getPublicAvatarUrl(senderUser?.avatar_url);

  return (
    <Card className="flex-1 flex flex-col h-[600px] border-0 shadow-sm">
      {/* Header estilo WhatsApp */}
      <CardHeader className="border-b bg-background py-3">
        <CardTitle className="flex items-center gap-3">
          <Avatar className="w-10 h-10 ring-2 ring-green-200">
            <AvatarImage 
              src={displayAvatarUrl} 
              alt={`${displayName || 'Usuario'} Avatar`}
              className="object-cover"
            />
            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-700 text-white font-medium">
              {(displayName || 'Usuario').charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="font-semibold text-foreground">
              {conversation.title || displayName ||
                otherParticipants?.map(p => 
                  `${p.user?.first_name || ''} ${p.user?.last_name || ''}`.trim()
                ).join(', ') || 'Conversación'}
            </h3>
            <p className="text-xs text-muted-foreground">en línea</p>
          </div>
        </CardTitle>
      </CardHeader>

      {/* Área de mensajes con fondo tipo WhatsApp */}
      <CardContent className="flex-1 p-0 bg-muted/30">
        <ScrollArea className="h-full p-4" ref={scrollAreaRef}>
          <div className="space-y-3">
            {messages.map((message) => {
              const isOwn = message.sender_id === profile?.id;
              return (
                <div
                  key={message.id}
                  className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  {/* Avatar solo para mensajes recibidos */}
                  {!isOwn && (
                    <Avatar className="w-8 h-8 mr-2 mt-1 ring-1 ring-gray-200">
                      <AvatarImage 
                        src={getPublicAvatarUrl(message.sender?.avatar_url)} 
                        alt={`${message.sender?.first_name || 'Usuario'} Avatar`}
                        className="object-cover"
                      />
                      <AvatarFallback className="text-xs bg-gradient-to-br from-blue-500 to-blue-700 text-white font-medium">
                        {message.sender?.first_name?.[0] || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  {/* Burbuja de mensaje */}
                  <div className={`max-w-[70%] ${isOwn ? '' : 'ml-0'}`}>
                    <div
                      className={`relative px-3 py-2 rounded-lg shadow-sm ${
                        isOwn
                          ? 'bg-green-500 text-white rounded-br-sm'
                          : 'bg-background text-foreground rounded-bl-sm border'
                      }`}
                    >
                      {/* Flecha de la burbuja */}
                      <div className={`absolute top-0 ${isOwn ? '-right-2' : '-left-2'}`}>
                        <div className={`w-0 h-0 ${
                          isOwn 
                            ? 'border-l-[12px] border-l-green-500 border-t-[12px] border-t-transparent' 
                            : 'border-r-[12px] border-r-background border-t-[12px] border-t-transparent'
                        }`}></div>
                      </div>

                      {/* Contenido del mensaje */}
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
                        <div className="flex items-center gap-2 mb-2 p-2 bg-black/10 rounded">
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
                      <p className="text-sm leading-relaxed">{message.content}</p>

                      {/* Hora y estado */}
                       <div className={`flex items-center justify-end gap-1 mt-1 ${
                        isOwn ? 'text-green-100' : 'text-muted-foreground'
                      }`}>
                        <span className="text-xs">
                          {new Date(message.created_at).toLocaleTimeString('es-ES', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                        {isOwn && (
                          <div className="flex">
                            <CheckCheck className="h-3 w-3 text-blue-300" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>

      {/* Barra de escritura estilo WhatsApp */}
      <CardFooter className="border-t bg-background p-3">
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
          
          <div className="flex items-center gap-2 w-full">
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
              variant="ghost" 
              size="icon" 
              className="shrink-0 text-muted-foreground hover:bg-muted rounded-full"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              <Smile className="h-5 w-5" />
            </Button>
            
            <Button 
              variant="ghost" 
              size="icon" 
              className="shrink-0 text-muted-foreground hover:bg-muted rounded-full"
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip className="h-5 w-5" />
            </Button>
            
            <div className="flex-1 relative">
              <Textarea
                placeholder="Escribe un mensaje"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="min-h-[40px] max-h-[120px] resize-none rounded-full border-border px-4 py-2 pr-12 focus:border-green-500 focus:ring-green-500"
                rows={1}
              />
              
              <Button 
                onClick={handleSendMessage} 
                disabled={!newMessage.trim() || loading}
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-green-500 hover:bg-green-600 text-white"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}