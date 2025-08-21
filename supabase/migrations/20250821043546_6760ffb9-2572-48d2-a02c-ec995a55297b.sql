-- Create storage bucket for chat files (if not exists)
INSERT INTO storage.buckets (id, name, public) VALUES ('chat-files', 'chat-files', true)
ON CONFLICT (id) DO NOTHING;

-- Create policies for chat files storage
DROP POLICY IF EXISTS "Users can upload chat files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view chat files" ON storage.objects; 
DROP POLICY IF EXISTS "Users can update their chat files" ON storage.objects;

CREATE POLICY "Users can upload chat files" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'chat-files' AND 
  auth.uid() IS NOT NULL
);

CREATE POLICY "Users can view chat files" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'chat-files');

CREATE POLICY "Users can update their chat files" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'chat-files' AND 
  auth.uid() IS NOT NULL
);

-- Enable realtime for better chat experience (only if not already enabled)
DO $$ 
BEGIN
    BEGIN
        ALTER TABLE messages REPLICA IDENTITY FULL;
    EXCEPTION
        WHEN OTHERS THEN NULL;
    END;
    
    BEGIN
        ALTER TABLE conversations REPLICA IDENTITY FULL;
    EXCEPTION
        WHEN OTHERS THEN NULL;
    END;
    
    BEGIN
        ALTER TABLE conversation_participants REPLICA IDENTITY FULL;
    EXCEPTION
        WHEN OTHERS THEN NULL;
    END;
END $$;