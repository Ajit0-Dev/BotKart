-- ============================================================
-- MIGRATION 6: Advanced Production Features
-- Add columns for AI personalization and security.
-- ============================================================

-- Add AI customization columns
ALTER TABLE public.brands 
ADD COLUMN IF NOT EXISTS bot_voice_tone NUMERIC DEFAULT 0.5,
ADD COLUMN IF NOT EXISTS sentiment_threshold NUMERIC DEFAULT 0.3;

-- Add comment for clarity
COMMENT ON COLUMN public.brands.bot_voice_tone IS 'Range 0.0 (Professional) to 1.0 (Enthusiastic)';
COMMENT ON COLUMN public.brands.sentiment_threshold IS 'AI sentiment score below which human handoff is triggered';
