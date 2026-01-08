-- Fix recruiters table and create RPC functions

-- Drop and recreate recruiters table
DROP TABLE IF EXISTS public.recruiters CASCADE;

CREATE TABLE public.recruiters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    firebase_uid TEXT UNIQUE NOT NULL,
    company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    role TEXT DEFAULT 'recruiter',
    can_post_jobs BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.recruiters ENABLE ROW LEVEL SECURITY;

-- Create permissive RLS policy
DROP POLICY IF EXISTS "Allow all operations on recruiters" ON public.recruiters;
CREATE POLICY "Allow all operations on recruiters" ON public.recruiters
    FOR ALL USING (true) WITH CHECK (true);

-- Create function to get or create recruiter
CREATE OR REPLACE FUNCTION get_or_create_recruiter(recruiter_data jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    existing_recruiter jsonb;
    new_recruiter_id uuid;
    result jsonb;
BEGIN
    -- Check if recruiter exists
    SELECT jsonb_build_object(
        'id', id,
        'firebase_uid', firebase_uid,
        'company_id', company_id,
        'full_name', full_name,
        'email', email,
        'role', role,
        'can_post_jobs', can_post_jobs
    ) INTO existing_recruiter
    FROM public.recruiters
    WHERE firebase_uid = (recruiter_data->>'firebase_uid')::text;
    
    IF existing_recruiter IS NOT NULL THEN
        -- Update company_id if provided
        IF recruiter_data->>'company_id' IS NOT NULL THEN
            UPDATE public.recruiters
            SET company_id = (recruiter_data->>'company_id')::uuid,
                updated_at = NOW()
            WHERE firebase_uid = (recruiter_data->>'firebase_uid')::text
            RETURNING jsonb_build_object(
                'id', id,
                'firebase_uid', firebase_uid,
                'company_id', company_id,
                'full_name', full_name,
                'email', email,
                'role', role,
                'can_post_jobs', can_post_jobs
            ) INTO result;
        ELSE
            result := existing_recruiter;
        END IF;
    ELSE
        -- Create new recruiter
        INSERT INTO public.recruiters (
            firebase_uid,
            company_id,
            full_name,
            email,
            role,
            can_post_jobs
        ) VALUES (
            (recruiter_data->>'firebase_uid')::text,
            (recruiter_data->>'company_id')::uuid,
            (recruiter_data->>'full_name')::text,
            (recruiter_data->>'email')::text,
            COALESCE((recruiter_data->>'role')::text, 'recruiter'),
            COALESCE((recruiter_data->>'can_post_jobs')::boolean, false)
        )
        RETURNING jsonb_build_object(
            'id', id,
            'firebase_uid', firebase_uid,
            'company_id', company_id,
            'full_name', full_name,
            'email', email,
            'role', role,
            'can_post_jobs', can_post_jobs
        ) INTO result;
    END IF;
    
    RETURN result;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION get_or_create_recruiter(jsonb) TO anon;
GRANT EXECUTE ON FUNCTION get_or_create_recruiter(jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION get_or_create_recruiter(jsonb) TO service_role;

-- Reload schema
SELECT pg_notify('pgrst', 'reload schema');
