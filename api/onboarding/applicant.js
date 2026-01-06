import { supabase } from '../_lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const {
    userId,
    current_job_title,
    current_company,
    industry_id,
    seniority_level,
    education,
    experience,
    skills,
    languages,
  } = req.body;

  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  try {
    // 1. Create Applicant Profile
    const { data: applicant, error: applicantError } = await supabase
      .from('applicants')
      .insert({
        user_id: userId,
        current_job_title,
        current_company,
        industry_id,
        seniority_level,
      })
      .select()
      .single();

    if (applicantError) throw applicantError;

    const applicantId = applicant.applicant_id;

    // 2. Add Education
    if (education && education.length > 0) {
      const educationData = education.map((edu) => ({
        ...edu,
        applicant_id: applicantId,
      }));
      const { error: educationError } = await supabase.from('education').insert(educationData);
      if (educationError) throw educationError;
    }

    // 3. Add Experience
    if (experience && experience.length > 0) {
      const experienceData = experience.map((exp) => ({
        ...exp,
        applicant_id: applicantId,
      }));
      const { error: experienceError } = await supabase.from('experience').insert(experienceData);
      if (experienceError) throw experienceError;
    }

    // 4. Add Skills
    if (skills && skills.length > 0) {
        // This assumes skills are strings. You might need to find or create skill IDs from skills_master
        // For simplicity, we are skipping that part here.
    }

    // 5. Add Languages
    if (languages && languages.length > 0) {
        // This assumes languages are strings. You might need a more complex handling
    }

    res.status(200).json({ message: 'Applicant profile created successfully', applicant });
  } catch (error) {
    console.error('Error creating applicant profile:', error);
    res.status(500).json({ error: 'Failed to create applicant profile', details: error.message });
  }
}