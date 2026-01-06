import { blogSupabase } from './blogSupabase';

const RESUME_BUCKET = 'resumes';

export interface ApplicantProfile {
  user_id: string;
  current_job_title?: string;
  current_company?: string;
  industry_id?: string;
  seniority_level?: string;
  notice_period_days?: number;
  currently_accepting_offers?: boolean;
  current_salary?: number;
  current_salary_currency?: string;
  salary_expectation_min?: number;
  salary_visibility?: string;
  preferred_job_types?: string[];
  preferred_remote_options?: string[];
  willing_to_relocate?: boolean;
  relocation_locations?: string[];
  visa_sponsorship_needed?: boolean;
  portfolio_url?: string;
  linkedin_url?: string;
  profile_completeness_percentage?: number;
  profile_views_count?: number;
}

export async function createApplicantProfile(firebaseUid: string, profileData: Partial<ApplicantProfile>) {
  try {
    // First, get the Supabase user_id (UUID) from the firebase_uid
    const { data: userData, error: userError } = await blogSupabase
      .from('users')
      .select('user_id')
      .eq('firebase_uid', firebaseUid)
      .single();

    if (userError || !userData) {
      console.error('Error fetching user_id from firebase_uid:', userError);
      throw new Error('User not found in database');
    }

    const supabaseUserId = userData.user_id;

    const { data, error } = await blogSupabase
      .from('applicants')
      .insert([
        {
          user_id: supabaseUserId, // Use the UUID from users table
          ...profileData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Database error creating applicant profile:', {
        code: error.code,
        message: error.message,
        details: error.details,
      });
      throw new Error(`Failed to save profile: ${error.message}`);
    }

    return data;
  } catch (err: any) {
    console.error('Error creating applicant profile:', err);
    throw err;
  }
}

export async function updateApplicantProfile(firebaseUid: string, profileData: Partial<ApplicantProfile>) {
  try {
    // First, get the Supabase user_id (UUID) from the firebase_uid
    const { data: userData, error: userError } = await blogSupabase
      .from('users')
      .select('user_id')
      .eq('firebase_uid', firebaseUid)
      .single();

    if (userError || !userData) {
      console.error('Error fetching user_id from firebase_uid:', userError);
      throw new Error('User not found in database');
    }

    const supabaseUserId = userData.user_id;

    const { data, error } = await blogSupabase
      .from('applicants')
      .update({
        ...profileData,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', supabaseUserId)
      .select()
      .single();

    if (error) {
      console.error('Error updating applicant profile:', error);
      throw new Error(error.message);
    }

    return data;
  } catch (err: any) {
    console.error('Error in updateApplicantProfile:', err);
    throw err;
  }
}

export async function getApplicantProfile(firebaseUid: string) {
  try {
    // First, get the Supabase user_id (UUID) from the firebase_uid
    const { data: userData, error: userError } = await blogSupabase
      .from('users')
      .select('user_id')
      .eq('firebase_uid', firebaseUid)
      .single();

    if (userError || !userData) {
      console.error('Error fetching user_id from firebase_uid:', userError);
      throw new Error('User not found in database');
    }

    const supabaseUserId = userData.user_id;

    const { data, error } = await blogSupabase
      .from('applicants')
      .select('*')
      .eq('user_id', supabaseUserId)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching applicant profile:', error);
      throw new Error(error.message);
    }

    return data;
  } catch (err: any) {
    console.error('Error in getApplicantProfile:', err);
    throw err;
  }
}

export interface Industry {
  industry_id: string;
  industry_name: string;
}

export interface Experience {
  experience_id: string;
  applicant_id: string;
  company_name: string;
  job_title: string;
  location?: string;
  employment_type?: 'full-time' | 'part-time' | 'contract' | 'internship' | 'freelance';
  start_date?: string;
  end_date?: string;
  is_current?: boolean;
  description?: string;
  achievements?: string[];
  skills_used?: string[];
  years_of_experience?: number;
  created_at?: string;
  updated_at?: string;
}

export interface SkillMaster {
  skill_id: string;
  skill_name: string;
  skill_category?: string;
  created_at?: string;
  is_custom?: boolean;
}

export interface ApplicantSkill {
  applicant_skill_id: string;
  applicant_id: string;
  skill_id: string;
  skill_name?: string;
  proficiency_level?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  years_experience?: number;
  is_primary_skill?: boolean;
  created_at?: string;
}

export interface ApplicantLanguage {
  language_id: string;
  applicant_id: string;
  language_code: string;
  language_name: string;
  proficiency?: 'basic' | 'conversational' | 'professional' | 'native';
  created_at?: string;
}

export interface ApplicantResume {
  resume_id: string;
  applicant_id: string;
  resume_url: string;
  resume_name?: string | null;
  is_primary?: boolean;
  uploaded_at?: string;
  download_url?: string | null;
}

export async function getIndustries(): Promise<Industry[]> {
  const { data, error } = await blogSupabase
    .from('industries')
    .select('industry_id, industry_name')
    .order('industry_name', { ascending: true });

  if (error) {
    console.error('Error fetching industries:', error);
    throw new Error(error.message);
  }

  return data || [];
}

// Calculate years of experience from start and end dates
function calculateYearsOfExperience(startDate: string, endDate?: string | null, isCurrent?: boolean): number {
  const start = new Date(startDate);
  const end = isCurrent || !endDate ? new Date() : new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365.25);
  return Math.round(diffYears * 10) / 10; // Round to 1 decimal place
}

