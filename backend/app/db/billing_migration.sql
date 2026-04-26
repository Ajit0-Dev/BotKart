-- ============================================================
-- BotKart Database Schema Patch — Day 1 Billing
-- Run this in Supabase SQL Editor
-- ============================================================

-- Add billing/plan columns to brands table
ALTER TABLE brands
  ADD COLUMN IF NOT EXISTS plan TEXT NOT NULL DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS razorpay_subscription_id TEXT,
  ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS plan_requested TEXT,
  ADD COLUMN IF NOT EXISTS next_billing_date TIMESTAMPTZ;

-- Add index for plan queries
CREATE INDEX IF NOT EXISTS idx_brands_plan ON brands(plan);

-- Verify columns added
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'brands'
  AND column_name IN ('plan', 'razorpay_subscription_id', 'subscription_status');
