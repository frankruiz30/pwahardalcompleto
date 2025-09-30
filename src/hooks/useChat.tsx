import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from '@/components/ui/use-toast';

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  message_type: 'text' | 'file' | 'image';
  file_url?: string;
  file_name?: string;
  created_at: string;
  sender?: {
    id: string;
    first_name?: string;
    last_name?: string;
    role: string;
    avatar_url?: string;
  };
}

export interface Conversation {
  id: string;
  title?: string;
  created_at: string;
  updated_at: string;
  last_message_at?: string;
  participants?: Array<{
    id: string;
    user_id: string;
    role: string;
    user?: {
      first_name?: string;
      last_name?: string;
      avatar_url?: string;
    };
  }>;
  last_message?: Message;
}

export function useChat() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});

  // Fetch conversations
  const fetchConversations = useCallback(async () => {
    if (!profile) return;

    try {
      // Get conversations where user is a participant
      const { data: conversationsData, error: convError } = await supabase
        .from('conversations')
        .select(`
          *,
          conversation_participants!inner (
            id,
            user_id,
            role
          )
        `)
        .eq('conversation_participants.user_id', profile.id)
        .order('last_message_at', { ascending: false });

      if (convError) throw convError;

      // Get all participants for these conversations
      const conversationIds = conversationsData?.map(c => c.id) || [];
      const { data: allParticipants } = await supabase
        .from('conversation_participants')
        .select('*')
        .in('conversation_id', conversationIds);

      // Fetch participant profiles explicitly (avoids relying on implicit FK joins)
      const userIds = Array.from(new Set((allParticipants || []).map(p => p.user_id)));
      const { data: participantProfiles } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, avatar_url')
        .in('id', userIds);

      const profilesMap = (participantProfiles || []).reduce((acc, prof) => {
        acc[prof.id] = prof;
        return acc;
      }, {} as Record<string, any>);

      // Group participants by conversation with attached profile
      const participantsByConv = allParticipants?.reduce((acc: Record<string, any[]>, p: any) => {
        if (!acc[p.conversation_id]) acc[p.conversation_id] = [];
        acc[p.conversation_id].push({
          id: p.id,
          user_id: p.user_id,
          role: p.role,
          user: profilesMap[p.user_id]
        });
        return acc;
      }, {} as Record<string, any[]>) || {};

      const formattedConversations = conversationsData?.map(conv => ({
        ...conv,
        participants: participantsByConv[conv.id] || []
      })) || [];

      setConversations(formattedConversations);
      // Initialize unread counts for new conversations
      setUnreadCounts(prev => {
        const next = { ...prev };
        conversationIds.forEach((id) => {
          if (next[id] === undefined) next[id] = 0;
        });
        return next;
      });
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar las conversaciones",
        variant: "destructive",
      });
    }
  }, [profile, toast]);

  // Fetch messages for a conversation
  const fetchMessages = useCallback(async (conversationId: string) => {
    setLoading(true);
    try {
      const { data: messagesData, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Fetch sender info separately to avoid complex joins
      const senderIds = [...new Set(messagesData?.map(msg => msg.sender_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, role, avatar_url')
        .in('id', senderIds);

      const profilesMap = profiles?.reduce((acc, profile) => {
        acc[profile.id] = profile;
        return acc;
      }, {} as Record<string, any>) || {};

      const formattedMessages: Message[] = messagesData?.map(msg => ({
        ...msg,
        message_type: msg.message_type as 'text' | 'file' | 'image',
        sender: profilesMap[msg.sender_id]
      })) || [];

      setMessages(formattedMessages);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: "Error",
        description: "No se pudieron cargar los mensajes",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Send message
  const sendMessage = useCallback(async (conversationId: string, content: string, messageType: 'text' | 'file' | 'image' = 'text', fileUrl?: string, fileName?: string) => {
    if (!profile) return;

    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: profile.id,
          content,
          message_type: messageType,
          file_url: fileUrl,
          file_name: fileName
        })
        .select()
        .single();

      if (error) throw error;

      // Update conversation's last_message_at
      await supabase
        .from('conversations')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', conversationId);

      return data;
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "No se pudo enviar el mensaje",
        variant: "destructive",
      });
    }
  }, [profile, toast]);

  // Create conversation
  const createConversation = useCallback(async (participantIds: string[], title?: string) => {
    if (!profile) return;

    try {
      // Create conversation
      const { data: conversation, error: convError } = await supabase
        .from('conversations')
        .insert({ title })
        .select()
        .single();

      if (convError) throw convError;

      // Add participants
      const participants = [profile.id, ...participantIds].map(userId => ({
        conversation_id: conversation.id,
        user_id: userId,
        role: profile.role
      }));

      const { error: participantsError } = await supabase
        .from('conversation_participants')
        .insert(participants);

      if (participantsError) throw participantsError;

      await fetchConversations();
      return conversation;
    } catch (error) {
      console.error('Error creating conversation:', error);
      toast({
        title: "Error",
        description: "No se pudo crear la conversación",
        variant: "destructive",
      });
    }
  }, [profile, fetchConversations, toast]);

  // Mark message as read
  const markAsRead = useCallback(async (messageId: string) => {
    if (!profile) return;

    try {
      await supabase
        .from('message_status')
        .upsert({
          message_id: messageId,
          user_id: profile.id,
          status: 'read'
        });
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  }, [profile]);

  const markConversationAsRead = useCallback(async (conversationId: string) => {
    if (!profile) return;
    try {
      const { data: msgs } = await supabase
        .from('messages')
        .select('id, sender_id')
        .eq('conversation_id', conversationId);

      const toRead = (msgs || [])
        .filter((m: any) => m.sender_id !== profile.id)
        .map((m: any) => ({
          message_id: m.id,
          user_id: profile.id,
          status: 'read'
        }));

      if (toRead.length) {
        await supabase.from('message_status').upsert(toRead);
      }
    } catch (error) {
      console.error('Error marking conversation as read:', error);
    } finally {
      setUnreadCounts(prev => ({ ...prev, [conversationId]: 0 }));
    }
  }, [profile]);

  // Set up real-time subscriptions
  useEffect(() => {
    if (!profile) return;

    // Subscribe to new messages
    const messagesSubscription = supabase
      .channel('messages-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages'
        },
        async (payload) => {
          const newMessage = payload.new as any;
          
          // Fetch sender info
          const { data: senderProfile } = await supabase
            .from('profiles')
            .select('id, first_name, last_name, role, avatar_url')
            .eq('id', newMessage.sender_id)
            .single();

          const formattedMessage: Message = {
            ...newMessage,
            message_type: newMessage.message_type as 'text' | 'file' | 'image',
            sender: senderProfile
          };

          if (newMessage.conversation_id === activeConversation) {
            setMessages(prev => [...prev, formattedMessage]);
            if (newMessage.sender_id !== profile.id) {
              // Mark as read immediately for active conversation
              markAsRead(newMessage.id);
            }
          } else {
            if (newMessage.sender_id !== profile.id) {
              setUnreadCounts(prev => ({
                ...prev,
                [newMessage.conversation_id]: (prev[newMessage.conversation_id] || 0) + 1
              }));
            }
          }
          
          // Show notification for new messages from others
          if (newMessage.sender_id !== profile.id) {
            toast({
              title: "Nuevo mensaje",
              description: "Has recibido un nuevo mensaje",
            });
          }
        }
      )
      .subscribe();

    // Subscribe to conversation changes
    const conversationsSubscription = supabase
      .channel('conversations-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations'
        },
        () => {
          fetchConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(messagesSubscription);
      supabase.removeChannel(conversationsSubscription);
    };
  }, [profile, activeConversation, fetchConversations, toast]);

  // Load conversations on mount
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Mark active conversation as read on change
  useEffect(() => {
    if (activeConversation) {
      markConversationAsRead(activeConversation);
    }
  }, [activeConversation, markConversationAsRead]);

  return {
    conversations,
    activeConversation,
    setActiveConversation,
    messages,
    loading,
    sendMessage,
    createConversation,
    fetchMessages,
    markAsRead,
    fetchConversations,
    unreadCounts,
    markConversationAsRead
  };
}