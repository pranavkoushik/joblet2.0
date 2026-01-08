-- Create admin users table and email notifications table

-- Admin users table
CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT DEFAULT 'admin',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Email notifications/queue table
CREATE TABLE IF NOT EXISTS public.email_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    to_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    template_type TEXT, -- 'company_pending', 'company_approved', 'company_rejected'
    status TEXT DEFAULT 'pending', -- pending, sent, failed
    sent_at TIMESTAMPTZ,
    error_message TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Company review actions log
CREATE TABLE IF NOT EXISTS public.company_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    reviewed_by TEXT, -- admin email
    action TEXT NOT NULL, -- 'approved', 'rejected'
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_reviews ENABLE ROW LEVEL SECURITY;

-- RLS Policies (permissive for development)
DROP POLICY IF EXISTS "Allow all operations on admin_users" ON public.admin_users;
CREATE POLICY "Allow all operations on admin_users" ON public.admin_users
    FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all operations on email_notifications" ON public.email_notifications;
CREATE POLICY "Allow all operations on email_notifications" ON public.email_notifications
    FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all operations on company_reviews" ON public.company_reviews;
CREATE POLICY "Allow all operations on company_reviews" ON public.company_reviews
    FOR ALL USING (true) WITH CHECK (true);

-- Insert default admin user (change email to your actual admin email)
INSERT INTO public.admin_users (email, full_name, role)
VALUES ('admin@joblet.ai', 'Admin User', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Function to approve company
CREATE OR REPLACE FUNCTION approve_company(
    company_id_param uuid,
    admin_email_param text,
    notes_param text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    company_record RECORD;
    recruiter_record RECORD;
    result jsonb;
BEGIN
    -- Update company status
    UPDATE public.companies
    SET status = 'verified', updated_at = NOW()
    WHERE id = company_id_param
    RETURNING * INTO company_record;
    
    -- Log the review action
    INSERT INTO public.company_reviews (company_id, reviewed_by, action, notes)
    VALUES (company_id_param, admin_email_param, 'approved', notes_param);
    
    -- Get recruiter email for notification
    SELECT r.*, c.name as company_name
    INTO recruiter_record
    FROM public.recruiters r
    JOIN public.companies c ON r.company_id = c.id
    WHERE r.company_id = company_id_param
    LIMIT 1;
    
    -- Queue approval email to company
    IF recruiter_record.email IS NOT NULL THEN
        INSERT INTO public.email_notifications (to_email, subject, body, template_type, metadata)
        VALUES (
            recruiter_record.email,
            'Your Company Profile Has Been Approved!',
            'Congratulations! Your company profile has been verified and approved.',
            'company_approved',
            jsonb_build_object(
                'company_id', company_id_param,
                'company_name', company_record.name,
                'recruiter_name', recruiter_record.full_name
            )
        );
    END IF;
    
    SELECT jsonb_build_object(
        'success', true,
        'company', row_to_json(company_record),
        'message', 'Company approved successfully'
    ) INTO result;
    
    RETURN result;
END;
$$;

-- Function to reject company
CREATE OR REPLACE FUNCTION reject_company(
    company_id_param uuid,
    admin_email_param text,
    reason_param text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    company_record RECORD;
    recruiter_record RECORD;
    result jsonb;
BEGIN
    -- Update company status
    UPDATE public.companies
    SET status = 'rejected', updated_at = NOW()
    WHERE id = company_id_param
    RETURNING * INTO company_record;
    
    -- Log the review action
    INSERT INTO public.company_reviews (company_id, reviewed_by, action, notes)
    VALUES (company_id_param, admin_email_param, 'rejected', reason_param);
    
    -- Get recruiter email
    SELECT r.*, c.name as company_name
    INTO recruiter_record
    FROM public.recruiters r
    JOIN public.companies c ON r.company_id = c.id
    WHERE r.company_id = company_id_param
    LIMIT 1;
    
    -- Queue rejection email
    IF recruiter_record.email IS NOT NULL THEN
        INSERT INTO public.email_notifications (to_email, subject, body, template_type, metadata)
        VALUES (
            recruiter_record.email,
            'Company Profile Review Update',
            reason_param,
            'company_rejected',
            jsonb_build_object(
                'company_id', company_id_param,
                'company_name', company_record.name,
                'reason', reason_param
            )
        );
    END IF;
    
    SELECT jsonb_build_object(
        'success', true,
        'message', 'Company rejected'
    ) INTO result;
    
    RETURN result;
END;
$$;

-- Function to get pending companies for admin review
CREATE OR REPLACE FUNCTION get_pending_companies()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result jsonb;
BEGIN
    SELECT jsonb_agg(
        jsonb_build_object(
            'id', c.id,
            'name', c.name,
            'status', c.status,
            'social_links', c.social_links,
            'created_at', c.created_at,
            'recruiter_name', r.full_name,
            'recruiter_email', r.email
        ) ORDER BY c.created_at DESC
    ) INTO result
    FROM public.companies c
    LEFT JOIN public.recruiters r ON r.company_id = c.id
    WHERE c.status = 'pending_review';
    
    RETURN COALESCE(result, '[]'::jsonb);
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION approve_company(uuid, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION reject_company(uuid, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION get_pending_companies() TO service_role;
GRANT EXECUTE ON FUNCTION approve_company(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION reject_company(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION get_pending_companies() TO authenticated;

-- Reload schema
SELECT pg_notify('pgrst', 'reload schema');
