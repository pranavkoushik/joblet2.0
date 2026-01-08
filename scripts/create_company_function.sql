-- Bypass PostgREST schema cache by using a PostgreSQL function
-- This function inserts company data directly without going through PostgREST

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS create_company_direct(jsonb);

-- Create function to insert company data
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

-- Grant execute permission to anon and authenticated roles
GRANT EXECUTE ON FUNCTION create_company_direct(jsonb) TO anon;
GRANT EXECUTE ON FUNCTION create_company_direct(jsonb) TO authenticated;

-- Test the function
SELECT create_company_direct('{"name": "Test Company", "social_links": {"test": "value"}}'::jsonb);
