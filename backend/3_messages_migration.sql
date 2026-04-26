-- ============================================================
-- MIGRATION 3: Create Messages Table
-- Run this THIRD in Supabase SQL Editor
-- ============================================================

CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    brand_id UUID NOT NULL REFERENCES public.brands(id) ON DELETE CASCADE,
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    wa_phone TEXT NOT NULL,
    wa_message_id TEXT UNIQUE,
    message_body TEXT NOT NULL,
    message_type TEXT DEFAULT 'text',
    is_outgoing BOOLEAN DEFAULT false,
    campaign_id UUID,
    status TEXT DEFAULT 'sent',
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_messages_brand_id ON public.messages(brand_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_wa_phone ON public.messages(wa_phone);
CREATE INDEX IF NOT EXISTS idx_messages_wa_message_id ON public.messages(wa_message_id);
CREATE INDEX IF NOT EXISTS idx_messages_campaign_id ON public.messages(campaign_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at);

-- Enable RLS
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Drop old policies
DROP POLICY IF EXISTS "Brands can view their messages" ON public.messages;

-- Create RLS Policy
CREATE POLICY "Brands can view their messages"
    ON public.messages FOR SELECT
    USING (auth.uid() = brand_id);
