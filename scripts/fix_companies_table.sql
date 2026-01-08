-- CRITICAL FIX: Drop and recreate companies table properly
-- This will delete any existing data in the companies table!

-- Drop existing table and related objects
DROP TABLE IF EXISTS public.companies CASCADE;

-- Recreate companies table with correct structure
CREATE TABLE public.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    social_links JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

-- Create permissive RLS policy
DROP POLICY IF EXISTS "Allow all operations on companies" ON public.companies;
CREATE POLICY "Allow all operations on companies" ON public.companies
    FOR ALL USING (true) WITH CHECK (true);

-- Verify the table was created correctly
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'companies'
ORDER BY ordinal_position;

-- Force schema reload
SELECT pg_notify('pgrst', 'reload schema');
SELECT pg_notify('pgrst', 'reload config');
