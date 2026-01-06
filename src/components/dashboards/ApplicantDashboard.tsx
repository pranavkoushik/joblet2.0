import { useState, useEffect, useMemo, useRef, type ChangeEvent } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { updateUserProfile } from '@/lib/firebaseAuth';
import { updateProfile } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { 
  getApplicantProfile, 
  updateApplicantProfile, 
  ApplicantProfile,
  getExperiences,
  createExperience,
  updateExperience,
  deleteExperience,
  Experience,
  getApplicantSkills,
  addApplicantSkill,
  createCustomSkillForApplicant,
  deleteApplicantSkill,
  ApplicantSkill,
  getApplicantLanguages,
  addApplicantLanguage,
  deleteApplicantLanguage,
  ApplicantLanguage,
  getApplicantResumes,
  uploadApplicantResume,
  deleteApplicantResume,
  setPrimaryApplicantResume,
  ApplicantResume
} from '@/lib/applicantService';
import ExperienceModal from './ExperienceModal';
import SkillForm from './SkillForm';
import { Trash2, Pencil, Star, X } from 'lucide-react';

const COMMON_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'hi', name: 'Hindi' },
  { code: 'zh', name: 'Chinese (Mandarin)' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'ar', name: 'Arabic' },
  { code: 'pt', name: 'Portuguese' },
];

