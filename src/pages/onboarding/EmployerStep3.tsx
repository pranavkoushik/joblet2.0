import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth-context';
import { useState } from 'react';
import { Loader2, Building, User, Mail } from 'lucide-react';
import { createRecruiterProfile } from '@/lib/firebaseAuth';

interface EmployerStep3Props {
  onBack: () => void;
  defaultValues: any;
}

export function EmployerStep3({ onBack, defaultValues }: EmployerStep3Props) {
  const navigate = useNavigate();
  const { user } = useAuth(); // Get the authenticated user
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
            user_id: user.uid, // Add user ID to the data
        };
        // Use the new function to create the profile in Firestore
        await createRecruiterProfile(user.uid, finalData);

        navigate('/employer/dashboard'); // Redirect to employer dashboard

    } catch (err: any) {
        setError(err.message || 'Failed to complete onboarding.');
    } finally {
        setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ready to Go!</CardTitle>
        <CardDescription>Review your details and start posting jobs.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-4 grid gap-4">
            <h3 className="font-semibold">Onboarding Summary</h3>
            <div className="flex items-center">
                <Building className="h-5 w-5 mr-3 text-muted-foreground" />
                <span className="text-sm">Company ID: {defaultValues.company_id}</span>
            </div>
             <div className="flex items-center">
                <User className="h-5 w-5 mr-3 text-muted-foreground" />
                <span className="text-sm capitalize">Role: {defaultValues.recruiter_type?.replace('_', ' ')}</span>
            </div>
             <div className="flex items-center">
                <Mail className="h-5 w-5 mr-3 text-muted-foreground" />
                <span className="text-sm capitalize">Contact via: {defaultValues.preferred_contact_method}</span>
            </div>
        </div>

        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4" role="alert">
            <p className="font-bold">Initial Limits</p>
            <p className="text-sm">You are starting with a limit of <strong>10</strong> total job posts and <strong>5</strong> active jobs.</p>
        </div>
        
        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex justify-between">
            <Button type="button" variant="outline" onClick={onBack}>Back</Button>
            <Button onClick={handleFinish} disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Complete Onboarding
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