// Get applicant_id from firebase_uid
async function getApplicantId(firebaseUid: string): Promise<string> {
  const { data: userData, error: userError } = await blogSupabase
    .from('users')
    .select('user_id')
    .eq('firebase_uid', firebaseUid)
    .single();

  if (userError || !userData) {
    throw new Error('User not found in database');
  }

  const { data: applicantData, error: applicantError } = await blogSupabase
    .from('applicants')
    .select('applicant_id')
    .eq('user_id', userData.user_id)
    .single();

  if (applicantError || !applicantData) {
    throw new Error('Applicant profile not found');
  }

  return applicantData.applicant_id;
}

export async function getExperiences(firebaseUid: string): Promise<Experience[]> {
  try {
    const applicantId = await getApplicantId(firebaseUid);

    const { data, error } = await blogSupabase
      .from('experience')
      .select('*')
      .eq('applicant_id', applicantId)
      .order('start_date', { ascending: false });

    if (error) {
      console.error('Error fetching experiences:', error);
      throw new Error(error.message);
    }

    return data || [];
  } catch (err: any) {
    console.error('Error in getExperiences:', err);
    throw err;
  }
}

export async function createExperience(firebaseUid: string, experienceData: Partial<Experience>) {
  try {
    const applicantId = await getApplicantId(firebaseUid);

    // Calculate years of experience if dates are provided
    let yearsOfExperience = null;
    if (experienceData.start_date) {
      yearsOfExperience = calculateYearsOfExperience(
        experienceData.start_date,
        experienceData.end_date,
        experienceData.is_current
      );
    }

    const { data, error } = await blogSupabase
      .from('experience')
      .insert([{
        applicant_id: applicantId,
        ...experienceData,
        years_of_experience: yearsOfExperience,
      }])
      .select()
      .single();

    if (error) {
      console.error('Error creating experience:', error);
      throw new Error(error.message);
    }

    return data;
  } catch (err: any) {
    console.error('Error in createExperience:', err);
    throw err;
  }
}

export async function updateExperience(experienceId: string, experienceData: Partial<Experience>) {
  try {
    // Calculate years of experience if dates are provided
    let yearsOfExperience = undefined;
    if (experienceData.start_date) {
      yearsOfExperience = calculateYearsOfExperience(
        experienceData.start_date,
        experienceData.end_date,
        experienceData.is_current
      );
    }

    const updateData = { ...experienceData };
    if (yearsOfExperience !== undefined) {
      updateData.years_of_experience = yearsOfExperience;
    }

    const { data, error } = await blogSupabase
      .from('experience')
      .update(updateData)
      .eq('experience_id', experienceId)
      .select()
      .single();

    if (error) {
      console.error('Error updating experience:', error);
      throw new Error(error.message);
    }

    return data;
  } catch (err: any) {
    console.error('Error in updateExperience:', err);
    throw err;
  }
}

export async function deleteExperience(experienceId: string) {
  try {
    const { error } = await blogSupabase
      .from('experience')
      .delete()
      .eq('experience_id', experienceId);

    if (error) {
      console.error('Error deleting experience:', error);
      throw new Error(error.message);
    }

    return true;
  } catch (err: any) {
    console.error('Error in deleteExperience:', err);
    throw err;
  }
}

