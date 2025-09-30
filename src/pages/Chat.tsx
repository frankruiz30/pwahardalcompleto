import React, { useState, useEffect } from 'react';
import { ChatWindow } from '@/components/Chat/ChatWindow';
import { ConversationList } from '@/components/Chat/ConversationList';
import { NewConversationDialog } from '@/components/Chat/NewConversationDialog';
import { useChat } from '@/hooks/useChat';

export default function Chat() {
  const {
    conversations,
    activeConversation,
    setActiveConversation,
    messages,
    loading,
    sendMessage,
    createConversation,
    fetchMessages,
    unreadCounts,
    markConversationAsRead
  } = useChat();
  
  const [showNewConversationDialog, setShowNewConversationDialog] = useState(false);

  const handleSelectConversation = async (conversationId: string) => {
    setActiveConversation(conversationId);
    await fetchMessages(conversationId);
  };

  const handleSendMessage = async (content: string, messageType: 'text' | 'file' | 'image' = 'text', fileUrl?: string, fileName?: string) => {
    if (activeConversation) {
      await sendMessage(activeConversation, content, messageType, fileUrl, fileName);
    }
  };

  const handleCreateConversation = async (participantIds: string[], title?: string) => {
    const newConversation = await createConversation(participantIds, title);
    if (newConversation) {
      setActiveConversation(newConversation.id);
      await fetchMessages(newConversation.id);
    }
  };

  const currentConversation = conversations.find(c => c.id === activeConversation) || null;

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Chat</h1>
        <p className="text-muted-foreground">
          Comunícate en tiempo real con otros usuarios del sistema
        </p>
      </div>

      <div className="flex gap-6 h-[600px]">
        <ConversationList
          conversations={conversations}
          activeConversation={activeConversation}
          onSelectConversation={handleSelectConversation}
          onNewConversation={() => setShowNewConversationDialog(true)}
          unreadCounts={unreadCounts}
        />
        
        <ChatWindow
          conversation={currentConversation}
          messages={messages}
          onSendMessage={handleSendMessage}
          loading={loading}
        />
      </div>

      <NewConversationDialog
        open={showNewConversationDialog}
        onOpenChange={setShowNewConversationDialog}
        onCreateConversation={handleCreateConversation}
      />
    </div>
  );
}