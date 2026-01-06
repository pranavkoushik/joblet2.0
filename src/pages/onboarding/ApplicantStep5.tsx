import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/lib/auth-context';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { createApplicantProfile } from '@/lib/applicantService';
import { updateUserProfile } from '@/lib/firebaseAuth';

interface ApplicantStep5Props {
  onBack: () => void;
  defaultValues: any;
}

export function ApplicantStep5({ onBack, defaultValues }: ApplicantStep5Props) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate profile completeness
  const profileCompleteness = (() => {
      let score = 0;
      const fieldWeights: Record<string, number> = {
        current_job_title: 8,
        current_company: 5,
        seniority_level: 8,
        current_salary: 5,
        salary_expectation_min: 8,
        preferred_job_types: 5,
        preferred_remote_options: 5,
        notice_period_days: 8,
        willing_to_relocate: 5,
        visa_sponsorship_needed: 5,
        portfolio_url: 5,
        linkedin_url: 5,
        currently_accepting_offers: 8,
      };

      Object.entries(fieldWeights).forEach(([key, weight]) => {
        const value = (defaultValues as any)[key];
        if (value !== null && value !== undefined && value !== '' && value !== false && (Array.isArray(value) ? value.length > 0 : true)) {
          score += weight;
        }
      });

      return Math.min(score, 100);
  })();

  const handleFinish = async () => {
    if (!user) {
        setError("You must be logged in to complete onboarding.");
        return;
    }
    setLoading(true);
    setError(null);
    try {
        const finalData = { 
            ...defaultValues, 
            profile_completeness_percentage: profileCompleteness 
        };
        
        // Create the applicant profile in Supabase
        await createApplicantProfile(user.uid, finalData);

        // Update Firestore user profile to mark onboarding as complete
        await updateUserProfile(user.uid, {
            currentJobTitle: defaultValues.current_job_title,
            currentCompany: defaultValues.current_company,
        });

        navigate('/dashboard');

    } catch (err: any) {
        setError(err.message || 'Failed to complete onboarding.');
    } finally {
        setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Review Your Profile</CardTitle>
        <CardDescription>Here's a summary of your profile. You can edit individual sections from your dashboard later.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div>
            <Label>Profile Completeness</Label>
            <div className="flex items-center gap-4 mt-2">
                <Progress value={profileCompleteness} className="w-[60%]" />
                <span className="font-semibold">{profileCompleteness}%</span>
            </div>
            <p className="text-xs text-slate-500 mt-2">Complete more sections to improve your profile visibility to recruiters.</p>
        </div>

        <div className="space-y-4 bg-slate-50 rounded-lg p-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500 uppercase">Job Title</p>
              <p className="font-semibold text-slate-900">{defaultValues.current_job_title || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase">Company</p>
              <p className="font-semibold text-slate-900">{defaultValues.current_company || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase">Seniority</p>
              <p className="font-semibold text-slate-900">{defaultValues.seniority_level ? defaultValues.seniority_level.charAt(0).toUpperCase() + defaultValues.seniority_level.slice(1) : '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase">Notice Period</p>
              <p className="font-semibold text-slate-900">{defaultValues.notice_period_days ? `${defaultValues.notice_period_days} days` : '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase">Expected Salary</p>
              <p className="font-semibold text-slate-900">{defaultValues.salary_expectation_min ? `${defaultValues.current_salary_currency} ${defaultValues.salary_expectation_min.toLocaleString()}` : '—'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase">Open to Offers</p>
              <p className="font-semibold text-slate-900">{defaultValues.currently_accepting_offers ? 'Yes' : 'No'}</p>
            </div>
          </div>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex justify-between">
            <Button type="button" variant="outline" onClick={onBack}>Back</Button>
            <Button onClick={handleFinish} disabled={loading} className="bg-primary text-white hover:bg-primary/90">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Complete & Go to Dashboard
            </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-4">
            By finishing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </CardContent>
    </Card>
  );
}