// Skills Management
export async function getSkillsMaster(searchQuery?: string): Promise<SkillMaster[]> {
  try {
    let query = blogSupabase
      .from('skills_master')
      .select('skill_id, skill_name, skill_category, created_at');

    if (searchQuery && searchQuery.trim()) {
      query = query.ilike('skill_name', `%${searchQuery}%`);
    }

    const { data, error } = await query.limit(50).order('skill_name', { ascending: true });

    if (error) {
      console.error('Error fetching skills master:', error);
      throw new Error(error.message);
    }

    return data || [];
  } catch (err: any) {
    console.error('Error in getSkillsMaster:', err);
    throw err;
  }
}

export async function getApplicantSkills(firebaseUid: string): Promise<ApplicantSkill[]> {
  try {
    const applicantId = await getApplicantId(firebaseUid);

    const { data, error } = await blogSupabase
      .from('applicant_skills')
      .select(`
        applicant_skill_id,
        applicant_id,
        skill_id,
        proficiency_level,
        years_experience,
        is_primary_skill,
        created_at,
        skills_master(skill_name, skill_category)
      `)
      .eq('applicant_id', applicantId)
      .order('is_primary_skill', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching applicant skills:', error);
      throw new Error(error.message);
    }

    // Map the joined data
    return (data || []).map((skill: any) => ({
      applicant_skill_id: skill.applicant_skill_id,
      applicant_id: skill.applicant_id,
      skill_id: skill.skill_id,
      skill_name: skill.skills_master?.skill_name,
      proficiency_level: skill.proficiency_level,
      years_experience: skill.years_experience,
      is_primary_skill: skill.is_primary_skill,
      created_at: skill.created_at,
    }));
  } catch (err: any) {
    console.error('Error in getApplicantSkills:', err);
    throw err;
  }
}

export async function addApplicantSkill(
  firebaseUid: string,
  skillId: string,
  proficiency_level?: string,
  years_experience?: number,
  is_primary_skill?: boolean
): Promise<ApplicantSkill> {
  try {
    const applicantId = await getApplicantId(firebaseUid);

    const { data, error } = await blogSupabase
      .from('applicant_skills')
      .insert([{
        applicant_id: applicantId,
        skill_id: skillId,
        proficiency_level: proficiency_level || null,
        years_experience: years_experience || null,
        is_primary_skill: is_primary_skill || false,
      }])
      .select()
      .single();

    if (error) {
      console.error('Error adding applicant skill:', error);
      throw new Error(error.message);
    }

    return data;
  } catch (err: any) {
    console.error('Error in addApplicantSkill:', err);
    throw err;
  }
}

export async function createCustomSkillForApplicant(
  firebaseUid: string,
  skillName: string,
  proficiency_level?: string,
  years_experience?: number,
  is_primary_skill?: boolean
): Promise<ApplicantSkill> {
  try {
    const applicantId = await getApplicantId(firebaseUid);

    // Check if skill exists (case-insensitive)
    const { data: existingSkill } = await blogSupabase
      .from('skills_master')
      .select('skill_id')
      .ilike('skill_name', skillName)
      .maybeSingle();

    let skillId = existingSkill?.skill_id;

    // If skill doesn't exist, create it as custom
    if (!skillId) {
      const { data: newSkill, error: createError } = await blogSupabase
        .from('skills_master')
        .insert([{
          skill_name: skillName,
          skill_category: 'Custom',
        }])
        .select()
        .single();

      if (createError) {
        console.error('Error creating custom skill:', createError);
        throw new Error(createError.message);
      }

      skillId = newSkill.skill_id;
    }

    // Add skill to applicant
    const { data, error } = await blogSupabase
      .from('applicant_skills')
      .insert([{
        applicant_id: applicantId,
        skill_id: skillId,
        proficiency_level: proficiency_level || null,
        years_experience: years_experience || null,
        is_primary_skill: is_primary_skill || false,
      }])
      .select()
      .single();

    if (error) {
      console.error('Error adding skill to applicant:', error);
      throw new Error(error.message);
    }

    return data;
  } catch (err: any) {
    console.error('Error in createCustomSkillForApplicant:', err);
    throw err;
  }
}

