-- Add admin_response and responded_at columns to feedback table
ALTER TABLE public.feedback 
ADD COLUMN IF NOT EXISTS admin_response TEXT,
ADD COLUMN IF NOT EXISTS responded_at TIMESTAMP WITH TIME ZONE;