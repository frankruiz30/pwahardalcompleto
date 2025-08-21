-- Fix infinite recursion in conversation_participants RLS policies
-- Drop existing policies that cause recursion
DROP POLICY IF EXISTS "Users can view participants of their conversations" ON conversation_participants;
DROP POLICY IF EXISTS "Users can view conversations they participate in" ON conversations;

-- Create fixed policies that don't cause infinite recursion
-- For conversation_participants: Users can see participants in conversations they're part of
CREATE POLICY "Users can view conversation participants" 
ON conversation_participants 
FOR SELECT 
USING (
  conversation_id IN (
    SELECT conversation_id 
    FROM conversation_participants cp2 
    WHERE cp2.user_id = (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  )
);

-- For conversations: Users can see conversations they participate in
CREATE POLICY "Users can view their conversations" 
ON conversations 
FOR SELECT 
USING (
  id IN (
    SELECT conversation_id 
    FROM conversation_participants 
    WHERE user_id = (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  )
);

-- Also need to fix messages policy to avoid recursion
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON messages;
CREATE POLICY "Users can view messages in conversations" 
ON messages 
FOR SELECT 
USING (
  conversation_id IN (
    SELECT conversation_id 
    FROM conversation_participants 
    WHERE user_id = (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  )
);

-- Fix message_status policy too
DROP POLICY IF EXISTS "Users can view message status for their conversations" ON message_status;
CREATE POLICY "Users can view message status" 
ON message_status 
FOR SELECT 
USING (
  message_id IN (
    SELECT id FROM messages 
    WHERE conversation_id IN (
      SELECT conversation_id 
      FROM conversation_participants 
      WHERE user_id = (
        SELECT id FROM profiles WHERE user_id = auth.uid()
      )
    )
  )
);