-- Check what columns actually exist in the companies table

-- 1. Check if companies table exists and its columns
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'companies'
ORDER BY ordinal_position;

-- 2. Check if there are any companies tables in other schemas
SELECT 
    schemaname, 
    tablename 
FROM pg_tables 
WHERE tablename = 'companies';

-- 3. Show the actual table definition
SELECT pg_get_tabledef('public.companies'::regclass);
