import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getIndustries, Industry } from '@/lib/applicantService';

interface ApplicantStep1Props {
  onNext: (data: any) => void;
}

export function ApplicantStep1({ onNext }: ApplicantStep1Props) {
  const [currentJobTitle, setCurrentJobTitle] = useState('');
  const [currentCompany, setCurrentCompany] = useState('');
  const [industryId, setIndustryId] = useState('');
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [loadingIndustries, setLoadingIndustries] = useState(true);

  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const data = await getIndustries();
        setIndustries(data);
      } catch (error) {
        console.error('Failed to load industries:', error);
      } finally {
        setLoadingIndustries(false);
      }
    };
    fetchIndustries();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext({ 
      current_job_title: currentJobTitle, 
      current_company: currentCompany,
      industry_id: industryId || null
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Professional Identity</CardTitle>
        <CardDescription>Let's start with your current role.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="current-job-title">Current Job Title</Label>
            <Input id="current-job-title" placeholder="e.g., Software Engineer" required value={currentJobTitle} onChange={(e) => setCurrentJobTitle(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="current-company">Company</Label>
            <Input id="current-company" placeholder="e.g., Acme Inc." required value={currentCompany} onChange={(e) => setCurrentCompany(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="industry">Industry (Optional)</Label>
            <Select onValueChange={setIndustryId} value={industryId} disabled={loadingIndustries}>
              <SelectTrigger>
                <SelectValue placeholder={loadingIndustries ? "Loading industries..." : "Select your industry"} />
              </SelectTrigger>
              <SelectContent>
                {industries.map((industry) => (
                  <SelectItem key={industry.industry_id} value={industry.industry_id}>
                    {industry.industry_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full bg-primary text-white hover:bg-primary/90">Next</Button>
        </form>
      </CardContent>
    </Card>
  );
}
