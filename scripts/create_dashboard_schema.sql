-- Complete database schema for employer dashboard functionality
-- Creates tables for jobs, applications, and analytics

-- ============================================
-- 1. JOBS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    job_type TEXT, -- full-time, part-time, contract, etc.
    location TEXT,
    salary_min INTEGER,
    salary_max INTEGER,
    status TEXT DEFAULT 'active', -- active, closed, draft
    views_count INTEGER DEFAULT 0,
    applications_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    published_at TIMESTAMPTZ
);

-- ============================================
-- 2. APPLICATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE,
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    candidate_name TEXT NOT NULL,
    candidate_email TEXT NOT NULL,
    resume_url TEXT,
    cover_letter TEXT,
    status TEXT DEFAULT 'new', -- new, reviewing, shortlisted, rejected, accepted
    applied_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 3. PROFILE VIEWS TABLE (for analytics)
-- ============================================
CREATE TABLE IF NOT EXISTS public.company_profile_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    viewed_at TIMESTAMPTZ DEFAULT NOW(),
    viewer_ip TEXT
);

-- ============================================
-- ENABLE RLS
-- ============================================
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_profile_views ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES
-- ============================================
-- Jobs policies
DROP POLICY IF EXISTS "Allow all operations on jobs" ON public.jobs;
CREATE POLICY "Allow all operations on jobs" ON public.jobs
    FOR ALL USING (true) WITH CHECK (true);

-- Applications policies
DROP POLICY IF EXISTS "Allow all operations on applications" ON public.applications;
CREATE POLICY "Allow all operations on applications" ON public.applications
    FOR ALL USING (true) WITH CHECK (true);

-- Profile views policies
DROP POLICY IF EXISTS "Allow all operations on profile_views" ON public.company_profile_views;
CREATE POLICY "Allow all operations on profile_views" ON public.company_profile_views
    FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- CREATE RPC FUNCTION FOR DASHBOARD STATS
-- ============================================
CREATE OR REPLACE FUNCTION get_dashboard_stats(company_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    active_jobs_count INTEGER;
    new_applications_count INTEGER;
    total_applications_count INTEGER;
    profile_views_count INTEGER;
    profile_views_last_week INTEGER;
    applications_last_week INTEGER;
    result jsonb;
BEGIN
    -- Get active jobs count
    SELECT COUNT(*) INTO active_jobs_count
    FROM public.jobs
    WHERE company_id = company_id_param AND status = 'active';
    
    -- Get new applications (last 24 hours)
    SELECT COUNT(*) INTO new_applications_count
    FROM public.applications
    WHERE company_id = company_id_param 
    AND applied_at > NOW() - INTERVAL '24 hours';
    
    -- Get total applications
    SELECT COUNT(*) INTO total_applications_count
    FROM public.applications
    WHERE company_id = company_id_param;
    
    -- Get profile views (last 30 days)
    SELECT COUNT(*) INTO profile_views_count
    FROM public.company_profile_views
    WHERE company_id = company_id_param 
    AND viewed_at > NOW() - INTERVAL '30 days';
    
    -- Get profile views last week for comparison
    SELECT COUNT(*) INTO profile_views_last_week
    FROM public.company_profile_views
    WHERE company_id = company_id_param 
    AND viewed_at > NOW() - INTERVAL '7 days';
    
    -- Get applications last week for comparison
    SELECT COUNT(*) INTO applications_last_week
    FROM public.applications
    WHERE company_id = company_id_param 
    AND applied_at > NOW() - INTERVAL '7 days';
    
    -- Build result
    SELECT jsonb_build_object(
        'active_jobs', COALESCE(active_jobs_count, 0),
        'new_applications', COALESCE(new_applications_count, 0),
        'total_applications', COALESCE(total_applications_count, 0),
        'profile_views', COALESCE(profile_views_count, 0),
        'profile_views_last_week', COALESCE(profile_views_last_week, 0),
        'applications_last_week', COALESCE(applications_last_week, 0)
    ) INTO result;
    
    RETURN result;
END;
$$;

-- ============================================
-- CREATE RPC FUNCTION FOR RECENT APPLICATIONS
-- ============================================
CREATE OR REPLACE FUNCTION get_recent_applications(company_id_param uuid, limit_param integer DEFAULT 5)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result jsonb;
BEGIN
    SELECT jsonb_agg(
        jsonb_build_object(
            'id', a.id,
            'candidate_name', a.candidate_name,
            'candidate_email', a.candidate_email,
            'job_title', j.title,
            'status', a.status,
            'applied_at', a.applied_at
        ) ORDER BY a.applied_at DESC
    ) INTO result
    FROM public.applications a
    JOIN public.jobs j ON a.job_id = j.id
    WHERE a.company_id = company_id_param
    LIMIT limit_param;
    
    RETURN COALESCE(result, '[]'::jsonb);
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION get_dashboard_stats(uuid) TO anon;
GRANT EXECUTE ON FUNCTION get_dashboard_stats(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION get_dashboard_stats(uuid) TO service_role;

GRANT EXECUTE ON FUNCTION get_recent_applications(uuid, integer) TO anon;
GRANT EXECUTE ON FUNCTION get_recent_applications(uuid, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION get_recent_applications(uuid, integer) TO service_role;

-- Reload schema
SELECT pg_notify('pgrst', 'reload schema');