export async function updateApplicantSkill(
  applicantSkillId: string,
  proficiency_level?: string,
  years_experience?: number,
  is_primary_skill?: boolean
): Promise<ApplicantSkill> {
  try {
    const { data, error } = await blogSupabase
      .from('applicant_skills')
      .update({
        proficiency_level: proficiency_level || null,
        years_experience: years_experience || null,
        is_primary_skill: is_primary_skill || false,
      })
      .eq('applicant_skill_id', applicantSkillId)
      .select()
      .single();

    if (error) {
      console.error('Error updating applicant skill:', error);
      throw new Error(error.message);
    }

    return data;
  } catch (err: any) {
    console.error('Error in updateApplicantSkill:', err);
    throw err;
  }
}

export async function deleteApplicantSkill(applicantSkillId: string): Promise<boolean> {
  try {
    const { error } = await blogSupabase
      .from('applicant_skills')
      .delete()
      .eq('applicant_skill_id', applicantSkillId);

    if (error) {
      console.error('Error deleting applicant skill:', error);
      throw new Error(error.message);
    }

    return true;
  } catch (err: any) {
    console.error('Error in deleteApplicantSkill:', err);
    throw err;
  }
}

// Languages Management
export async function getApplicantLanguages(firebaseUid: string): Promise<ApplicantLanguage[]> {
  try {
    const applicantId = await getApplicantId(firebaseUid);

    const { data, error } = await blogSupabase
      .from('applicant_languages')
      .select('*')
      .eq('applicant_id', applicantId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching applicant languages:', error);
      throw new Error(error.message);
    }

    return data || [];
  } catch (err: any) {
    console.error('Error in getApplicantLanguages:', err);
    throw err;
  }
}

export async function addApplicantLanguage(
  firebaseUid: string,
  languageCode: string,
  languageName: string,
  proficiency?: ApplicantLanguage['proficiency'],
): Promise<ApplicantLanguage> {
  try {
    const applicantId = await getApplicantId(firebaseUid);
    const code = languageCode.trim().toLowerCase();
    const name = languageName.trim();

    if (!code || !name) {
      throw new Error('Language code and name are required');
    }

    const { data, error } = await blogSupabase
      .from('applicant_languages')
      .upsert([
        {
          applicant_id: applicantId,
          language_code: code,
          language_name: name,
          proficiency: proficiency || null,
        },
      ], { onConflict: 'applicant_id,language_code' })
      .select()
      .single();

    if (error) {
      console.error('Error adding applicant language:', error);
      throw new Error(error.message);
    }

    return data as ApplicantLanguage;
  } catch (err: any) {
    console.error('Error in addApplicantLanguage:', err);
    throw err;
  }
}

export async function updateApplicantLanguage(
  languageId: string,
  updates: Partial<Pick<ApplicantLanguage, 'language_code' | 'language_name' | 'proficiency'>>,
): Promise<ApplicantLanguage> {
  try {
    const payload: any = { ...updates };
    if (payload.language_code) {
      payload.language_code = payload.language_code.trim().toLowerCase();
    }
    if (payload.language_name) {
      payload.language_name = payload.language_name.trim();
    }

    const { data, error } = await blogSupabase
      .from('applicant_languages')
      .update(payload)
      .eq('language_id', languageId)
      .select()
      .single();

    if (error) {
      console.error('Error updating applicant language:', error);
      throw new Error(error.message);
    }

    return data as ApplicantLanguage;
  } catch (err: any) {
    console.error('Error in updateApplicantLanguage:', err);
    throw err;
  }
}

export async function deleteApplicantLanguage(languageId: string): Promise<boolean> {
  try {
    const { error } = await blogSupabase
      .from('applicant_languages')
      .delete()
      .eq('language_id', languageId);

    if (error) {
      console.error('Error deleting applicant language:', error);
      throw new Error(error.message);
    }

    return true;
  } catch (err: any) {
    console.error('Error in deleteApplicantLanguage:', err);
    throw err;
  }
}

