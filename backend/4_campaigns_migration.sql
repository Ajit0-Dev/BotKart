-- ============================================================
-- MIGRATION 4: Create Campaigns Table
-- Run this FOURTH in Supabase SQL Editor
-- ============================================================

CREATE TABLE IF NOT EXISTS public.campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    brand_id UUID NOT NULL REFERENCES public.brands(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    audience_type TEXT NOT NULL DEFAULT 'all',
    message_template TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    scheduled_for TIMESTAMPTZ,
    stats_sent INTEGER NOT NULL DEFAULT 0,
    stats_delivered INTEGER NOT NULL DEFAULT 0,
    stats_read INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_campaigns_brand_id ON public.campaigns(brand_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON public.campaigns(status);

-- Enable RLS
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;

-- Drop old policies
DROP POLICY IF EXISTS "Brands can view their own campaigns" ON public.campaigns;
DROP POLICY IF EXISTS "Brands can insert their own campaigns" ON public.campaigns;
DROP POLICY IF EXISTS "Brands can update their own campaigns" ON public.campaigns;
DROP POLICY IF EXISTS "Brands can delete their own campaigns" ON public.campaigns;
DROP POLICY IF EXISTS "Brands can manage their campaigns" ON public.campaigns;

-- Create RLS Policies
CREATE POLICY "Brands can view their campaigns"
    ON public.campaigns FOR SELECT
    USING (auth.uid() = brand_id);

CREATE POLICY "Brands can insert their campaigns"
    ON public.campaigns FOR INSERT
    WITH CHECK (auth.uid() = brand_id);

CREATE POLICY "Brands can update their campaigns"
    ON public.campaigns FOR UPDATE
    USING (auth.uid() = brand_id);

CREATE POLICY "Brands can delete their campaigns"
    ON public.campaigns FOR DELETE
    USING (auth.uid() = brand_id);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_campaigns_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_campaigns_updated_at ON public.campaigns;

CREATE TRIGGER update_campaigns_updated_at
    BEFORE UPDATE ON public.campaigns
    FOR EACH ROW
    EXECUTE FUNCTION update_campaigns_updated_at();
