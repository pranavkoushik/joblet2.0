-- Create RPC function to get company by ID (bypass cache)

CREATE OR REPLACE FUNCTION get_company_by_id(company_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result jsonb;
BEGIN
    SELECT jsonb_build_object(
        'id', id,
        'name', name,
        'social_links', social_links,
        'created_at', created_at,
        'updated_at', updated_at
    ) INTO result
    FROM public.companies
    WHERE id = company_id_param;
    
    RETURN result;
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION get_company_by_id(uuid) TO anon;
GRANT EXECUTE ON FUNCTION get_company_by_id(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION get_company_by_id(uuid) TO service_role;

-- Also need to add 'status' field to companies table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'companies' AND column_name = 'status') THEN
        ALTER TABLE public.companies ADD COLUMN status TEXT DEFAULT 'pending_review';
    END IF;
END $$;

-- Update the function to include status
CREATE OR REPLACE FUNCTION get_company_by_id(company_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result jsonb;
BEGIN
    SELECT jsonb_build_object(
        'id', id,
        'name', name,
        'social_links', social_links,
        'status', COALESCE(status, 'pending_review'),
        'created_at', created_at,
        'updated_at', updated_at
    ) INTO result
    FROM public.companies
    WHERE id = company_id_param;
    
    RETURN result;
END;
$$;

-- Test it
SELECT get_company_by_id((SELECT id FROM public.companies LIMIT 1));
