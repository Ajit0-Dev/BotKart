-- ============================================================
-- MIGRATION 1: Create/Update Brands Table
-- Run this FIRST in Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create brands table
CREATE TABLE IF NOT EXISTS public.brands (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL DEFAULT '',
    bot_name TEXT DEFAULT 'Support Bot',
    bot_language TEXT DEFAULT 'en',
    bot_greeting TEXT DEFAULT 'Hello! How can I help you today?',
    is_active BOOLEAN DEFAULT true,
    profile_image TEXT,
    whatsapp_phone_id TEXT,
    whatsapp_token TEXT,
    shopify_domain TEXT,
    shopify_access_token TEXT,
    plan TEXT DEFAULT 'free',
    razorpay_subscription_id TEXT,
    subscription_status TEXT DEFAULT 'active',
    plan_requested TEXT,
    next_billing_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_brands_email ON public.brands(email);
CREATE INDEX IF NOT EXISTS idx_brands_plan ON public.brands(plan);

-- Enable RLS
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;

-- Drop old policies if they exist
DROP POLICY IF EXISTS "Users can view their own profile" ON public.brands;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.brands;
DROP POLICY IF EXISTS "Brands can view their own profile" ON public.brands;
DROP POLICY IF EXISTS "Brands can update their own profile" ON public.brands;

-- Create new RLS Policies
CREATE POLICY "Brands can view their own profile"
    ON public.brands FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Brands can update their own profile"
    ON public.brands FOR UPDATE
    USING (auth.uid() = id);
