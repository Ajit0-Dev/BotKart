-- ============================================================
-- MIGRATION 5: Create Flows Table
-- Run this FIFTH in Supabase SQL Editor
-- ============================================================

CREATE TABLE IF NOT EXISTS public.flows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    brand_id UUID NOT NULL REFERENCES public.brands(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    graph_json JSONB NOT NULL DEFAULT '{"nodes": [], "edges": []}',
    is_active BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_flows_brand_id ON public.flows(brand_id);

-- Enable RLS
ALTER TABLE public.flows ENABLE ROW LEVEL SECURITY;

-- Drop old policies
DROP POLICY IF EXISTS "Brands can manage their own flows" ON public.flows;
DROP POLICY IF EXISTS "Brands can manage their flows" ON public.flows;

-- Create RLS Policy
CREATE POLICY "Brands can manage their flows"
    ON public.flows FOR ALL
    USING (brand_id = auth.uid())
    WITH CHECK (brand_id = auth.uid());

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_flows_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_flows_updated_at ON public.flows;

CREATE TRIGGER update_flows_updated_at
    BEFORE UPDATE ON public.flows
    FOR EACH ROW
    EXECUTE FUNCTION update_flows_updated_at();
