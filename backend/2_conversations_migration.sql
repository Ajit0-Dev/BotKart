-- ============================================================
-- MIGRATION 2: Create Conversations Table
-- Run this SECOND in Supabase SQL Editor
-- ============================================================

CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    brand_id UUID NOT NULL REFERENCES public.brands(id) ON DELETE CASCADE,
    wa_phone TEXT NOT NULL,
    customer_name TEXT,
    last_message_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_conversations_brand_id ON public.conversations(brand_id);
CREATE INDEX IF NOT EXISTS idx_conversations_wa_phone ON public.conversations(wa_phone);

-- Enable RLS
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

-- Drop old policies
DROP POLICY IF EXISTS "Brands can view their conversations" ON public.conversations;

-- Create RLS Policy
CREATE POLICY "Brands can view their conversations"
    ON public.conversations FOR SELECT
    USING (auth.uid() = brand_id);