// Resume Management
export async function getApplicantResumes(firebaseUid: string): Promise<ApplicantResume[]> {
  try {
    const applicantId = await getApplicantId(firebaseUid);

    const { data, error } = await blogSupabase
      .from('applicant_resumes')
      .select('*')
      .eq('applicant_id', applicantId)
      .order('uploaded_at', { ascending: false });

    if (error) {
      console.error('Error fetching applicant resumes:', error);
      throw new Error(error.message);
    }

    const rows = data || [];
    const signed = await Promise.all(rows.map(async (resume) => {
      try {
        const { data: signedData, error: signedError } = await blogSupabase
          .storage
          .from(RESUME_BUCKET)
          .createSignedUrl(resume.resume_url, 60 * 60); // 1 hour

        if (signedError) {
          console.warn('Error creating signed URL for resume:', signedError.message);
        }

        return {
          ...resume,
          download_url: signedData?.signedUrl || null,
        } as ApplicantResume;
      } catch (e) {
        console.warn('Error signing resume URL:', e);
        return {
          ...resume,
          download_url: null,
        } as ApplicantResume;
      }
    }));

    return signed;
  } catch (err: any) {
    console.error('Error in getApplicantResumes:', err);
    throw err;
  }
}

export async function uploadApplicantResume(
  firebaseUid: string,
  file: File,
  makePrimary = false,
): Promise<ApplicantResume> {
  const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

  if (!file) {
    throw new Error('No file provided');
  }

  if (file.size > MAX_BYTES) {
    throw new Error('File is too large (max 10MB)');
  }

  const applicantId = await getApplicantId(firebaseUid);
  const extension = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() || 'pdf' : 'pdf';
  const path = `${applicantId}/${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await blogSupabase.storage
    .from(RESUME_BUCKET)
    .upload(path, file, {
      contentType: file.type || 'application/octet-stream',
      upsert: false,
    });

  if (uploadError) {
    console.error('Error uploading resume to storage:', uploadError);
    throw new Error(uploadError.message);
  }

  if (makePrimary) {
    await blogSupabase
      .from('applicant_resumes')
      .update({ is_primary: false })
      .eq('applicant_id', applicantId);
  }

  const { data, error } = await blogSupabase
    .from('applicant_resumes')
    .insert([
      {
        applicant_id: applicantId,
        resume_url: path,
        resume_name: file.name,
        is_primary: makePrimary,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error('Error inserting resume record:', error);
    // Clean up uploaded file to avoid orphans
    await blogSupabase.storage.from(RESUME_BUCKET).remove([path]);
    throw new Error(error.message);
  }

  const { data: signedData } = await blogSupabase
    .storage
    .from(RESUME_BUCKET)
    .createSignedUrl(path, 60 * 60);

  return {
    ...(data as ApplicantResume),
    download_url: signedData?.signedUrl || null,
  } as ApplicantResume;
}

export async function setPrimaryApplicantResume(firebaseUid: string, resumeId: string): Promise<boolean> {
  try {
    const applicantId = await getApplicantId(firebaseUid);

    await blogSupabase
      .from('applicant_resumes')
      .update({ is_primary: false })
      .eq('applicant_id', applicantId);

    const { error } = await blogSupabase
      .from('applicant_resumes')
      .update({ is_primary: true })
      .eq('resume_id', resumeId);

    if (error) {
      console.error('Error setting primary resume:', error);
      throw new Error(error.message);
    }

    return true;
  } catch (err: any) {
    console.error('Error in setPrimaryApplicantResume:', err);
    throw err;
  }
}

export async function deleteApplicantResume(resumeId: string): Promise<boolean> {
  try {
    // Fetch the record to know which storage object to delete
    const { data: record, error: fetchError } = await blogSupabase
      .from('applicant_resumes')
      .select('resume_url')
      .eq('resume_id', resumeId)
      .single();

    if (fetchError) {
      console.error('Error fetching resume for deletion:', fetchError);
      throw new Error(fetchError.message);
    }

    if (record?.resume_url) {
      const { error: storageError } = await blogSupabase
        .storage
        .from(RESUME_BUCKET)
        .remove([record.resume_url]);

      if (storageError) {
        console.error('Error deleting resume file from storage:', storageError);
        throw new Error(storageError.message);
      }
    }

    const { error } = await blogSupabase
      .from('applicant_resumes')
      .delete()
      .eq('resume_id', resumeId);

    if (error) {
      console.error('Error deleting resume record:', error);
      throw new Error(error.message);
    }

    return true;
  } catch (err: any) {
    console.error('Error in deleteApplicantResume:', err);
    throw err;
  }
}
