import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

interface ApplicantStep2Props {
  onNext: (data: any) => void;
  onBack: () => void;
  defaultValues: any;
}

const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary'];
const remoteOptions = ['Remote', 'Hybrid', 'On-site'];

export function ApplicantStep2({ onNext, onBack, defaultValues }: ApplicantStep2Props) {
  const [seniorityLevel, setSeniorityLevel] = useState(defaultValues.seniority_level || '');
  const [currentSalary, setCurrentSalary] = useState(defaultValues.current_salary || '');
  const [currentSalaryCurrency, setCurrentSalaryCurrency] = useState(defaultValues.current_salary_currency || 'USD');
  const [salaryExpectationMin, setSalaryExpectationMin] = useState(defaultValues.salary_expectation_min || '');
  const [salaryVisibility, setSalaryVisibility] = useState(defaultValues.salary_visibility || 'recruiters_only');
  const [preferredJobTypes, setPreferredJobTypes] = useState<string[]>(defaultValues.preferred_job_types || []);
  const [preferredRemoteOptions, setPreferredRemoteOptions] = useState<string[]>(defaultValues.preferred_remote_options || []);

  const handleJobTypeChange = (jobType: string) => {
    setPreferredJobTypes(prev => 
      prev.includes(jobType) ? prev.filter(jt => jt !== jobType) : [...prev, jobType]
    );
  };

  const handleRemoteChange = (option: string) => {
    setPreferredRemoteOptions(prev => 
      prev.includes(option) ? prev.filter(o => o !== option) : [...prev, option]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext({ 
      seniority_level: seniorityLevel,
      current_salary: currentSalary ? Number(currentSalary) : null,
      current_salary_currency: currentSalaryCurrency,
      salary_expectation_min: Number(salaryExpectationMin),
      salary_visibility: salaryVisibility,
      preferred_job_types: preferredJobTypes,
      preferred_remote_options: preferredRemoteOptions,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Job Preferences</CardTitle>
        <CardDescription>What are you looking for in your next role?</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="seniority-level">Seniority Level</Label>
            <Select onValueChange={setSeniorityLevel} value={seniorityLevel} required>
              <SelectTrigger>
                <SelectValue placeholder="Select your seniority level" />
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

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="current-salary">Current Salary (Optional)</Label>
              <Input 
                id="current-salary" 
                type="number" 
                placeholder="e.g., 100000"
                value={currentSalary} 
                onChange={(e) => setCurrentSalary(e.target.value)} 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="currency">Currency</Label>
              <Select onValueChange={setCurrentSalaryCurrency} value={currentSalaryCurrency}>
                <SelectTrigger>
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
          </div>

          <div className="grid gap-2">
            <Label htmlFor="salary-expectation">Expected Minimum Salary (Annual)</Label>
            <Input 
              id="salary-expectation" 
              type="number" 
              placeholder="e.g., 120000" 
              required 
              value={salaryExpectationMin} 
              onChange={(e) => setSalaryExpectationMin(e.target.value)} 
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="salary-visibility">Salary Visibility</Label>
            <Select onValueChange={setSalaryVisibility} value={salaryVisibility}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">Public</SelectItem>
                <SelectItem value="recruiters_only">Recruiters Only</SelectItem>
                <SelectItem value="private">Private</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label>Preferred Job Types</Label>
            <div className="flex flex-wrap gap-4 mt-2">
              {jobTypes.map(jobType => (
                <div key={jobType} className="flex items-center space-x-2">
                  <Checkbox 
                    id={jobType} 
                    checked={preferredJobTypes.includes(jobType)} 
                    onCheckedChange={() => handleJobTypeChange(jobType)}
                  />
                  <Label htmlFor={jobType} className="font-normal">{jobType}</Label>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Preferred Work Setup</Label>
            <div className="flex flex-wrap gap-4 mt-2">
              {remoteOptions.map(option => (
                <div key={option} className="flex items-center space-x-2">
                  <Checkbox 
                    id={option} 
                    checked={preferredRemoteOptions.includes(option)} 
                    onCheckedChange={() => handleRemoteChange(option)}
                  />
                  <Label htmlFor={option} className="font-normal">{option}</Label>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between">
            <Button type="button" variant="outline" onClick={onBack}>Back</Button>
            <Button type="submit" className="bg-primary text-white hover:bg-primary/90">Next</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