const ApplicantDashboard = () => {
  const { userProfile, user, refreshUser } = useAuth();
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [applicantProfile, setApplicantProfile] = useState<ApplicantProfile | null>(null);

  // Form state for different sections
  const [displayName, setDisplayName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [currentJobTitle, setCurrentJobTitle] = useState('');
  const [currentCompany, setCurrentCompany] = useState('');
  const [seniorityLevel, setSeniorityLevel] = useState('');
  const [noticePeriod, setNoticePeriod] = useState(0);
  const [currentSalary, setCurrentSalary] = useState(0);
  const [salaryExpectation, setSalaryExpectation] = useState(0);
  const [salaryCurrency, setSalaryCurrency] = useState('USD');
  const [salaryVisibility, setSalaryVisibility] = useState('show');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [currentlyAcceptingOffers, setCurrentlyAcceptingOffers] = useState(false);
  const [preferredJobTypes, setPreferredJobTypes] = useState<string[]>([]);
  const [preferredRemoteOptions, setPreferredRemoteOptions] = useState<string[]>([]);
  const [willingToRelocate, setWillingToRelocate] = useState(false);
  const [visaSponsorshipNeeded, setVisaSponsorshipNeeded] = useState(false);
  
  // Experience state
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [isExperienceModalOpen, setIsExperienceModalOpen] = useState(false);
  const [editingExperience, setEditingExperience] = useState<Experience | null>(null);
  
  // Skills state
  const [applicantSkills, setApplicantSkills] = useState<ApplicantSkill[]>([]);
  const [isSkillFormOpen, setIsSkillFormOpen] = useState(false);
  const [skillsLoading, setSkillsLoading] = useState(false);
  const [skillsSaving, setSkillsSaving] = useState(false);
  const MAX_PRIMARY_SKILLS = 5;

  // Languages state
  const [applicantLanguages, setApplicantLanguages] = useState<ApplicantLanguage[]>([]);
  const [languagesLoading, setLanguagesLoading] = useState(false);
  const [languagesSaving, setLanguagesSaving] = useState(false);
  const [isLanguageFormOpen, setIsLanguageFormOpen] = useState(false);
  const [languageName, setLanguageName] = useState('');
  const [languageCode, setLanguageCode] = useState('');
  const [languageProficiency, setLanguageProficiency] = useState<'basic' | 'conversational' | 'professional' | 'native'>('professional');

  // Resumes state
  const [applicantResumes, setApplicantResumes] = useState<ApplicantResume[]>([]);
  const [resumesLoading, setResumesLoading] = useState(false);
  const [resumeUploading, setResumeUploading] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const initials = useMemo(() => {
    if (!userProfile?.displayName) return 'U';
    const parts = userProfile.displayName.trim().split(' ');
    return parts.length === 1
      ? parts[0].charAt(0).toUpperCase()
      : `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
  }, [userProfile?.displayName]);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setPhoneNumber(userProfile.phoneNumber || '');
    }
  }, [userProfile]);

  // Fetch applicant profile from Supabase
  useEffect(() => {
    const fetchApplicantProfile = async () => {
      if (user) {
        try {
          const profile = await getApplicantProfile(user.uid);
          setApplicantProfile(profile);
          if (profile) {
            setCurrentJobTitle(profile.current_job_title || '');
            setCurrentCompany(profile.current_company || '');
            setSeniorityLevel(profile.seniority_level || '');
            setNoticePeriod(profile.notice_period_days || 0);
            setCurrentSalary(profile.current_salary || 0);
            setSalaryExpectation(profile.salary_expectation_min || 0);
            setSalaryCurrency(profile.current_salary_currency || 'USD');
            setSalaryVisibility(profile.salary_visibility || 'show');
            setPortfolioUrl(profile.portfolio_url || '');
            setLinkedinUrl(profile.linkedin_url || '');
            setCurrentlyAcceptingOffers(profile.currently_accepting_offers || false);
            setPreferredJobTypes(profile.preferred_job_types || []);
            setPreferredRemoteOptions(profile.preferred_remote_options || []);
            setWillingToRelocate(profile.willing_to_relocate || false);
            setVisaSponsorshipNeeded(profile.visa_sponsorship_needed || false);
          }
        } catch (error) {
          console.error('Error fetching applicant profile:', error);
        }
      }
    };
    const loadExperiences = async () => {
      if (user) {
        try {
          const data = await getExperiences(user.uid);
          setExperiences(data);
        } catch (error) {
          console.error('Error loading experiences:', error);
        }
      }
    };
    const loadSkills = async () => {
      if (user) {
        try {
          setSkillsLoading(true);
          const data = await getApplicantSkills(user.uid);
          setApplicantSkills(data);
        } catch (error) {
          console.error('Error loading skills:', error);
        } finally {
          setSkillsLoading(false);
        }
      }
    };
    const loadLanguages = async () => {
      if (user) {
        try {
          setLanguagesLoading(true);
          const data = await getApplicantLanguages(user.uid);
          setApplicantLanguages(data);
        } catch (error) {
          console.error('Error loading languages:', error);
        } finally {
          setLanguagesLoading(false);
        }
      }
    };
    const loadResumes = async () => {
      if (user) {
        try {
          setResumesLoading(true);
          const data = await getApplicantResumes(user.uid);
          setApplicantResumes(data);
        } catch (error) {
          console.error('Error loading resumes:', error);
        } finally {
          setResumesLoading(false);
        }
      }
    };
    fetchApplicantProfile();
    loadExperiences();
    loadSkills();
    loadLanguages();
    loadResumes();
  }, [user]);

  const handleEdit = (section: string) => {
    setEditingSection(section);
  };

  const handleCancel = () => {
    setEditingSection(null);
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setPhoneNumber(userProfile.phoneNumber || '');
    }
    if (applicantProfile) {
      setCurrentJobTitle(applicantProfile.current_job_title || '');
      setCurrentCompany(applicantProfile.current_company || '');
      setSeniorityLevel(applicantProfile.seniority_level || '');
      setNoticePeriod(applicantProfile.notice_period_days || 0);
      setCurrentSalary(applicantProfile.current_salary || 0);
      setSalaryExpectation(applicantProfile.salary_expectation_min || 0);
      setSalaryCurrency(applicantProfile.current_salary_currency || 'USD');
      setSalaryVisibility(applicantProfile.salary_visibility || 'show');
      setPortfolioUrl(applicantProfile.portfolio_url || '');
      setLinkedinUrl(applicantProfile.linkedin_url || '');
      setCurrentlyAcceptingOffers(applicantProfile.currently_accepting_offers || false);
      setPreferredJobTypes(applicantProfile.preferred_job_types || []);
      setPreferredRemoteOptions(applicantProfile.preferred_remote_options || []);
      setWillingToRelocate(applicantProfile.willing_to_relocate || false);
      setVisaSponsorshipNeeded(applicantProfile.visa_sponsorship_needed || false);
    }
  };

  const handleSaveAbout = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await updateApplicantProfile(user.uid, {
        current_job_title: currentJobTitle,
        current_company: currentCompany,
        seniority_level: seniorityLevel,
        notice_period_days: noticePeriod,
      });
      const profile = await getApplicantProfile(user.uid);
      setApplicantProfile(profile);
      setEditingSection(null);
    } catch (error) {
      console.error('Error saving about section:', error);
      alert('Failed to save about section.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCompensation = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await updateApplicantProfile(user.uid, {
        current_salary: currentSalary,
        salary_expectation_min: salaryExpectation,
        current_salary_currency: salaryCurrency,
        salary_visibility: salaryVisibility,
      });
      const profile = await getApplicantProfile(user.uid);
      setApplicantProfile(profile);
      setEditingSection(null);
    } catch (error) {
      console.error('Error saving compensation:', error);
      alert('Failed to save compensation.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveContact = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await updateUserProfile(user.uid, { displayName, phoneNumber });
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName });
      }
      await refreshUser();
      setEditingSection(null);
    } catch (error) {
      console.error('Error saving contact:', error);
      alert('Failed to save contact.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveLinks = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await updateApplicantProfile(user.uid, {
        portfolio_url: portfolioUrl,
        linkedin_url: linkedinUrl,
      });
      const profile = await getApplicantProfile(user.uid);
      setApplicantProfile(profile);
      setEditingSection(null);
    } catch (error) {
      console.error('Error saving links:', error);
      alert('Failed to save links.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAvailability = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await updateApplicantProfile(user.uid, {
        currently_accepting_offers: currentlyAcceptingOffers,
      });
      const profile = await getApplicantProfile(user.uid);
      setApplicantProfile(profile);
      setEditingSection(null);
    } catch (error) {
      console.error('Error saving availability:', error);
      alert('Failed to save availability.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveWorkSetup = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await updateApplicantProfile(user.uid, {
        preferred_remote_options: preferredRemoteOptions,
        willing_to_relocate: willingToRelocate,
        visa_sponsorship_needed: visaSponsorshipNeeded,
      });
      const profile = await getApplicantProfile(user.uid);
      setApplicantProfile(profile);
      setEditingSection(null);
    } catch (error) {
      console.error('Error saving work setup:', error);
      alert('Failed to save work setup.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveJobTypes = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await updateApplicantProfile(user.uid, {
        preferred_job_types: preferredJobTypes,
      });
      const profile = await getApplicantProfile(user.uid);
      setApplicantProfile(profile);
      setEditingSection(null);
    } catch (error) {
      console.error('Error saving job types:', error);
      alert('Failed to save job types.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddExperience = () => {
    setEditingExperience(null);
    setIsExperienceModalOpen(true);
  };

  const handleEditExperience = (experience: Experience) => {
    setEditingExperience(experience);
    setIsExperienceModalOpen(true);
  };

  const handleSaveExperience = async (experienceData: Partial<Experience>) => {
    if (!user) return;
    
    try {
      if (editingExperience) {
        await updateExperience(editingExperience.experience_id, experienceData);
      } else {
        await createExperience(user.uid, experienceData);
      }
      
      // Reload experiences
      const data = await getExperiences(user.uid);
      setExperiences(data);
      setIsExperienceModalOpen(false);
      setEditingExperience(null);
    } catch (error) {
      console.error('Error saving experience:', error);
      throw error;
    }
  };

  const handleDeleteExperience = async (experienceId: string) => {
    if (!user) return;
    
    if (confirm('Are you sure you want to delete this experience?')) {
      try {
        await deleteExperience(experienceId);
        const data = await getExperiences(user.uid);
        setExperiences(data);
      } catch (error) {
        console.error('Error deleting experience:', error);
        alert('Failed to delete experience');
      }
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const handleAddSkill = async (skillId: string, skillName: string, proficiency: string, yearsExp: number, isPrimary: boolean) => {
    if (!user) return;
    
    setSkillsSaving(true);
    try {
      // Check if skillId is a UUID (existing skill) or a name (custom skill)
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(skillId);
      
      if (isUUID) {
        // Existing skill
        await addApplicantSkill(user.uid, skillId, proficiency, yearsExp || undefined, isPrimary);
      } else {
        // Custom skill - skillId is actually the skill name
        await createCustomSkillForApplicant(user.uid, skillName, proficiency, yearsExp || undefined, isPrimary);
      }
      
      // Reload skills
      const data = await getApplicantSkills(user.uid);
      setApplicantSkills(data);
    } catch (error) {
      console.error('Error adding skill:', error);
      throw error;
    } finally {
      setSkillsSaving(false);
    }
  };

  const handleDeleteSkill = async (applicantSkillId: string) => {
    if (!user) return;
    
    if (confirm('Are you sure you want to remove this skill?')) {
      try {
        await deleteApplicantSkill(applicantSkillId);
        const data = await getApplicantSkills(user.uid);
        setApplicantSkills(data);
      } catch (error) {
        console.error('Error deleting skill:', error);
        alert('Failed to remove skill');
      }
    }
  };

  const handleAddLanguage = async () => {
    if (!user) return;

    if (!languageName.trim() || !languageCode.trim()) {
      alert('Language name and code are required.');
      return;
    }

    setLanguagesSaving(true);
    try {
      await addApplicantLanguage(
        user.uid,
        languageCode,
        languageName,
        languageProficiency,
      );

      const data = await getApplicantLanguages(user.uid);
      setApplicantLanguages(data);
      setIsLanguageFormOpen(false);
      setLanguageName('');
      setLanguageCode('');
      setLanguageProficiency('professional');
    } catch (error) {
      console.error('Error adding language:', error);
      alert('Failed to save language. Please try again.');
    } finally {
      setLanguagesSaving(false);
    }
  };

  const handleDeleteLanguage = async (languageId: string) => {
    if (!user) return;

    if (confirm('Are you sure you want to remove this language?')) {
      try {
        await deleteApplicantLanguage(languageId);
        const data = await getApplicantLanguages(user.uid);
        setApplicantLanguages(data);
      } catch (error) {
        console.error('Error deleting language:', error);
        alert('Failed to remove language');
      }
    }
  };

  const handleSelectCommonLanguage = (code: string) => {
    const match = COMMON_LANGUAGES.find((lang) => lang.code === code);
    if (match) {
      setLanguageCode(match.code);
      setLanguageName(match.name);
    }
  };

  const resetLanguageForm = () => {
    setLanguageName('');
    setLanguageCode('');
    setLanguageProficiency('professional');
  };

  const handleResumeUpload = async (file: File) => {
    if (!user) return;
    setResumeError(null);

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (!allowedTypes.includes(file.type)) {
      setResumeError('Please upload a PDF or Word document (.pdf, .doc, .docx).');
      return;
    }

    setResumeUploading(true);
    try {
      await uploadApplicantResume(user.uid, file, applicantResumes.length === 0);
      const data = await getApplicantResumes(user.uid);
      setApplicantResumes(data);
    } catch (error: any) {
      console.error('Error uploading resume:', error);
      setResumeError(error?.message || 'Failed to upload resume.');
    } finally {
      setResumeUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteResume = async (resumeId: string) => {
    if (!user) return;

    if (confirm('Are you sure you want to delete this resume?')) {
      try {
        await deleteApplicantResume(resumeId);
        const data = await getApplicantResumes(user.uid);
        setApplicantResumes(data);
      } catch (error) {
        console.error('Error deleting resume:', error);
        alert('Failed to delete resume');
      }
    }
  };

  const handleSetPrimaryResume = async (resumeId: string) => {
    if (!user) return;
    try {
      await setPrimaryApplicantResume(user.uid, resumeId);
      const data = await getApplicantResumes(user.uid);
      setApplicantResumes(data);
    } catch (error) {
      console.error('Error setting primary resume:', error);
      alert('Failed to update primary resume');
    }
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleResumeUpload(file);
    }
  };

  const getProficiencyColor = (level?: string) => {
    switch (level) {
      case 'beginner':
        return 'bg-slate-100 text-slate-700';
      case 'intermediate':
        return 'bg-blue-100 text-blue-700';
      case 'advanced':
        return 'bg-purple-100 text-purple-700';
      case 'expert':
        return 'bg-amber-100 text-amber-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const getLanguageProficiencyColor = (level?: string) => {
    switch (level) {
      case 'basic':
        return 'bg-slate-100 text-slate-700';
      case 'conversational':
        return 'bg-green-100 text-green-700';
      case 'professional':
        return 'bg-blue-100 text-blue-700';
      case 'native':
        return 'bg-amber-100 text-amber-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const primarySkillCount = applicantSkills.filter(s => s.is_primary_skill).length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100">
      <div className="max-w-6xl mx-auto p-6 md:p-10">
        <div className="relative overflow-hidden rounded-2xl bg-white shadow-lg border border-slate-200">
          <div className="h-32 bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500" />

          <div className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between -mt-12 md:-mt-16 gap-4">
              <div className="flex items-center gap-4">
                <div className="h-24 w-24 rounded-full bg-white shadow-lg flex items-center justify-center text-3xl font-semibold text-slate-800 border-4 border-white">
                  {initials}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl md:text-3xl font-bold text-slate-900">{userProfile?.displayName || 'New Applicant'}</h1>
                    <span className="rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold px-2 py-1 border border-emerald-100">
                      {applicantProfile?.currently_accepting_offers ? 'Open to work' : 'Not open to work'}
                    </span>
                  </div>
                  <p className="text-slate-600 text-sm md:text-base mt-1">
                    {applicantProfile?.current_job_title || 'Add your role'}
                    {applicantProfile?.current_company ? ` @ ${applicantProfile.current_company}` : ''}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs uppercase text-slate-500">Profile strength</p>
                <p className="text-2xl font-bold text-slate-900">
                  {applicantProfile?.profile_completeness_percentage || 0}%
                </p>
                <p className="text-sm text-slate-600">Complete your profile to get better matches.</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs uppercase text-slate-500">Profile Views</p>
                <p className="text-2xl font-bold text-slate-900">{applicantProfile?.profile_views_count || 0}</p>
                <p className="text-sm text-slate-600">in the last 7 days</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs uppercase text-slate-500">Applications</p>
                <p className="text-2xl font-bold text-slate-900">0</p>
                <p className="text-sm text-slate-600">awaiting responses</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
              <div className="lg:col-span-2 space-y-6">
                {/* About Section */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-semibold text-slate-900">About</h2>
                    {editingSection === 'about' ? null : <Button variant="ghost" size="sm" onClick={() => handleEdit('about')}>Edit</Button>}
                  </div>
                  {editingSection === 'about' ? (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="jobTitle">Current Job Title</Label>
                        <Input
                          id="jobTitle"
                          type="text"
                          value={currentJobTitle}
                          onChange={(e) => setCurrentJobTitle(e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="company">Current Company</Label>
                        <Input
                          id="company"
                          type="text"
                          value={currentCompany}
                          onChange={(e) => setCurrentCompany(e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="seniority">Seniority Level</Label>
                        <Select onValueChange={setSeniorityLevel} value={seniorityLevel}>
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="Select seniority level" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="student">Student</SelectItem>
                            <SelectItem value="entry">Entry</SelectItem>
                            <SelectItem value="mid">Mid-level</SelectItem>
                            <SelectItem value="senior">Senior</SelectItem>
                            <SelectItem value="manager">Manager</SelectItem>
                            <SelectItem value="director">Director</SelectItem>
                            <SelectItem value="executive">Executive</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="noticePeriod">Notice Period (days)</Label>
                        <Input
                          id="noticePeriod"
                          type="number"
                          value={noticePeriod}
                          onChange={(e) => setNoticePeriod(parseInt(e.target.value) || 0)}
                          className="mt-1"
                        />
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button onClick={handleSaveAbout} disabled={loading} size="sm">
                          {loading ? 'Saving...' : 'Save'}
                        </Button>
                        <Button variant="outline" onClick={handleCancel} size="sm">Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Current Role</p>
                        <p className="text-slate-700">{applicantProfile?.current_job_title || 'Not provided'}</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Company</p>
                        <p className="text-slate-700">{applicantProfile?.current_company || 'Not provided'}</p>
                      </div>
                      {applicantProfile?.seniority_level && (
                        <div>
                          <p className="text-sm font-semibold text-slate-800">Seniority Level</p>
                          <p className="text-slate-700">{applicantProfile.seniority_level.charAt(0).toUpperCase() + applicantProfile.seniority_level.slice(1)}</p>
                        </div>
                      )}
                      {applicantProfile?.notice_period_days && applicantProfile.notice_period_days > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-slate-800">Notice Period</p>
                          <p className="text-slate-700">{applicantProfile.notice_period_days} days</p>
                        </div>
                      )}
                    </div>
                  )}
                </section>

                {/* Compensation & Salary Section */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-semibold text-slate-900">Compensation & Salary</h2>
                    {editingSection === 'compensation' ? null : <Button variant="ghost" size="sm" onClick={() => handleEdit('compensation')}>Edit</Button>}
                  </div>
                  {editingSection === 'compensation' ? (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="currentSalary">Current Salary</Label>
                        <Input
                          id="currentSalary"
                          type="number"
                          value={currentSalary}
                          onChange={(e) => setCurrentSalary(parseInt(e.target.value) || 0)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="salaryExpectation">Expected Salary</Label>
                        <Input
                          id="salaryExpectation"
                          type="number"
                          value={salaryExpectation}
                          onChange={(e) => setSalaryExpectation(parseInt(e.target.value) || 0)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="currency">Currency</Label>
                        <Select onValueChange={setSalaryCurrency} value={salaryCurrency}>
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="USD">USD</SelectItem>
                            <SelectItem value="EUR">EUR</SelectItem>
                            <SelectItem value="GBP">GBP</SelectItem>
                            <SelectItem value="INR">INR</SelectItem>
                            <SelectItem value="AUD">AUD</SelectItem>
                            <SelectItem value="CAD">CAD</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="visibility">Salary Visibility</Label>
                        <Select onValueChange={setSalaryVisibility} value={salaryVisibility}>
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="public">Public</SelectItem>
                            <SelectItem value="recruiters_only">Recruiters Only</SelectItem>
                            <SelectItem value="private">Private</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button onClick={handleSaveCompensation} disabled={loading} size="sm">
                          {loading ? 'Saving...' : 'Save'}
                        </Button>
                        <Button variant="outline" onClick={handleCancel} size="sm">Cancel</Button>
                      </div>
                    </div>
                  ) : (
                  <div className="space-y-3">
                    {applicantProfile?.current_salary && applicantProfile.current_salary > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Current Salary</p>
                        <p className="text-slate-700">{applicantProfile.current_salary_currency || 'USD'} {applicantProfile.current_salary.toLocaleString()}</p>
                      </div>
                    )}
                    {applicantProfile?.salary_expectation_min && applicantProfile.salary_expectation_min > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Expected Salary</p>
                        <p className="text-slate-700">{applicantProfile.current_salary_currency || 'USD'} {applicantProfile.salary_expectation_min.toLocaleString()}+</p>
                      </div>
                    )}
                    {applicantProfile?.salary_visibility && (
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Salary Visibility</p>
                        <p className="text-slate-700 capitalize">{applicantProfile.salary_visibility.replace('_', ' ')}</p>
                      </div>
                    )}
                    {!applicantProfile?.current_salary && !applicantProfile?.salary_expectation_min && (
                      <p className="text-slate-500 text-sm italic">Salary information not provided</p>
                    )}
                  </div>
                  )}
                </section>

                {/* Experience Section */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-900">Experience</h2>
                    <Button variant="ghost" size="sm" onClick={handleAddExperience}>Add</Button>
                  </div>
                  {experiences.length === 0 ? (
                    <div className="text-slate-600 text-sm">No experience added yet. Add your work history to showcase your background.</div>
                  ) : (
                    <div className="space-y-4">
                      {experiences.map((exp) => (
                        <div key={exp.experience_id} className="border border-slate-200 rounded-lg p-4 hover:border-slate-300 transition-colors">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <h3 className="font-semibold text-slate-900">{exp.job_title}</h3>
                              <p className="text-sm text-slate-700">{exp.company_name}</p>
                              <p className="text-xs text-slate-500 mt-1">
                                {exp.employment_type && <span className="capitalize">{exp.employment_type}</span>}
                                {exp.employment_type && (exp.start_date || exp.is_current) && ' • '}
                                {exp.start_date && (
                                  <>
                                    {formatDate(exp.start_date)} - {exp.is_current ? 'Present' : (exp.end_date ? formatDate(exp.end_date) : 'N/A')}
                                    {exp.years_of_experience && ` (${exp.years_of_experience} yrs)`}
                                  </>
                                )}
                              </p>
                              {exp.location && <p className="text-xs text-slate-500">{exp.location}</p>}
                            </div>
                            <div className="flex gap-1">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleEditExperience(exp)}
                                className="h-8 w-8 p-0"
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleDeleteExperience(exp.experience_id)}
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          {exp.description && (
                            <p className="text-sm text-slate-600 mt-2">{exp.description}</p>
                          )}
                          {exp.achievements && exp.achievements.length > 0 && (
                            <div className="mt-2">
                              <p className="text-xs font-semibold text-slate-700 mb-1">Key Achievements:</p>
                              <ul className="text-sm text-slate-600 space-y-0.5">
                                {exp.achievements.map((achievement, idx) => (
                                  <li key={idx} className="text-xs">• {achievement}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Skills Section */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-semibold text-slate-900">Skills</h2>
                    {!isSkillFormOpen && <Button variant="ghost" size="sm" onClick={() => setIsSkillFormOpen(true)}>Add</Button>}
                  </div>
                  
                  {skillsLoading ? (
                    <div className="text-slate-500 text-sm">Loading skills...</div>
                  ) : applicantSkills.length === 0 ? (
                    <div className="text-slate-600 text-sm">No skills added yet. Add your skills to showcase your expertise.</div>
                  ) : (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {applicantSkills.map((skill) => (
                        <div
                          key={skill.applicant_skill_id}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm border ${
                            skill.is_primary_skill
                              ? 'bg-blue-50 border-blue-200 text-blue-900'
                              : 'bg-slate-50 border-slate-200 text-slate-900'
                          } group`}
                        >
                          {skill.is_primary_skill && <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />}
                          <div className="flex flex-col">
                            <span className="font-medium leading-none">{skill.skill_name}</span>
                            {(skill.proficiency_level || skill.years_experience) && (
                              <span className="text-xs leading-none mt-1 text-slate-600">
                                {skill.proficiency_level && (
                                  <span className={`inline-block px-1.5 py-0.5 rounded text-xs mr-1 ${getProficiencyColor(skill.proficiency_level)}`}>
                                    {skill.proficiency_level.charAt(0).toUpperCase() + skill.proficiency_level.slice(1)}
                                  </span>
                                )}
                                {skill.years_experience ? `${skill.years_experience}y` : ''}
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => handleDeleteSkill(skill.applicant_skill_id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-600 ml-1"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {isSkillFormOpen && (
                    <SkillForm
                      isOpen={isSkillFormOpen}
                      onClose={() => setIsSkillFormOpen(false)}
                      onAddSkill={handleAddSkill}
                      primarySkillCount={primarySkillCount}
                      maxPrimarySkills={MAX_PRIMARY_SKILLS}
                      loading={skillsSaving}
                    />
                  )}
                </section>

                {/* Languages Section */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-semibold text-slate-900">Languages</h2>
                    {!isLanguageFormOpen && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          resetLanguageForm();
                          setIsLanguageFormOpen(true);
                        }}
                      >
                        Add
                      </Button>
                    )}
                  </div>

                  {languagesLoading ? (
                    <div className="text-slate-500 text-sm">Loading languages...</div>
                  ) : applicantLanguages.length === 0 ? (
                    <div className="text-slate-600 text-sm">No languages added yet. Let recruiters know what languages you speak.</div>
                  ) : (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {applicantLanguages.map((lang) => (
                        <div
                          key={lang.language_id}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm border bg-slate-50 border-slate-200 text-slate-900 group"
                        >
                          <div className="flex flex-col">
                            <span className="font-medium leading-none">{lang.language_name}</span>
                            <span className="text-xs text-slate-500 mt-1 uppercase">{lang.language_code}</span>
                          </div>
                          {lang.proficiency && (
                            <span className={`inline-block px-1.5 py-0.5 rounded text-xs ${getLanguageProficiencyColor(lang.proficiency)}`}>
                              {lang.proficiency.charAt(0).toUpperCase() + lang.proficiency.slice(1)}
                            </span>
                          )}
                          <button
                            onClick={() => handleDeleteLanguage(lang.language_id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-600 ml-1"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {isLanguageFormOpen && (
                    <div className="border-t border-slate-200 bg-slate-50 p-4 rounded-b-lg space-y-4 mt-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="md:col-span-2 space-y-3">
                          <div>
                            <Label htmlFor="language-quick">Quick pick</Label>
                            <Select
                              value={COMMON_LANGUAGES.some((lang) => lang.code === languageCode) ? languageCode : undefined}
                              onValueChange={(value) => handleSelectCommonLanguage(value)}
                            >
                              <SelectTrigger className="mt-1" id="language-quick">
                                <SelectValue placeholder="Choose a common language" />
                              </SelectTrigger>
                              <SelectContent>
                                {COMMON_LANGUAGES.map((lang) => (
                                  <SelectItem key={lang.code} value={lang.code}>
                                    {lang.name} ({lang.code})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <Label htmlFor="languageName">Language Name</Label>
                              <Input
                                id="languageName"
                                type="text"
                                value={languageName}
                                onChange={(e) => setLanguageName(e.target.value)}
                                placeholder="e.g., English"
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <Label htmlFor="languageCode">Language Code</Label>
                              <Input
                                id="languageCode"
                                type="text"
                                value={languageCode}
                                onChange={(e) => setLanguageCode(e.target.value.trim().toLowerCase())}
                                placeholder="e.g., en"
                                className="mt-1"
                                maxLength={10}
                              />
                              <p className="text-xs text-slate-500 mt-1">Use an ISO code like en, es, fr.</p>
                            </div>
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="languageProficiency">Proficiency</Label>
                          <Select
                            value={languageProficiency}
                            onValueChange={(value) =>
                              setLanguageProficiency(
                                value as 'basic' | 'conversational' | 'professional' | 'native'
                              )
                            }
                          >
                            <SelectTrigger className="mt-1" id="languageProficiency">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="basic">Basic</SelectItem>
                              <SelectItem value="conversational">Conversational</SelectItem>
                              <SelectItem value="professional">Professional</SelectItem>
                              <SelectItem value="native">Native</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <Button
                          onClick={handleAddLanguage}
                          disabled={languagesSaving}
                          size="sm"
                          className="flex-1 md:flex-none"
                        >
                          {languagesSaving ? 'Saving...' : 'Save Language'}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            resetLanguageForm();
                            setIsLanguageFormOpen(false);
                          }}
                          size="sm"
                          className="flex-1 md:flex-none"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </section>

                {/* Resumes Section */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-900">Resumes</h2>
                      <p className="text-xs text-slate-500">PDF or Word documents only. Max 10MB.</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        className="hidden"
                        onChange={handleFileInputChange}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={resumeUploading}
                      >
                        {resumeUploading ? 'Uploading...' : 'Upload'}
                      </Button>
                    </div>
                  </div>

                  {resumeError && (
                    <div className="mb-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
                      {resumeError}
                    </div>
                  )}

                  {resumesLoading ? (
                    <div className="text-slate-500 text-sm">Loading resumes...</div>
                  ) : applicantResumes.length === 0 ? (
                    <div className="text-slate-600 text-sm">No resumes uploaded yet. Upload your resume to apply for jobs.</div>
                  ) : (
                    <div className="space-y-3">
                      {applicantResumes.map((resume) => (
                        <div
                          key={resume.resume_id}
                          className="border border-slate-200 rounded-lg p-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-slate-900">{resume.resume_name || 'Resume'}</p>
                              {resume.is_primary && (
                                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-full px-2 py-0.5">
                                  Primary
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500">
                              {resume.uploaded_at
                                ? `Uploaded ${new Date(resume.uploaded_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                                : 'Uploaded'}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {resume.download_url && (
                              <a
                                href={resume.download_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center px-3 py-1.5 text-sm font-medium border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50"
                              >
                                View
                              </a>
                            )}
                            {!resume.is_primary && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleSetPrimaryResume(resume.resume_id)}
                                disabled={resumeUploading}
                              >
                                Make Primary
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteResume(resume.resume_id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              disabled={resumeUploading}
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              <div className="space-y-6">
                {/* Contact Section */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-900">Contact</h2>
                    {editingSection === 'contact' ? null : <Button variant="ghost" size="sm" onClick={() => handleEdit('contact')}>Edit</Button>}
                  </div>
                  {editingSection === 'contact' ? (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="displayName">Name</Label>
                        <Input
                          id="displayName"
                          type="text"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label>Email (cannot be changed)</Label>
                        <p className="text-sm text-slate-600 mt-1">{userProfile?.email}</p>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button onClick={handleSaveContact} disabled={loading} size="sm">
                          {loading ? 'Saving...' : 'Save'}
                        </Button>
                        <Button variant="outline" onClick={handleCancel} size="sm">Cancel</Button>
                      </div>
                    </div>
                  ) : (
                  <div className="text-sm text-slate-700 space-y-2">
                    <div>
                      <p className="font-semibold text-slate-800">Email</p>
                      <p className="text-slate-600 break-all">{userProfile?.email}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">Phone</p>
                      <p className="text-slate-600">{userProfile?.phoneNumber || 'Not provided'}</p>
                    </div>
                  </div>
                  )}
                </section>

                {/* Links Section */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-900">Links</h2>
                    {editingSection === 'links' ? null : <Button variant="ghost" size="sm" onClick={() => handleEdit('links')}>Edit</Button>}
                  </div>
                  {editingSection === 'links' ? (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="portfolio">Portfolio URL</Label>
                        <Input
                          id="portfolio"
                          type="url"
                          value={portfolioUrl}
                          onChange={(e) => setPortfolioUrl(e.target.value)}
                          placeholder="https://yourportfolio.com"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="linkedin">LinkedIn URL</Label>
                        <Input
                          id="linkedin"
                          type="url"
                          value={linkedinUrl}
                          onChange={(e) => setLinkedinUrl(e.target.value)}
                          placeholder="https://linkedin.com/in/yourprofile"
                          className="mt-1"
                        />
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button onClick={handleSaveLinks} disabled={loading} size="sm">
                          {loading ? 'Saving...' : 'Save'}
                        </Button>
                        <Button variant="outline" onClick={handleCancel} size="sm">Cancel</Button>
                      </div>
                    </div>
                  ) : (
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Portfolio</p>
                      {applicantProfile?.portfolio_url ? (
                        <a className="text-sky-700 hover:underline text-sm block" href={applicantProfile.portfolio_url} target="_blank" rel="noopener noreferrer">
                          {applicantProfile.portfolio_url}
                        </a>
                      ) : (
                        <p className="text-slate-500 text-sm">Not provided</p>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">LinkedIn</p>
                      {applicantProfile?.linkedin_url ? (
                        <a className="text-sky-700 hover:underline text-sm block" href={applicantProfile.linkedin_url} target="_blank" rel="noopener noreferrer">
                          {applicantProfile.linkedin_url}
                        </a>
                      ) : (
                        <p className="text-slate-500 text-sm">Not provided</p>
                      )}
                    </div>
                  </div>
                  )}
                </section>

                {/* Work Setup & Preferences Section */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-900">Work Setup</h2>
                    {editingSection === 'worksetup' ? null : <Button variant="ghost" size="sm" onClick={() => handleEdit('worksetup')}>Edit</Button>}
                  </div>
                  {editingSection === 'worksetup' ? (
                    <div className="space-y-4">
                      <div>
                        <Label>Preferred Work Setup</Label>
                        <div className="flex flex-wrap gap-4 mt-2">
                          {['Remote', 'Hybrid', 'On-site'].map(option => (
                            <div key={option} className="flex items-center space-x-2">
                              <Checkbox 
                                id={`remote-${option}`}
                                checked={preferredRemoteOptions.includes(option)} 
                                onCheckedChange={() => {
                                  setPreferredRemoteOptions(prev => 
                                    prev.includes(option) ? prev.filter(o => o !== option) : [...prev, option]
                                  );
                                }}
                              />
                              <Label htmlFor={`remote-${option}`} className="font-normal">{option}</Label>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="relocate"
                          checked={willingToRelocate} 
                          onCheckedChange={(checked) => setWillingToRelocate(checked as boolean)}
                        />
                        <Label htmlFor="relocate" className="font-normal">Willing to Relocate</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="visa"
                          checked={visaSponsorshipNeeded} 
                          onCheckedChange={(checked) => setVisaSponsorshipNeeded(checked as boolean)}
                        />
                        <Label htmlFor="visa" className="font-normal">Visa Sponsorship Needed</Label>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button onClick={handleSaveWorkSetup} disabled={loading} size="sm">
                          {loading ? 'Saving...' : 'Save'}
                        </Button>
                        <Button variant="outline" onClick={handleCancel} size="sm">Cancel</Button>
                      </div>
                    </div>
                  ) : (
                  <div className="space-y-2 text-sm">
                    {applicantProfile?.preferred_remote_options && applicantProfile.preferred_remote_options.length > 0 && (
                      <div>
                        <p className="font-semibold text-slate-800">Preferred Setup</p>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {applicantProfile.preferred_remote_options.map((option) => (
                            <span key={option} className="rounded-full bg-blue-50 text-blue-700 px-2 py-0.5 text-xs border border-blue-200">
                              {option}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-slate-800">Willing to Relocate</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full inline-block ${applicantProfile?.willing_to_relocate ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                        {applicantProfile?.willing_to_relocate ? 'Yes' : 'No'}
                      </span>
                    </div>
                    {applicantProfile?.relocation_locations && applicantProfile.relocation_locations.length > 0 && (
                      <div>
                        <p className="font-semibold text-slate-800">Preferred Cities</p>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {applicantProfile.relocation_locations.map((city) => (
                            <span key={city} className="rounded-full bg-purple-50 text-purple-700 px-2 py-0.5 text-xs border border-purple-200">
                              {city}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-slate-800">Visa Sponsorship</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full inline-block ${applicantProfile?.visa_sponsorship_needed ? 'bg-orange-50 text-orange-700 border border-orange-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                        {applicantProfile?.visa_sponsorship_needed ? 'Needed' : 'Not needed'}
                      </span>
                    </div>
                  </div>
                  )}
                </section>

                {/* Job Types Section */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-900">Job Types</h2>
                    {editingSection === 'jobtypes' ? null : <Button variant="ghost" size="sm" onClick={() => handleEdit('jobtypes')}>Edit</Button>}
                  </div>
                  {editingSection === 'jobtypes' ? (
                    <div className="space-y-4">
                      <div>
                        <Label>Preferred Job Types</Label>
                        <div className="flex flex-wrap gap-4 mt-2">
                          {['Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary'].map(type => (
                            <div key={type} className="flex items-center space-x-2">
                              <Checkbox 
                                id={`jobtype-${type}`}
                                checked={preferredJobTypes.includes(type)} 
                                onCheckedChange={() => {
                                  setPreferredJobTypes(prev => 
                                    prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
                                  );
                                }}
                              />
                              <Label htmlFor={`jobtype-${type}`} className="font-normal">{type}</Label>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button onClick={handleSaveJobTypes} disabled={loading} size="sm">
                          {loading ? 'Saving...' : 'Save'}
                        </Button>
                        <Button variant="outline" onClick={handleCancel} size="sm">Cancel</Button>
                      </div>
                    </div>
                  ) : (
                  <div>
                  {applicantProfile?.preferred_job_types && applicantProfile.preferred_job_types.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {applicantProfile.preferred_job_types.map((type) => (
                        <span key={type} className="rounded-full bg-green-50 text-green-700 px-2 py-0.5 text-xs border border-green-200">
                          {type}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500 text-sm italic">No job types specified</p>
                  )}
                  </div>
                  )}
                </section>

                {/* Availability Section */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-900">Availability</h2>
                    {editingSection === 'availability' ? null : <Button variant="ghost" size="sm" onClick={() => handleEdit('availability')}>Edit</Button>}
                  </div>
                  {editingSection === 'availability' ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <input
                          id="accepting"
                          type="checkbox"
                          checked={currentlyAcceptingOffers}
                          onChange={(e) => setCurrentlyAcceptingOffers(e.target.checked)}
                          className="h-4 w-4"
                        />
                        <Label htmlFor="accepting" className="cursor-pointer">Currently accepting job offers</Label>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button onClick={handleSaveAvailability} disabled={loading} size="sm">
                          {loading ? 'Saving...' : 'Save'}
                        </Button>
                        <Button variant="outline" onClick={handleCancel} size="sm">Cancel</Button>
                      </div>
                    </div>
                  ) : (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-800">Open to Offers</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${applicantProfile?.currently_accepting_offers ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                        {applicantProfile?.currently_accepting_offers ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                  )}
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <ExperienceModal
        isOpen={isExperienceModalOpen}
        onClose={() => {
          setIsExperienceModalOpen(false);
          setEditingExperience(null);
        }}
        onSave={handleSaveExperience}
        experience={editingExperience}
      />
    </div>
  );
};

export default ApplicantDashboard;
