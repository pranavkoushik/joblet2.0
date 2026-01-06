import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface EmployerStep2Props {
  onNext: (data: any) => void;
  onBack: () => void;
  defaultValues: any;
}

export function EmployerStep2({ onNext, onBack, defaultValues }: EmployerStep2Props) {
  const [recruiterType, setRecruiterType] = useState(defaultValues.recruiter_type || 'hiring_manager');
  const [preferredContactMethod, setPreferredContactMethod] = useState(defaultValues.preferred_contact_method || 'email');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext({ 
      recruiter_type: recruiterType,
      preferred_contact_method: preferredContactMethod,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recruiter Profile</CardTitle>
        <CardDescription>Tell us a bit about your role.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-6">
          <div className="grid gap-2">
            <Label>You are a...</Label>
            <RadioGroup value={recruiterType} onValueChange={(v: 'agency' | 'hiring_manager') => setRecruiterType(v)} className="mt-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="hiring_manager" id="hm" />
                <Label htmlFor="hm">Hiring Manager (I hire for my own company)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="agency" id="agency" />
                <Label htmlFor="agency">Agency Recruiter (I hire for multiple companies)</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="grid gap-2">
            <Label>Preferred Contact Method</Label>
             <RadioGroup value={preferredContactMethod} onValueChange={(v: 'email' | 'phone' | 'platform') => setPreferredContactMethod(v)} className="mt-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="email" id="email" />
                <Label htmlFor="email">Email</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="phone" id="phone" />
                <Label htmlFor="phone">Phone</Label>
              </div>
               <div className="flex items-center space-x-2">
                <RadioGroupItem value="platform" id="platform" />
                <Label htmlFor="platform">Platform Messaging</Label>
              </div>
            </RadioGroup>
          </div>
          
          <div className="flex justify-between mt-4">
            <Button type="button" variant="outline" onClick={onBack}>Back</Button>
            <Button type="submit">Next</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
