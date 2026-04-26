-- SQL Migration for Campaigns Table

CREATE TABLE IF NOT EXISTS public.campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brand_id UUID NOT NULL REFERENCES public.brands(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    audience_type TEXT NOT NULL DEFAULT 'all',
    message_template TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    scheduled_for TIMESTAMP WITH TIME ZONE,
    stats_sent INTEGER NOT NULL DEFAULT 0,
    stats_delivered INTEGER NOT NULL DEFAULT 0,
    stats_read INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS Policies
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Brands can view their own campaigns"
    ON public.campaigns FOR SELECT
    USING (auth.uid() = brand_id);

CREATE POLICY "Brands can insert their own campaigns"
    ON public.campaigns FOR INSERT
    WITH CHECK (auth.uid() = brand_id);

CREATE POLICY "Brands can update their own campaigns"
    ON public.campaigns FOR UPDATE
    USING (auth.uid() = brand_id);

CREATE POLICY "Brands can delete their own campaigns"
    ON public.campaigns FOR DELETE
    USING (auth.uid() = brand_id);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_campaigns_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_campaigns_updated_at
BEFORE UPDATE ON public.campaigns
FOR EACH ROW
EXECUTE FUNCTION update_campaigns_updated_at_column();
