import { supabase } from '../_lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { userId, company_name, recruiter_type } = req.body;

  if (!userId || !company_name || !recruiter_type) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // 1. Find or create the company
    let { data: company, error: companyError } = await supabase
      .from('companies')
      .select('company_id')
      .eq('company_name', company_name)
      .single();

    if (companyError && companyError.code !== 'PGRST116') {
      // PGRST116 is "No rows found"
      throw companyError;
    }

    if (!company) {
      const { data: newCompany, error: newCompanyError } = await supabase
        .from('companies')
        .insert({ company_name: company_name })
        .select('company_id')
        .single();
      
      if (newCompanyError) throw newCompanyError;
      company = newCompany;
    }

    const companyId = company.company_id;

    // 2. Create Recruiter Profile
    const { data: recruiter, error: recruiterError } = await supabase
      .from('recruiters')
      .insert({
        user_id: userId,
        company_id: companyId,
        recruiter_type,
      })
      .select()
      .single();

    if (recruiterError) throw recruiterError;

    res.status(200).json({ message: 'Recruiter profile created successfully', recruiter });
  } catch (error) {
    console.error('Error creating recruiter profile:', error);
    res.status(500).json({ error: 'Failed to create recruiter profile', details: error.message });
  }
}