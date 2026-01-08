-- Recreate the PostgreSQL function after table recreation

CREATE OR REPLACE FUNCTION create_company_direct(company_data jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    new_company_id uuid;
    result jsonb;
BEGIN
    -- Insert into companies table
    INSERT INTO public.companies (name, social_links)
    VALUES (
        (company_data->>'name')::text,
        (company_data->'social_links')::jsonb
    )
    RETURNING id INTO new_company_id;
    
    -- Return the created company data
    SELECT jsonb_build_object(
        'id', new_company_id,
        'name', company_data->>'name',
        'social_links', company_data->'social_links',
        'created_at', NOW()
    ) INTO result;
    
    RETURN result;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION create_company_direct(jsonb) TO anon;
GRANT EXECUTE ON FUNCTION create_company_direct(jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION create_company_direct(jsonb) TO service_role;

-- Test it
SELECT create_company_direct('{"name": "Test Company", "social_links": {"website": "https://test.com"}}'::jsonb);
