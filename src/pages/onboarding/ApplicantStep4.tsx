import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ApplicantStep4Props {
  onNext: (data: any) => void;
  onBack: () => void;
  defaultValues: any;
}

export function ApplicantStep4({ onNext, onBack, defaultValues }: ApplicantStep4Props) {
  const [portfolioUrl, setPortfolioUrl] = useState(defaultValues.portfolio_url || '');
  const [linkedinUrl, setLinkedinUrl] = useState(defaultValues.linkedin_url || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNext({
      portfolio_url: portfolioUrl || null,
      linkedin_url: linkedinUrl || null,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Links & Portfolio</CardTitle>
        <CardDescription>Share your online presence (all optional).</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="portfolio">Portfolio URL</Label>
            <Input
              id="portfolio"
              type="url"
              placeholder="https://yourportfolio.com"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
            />
            <p className="text-xs text-slate-500">Show off your best work</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="linkedin">LinkedIn URL</Label>
            <Input
              id="linkedin"
              type="url"
              placeholder="https://linkedin.com/in/yourprofile"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
            />
            <p className="text-xs text-slate-500">Your professional profile</p>
          </div>

          <div className="flex justify-between pt-4">
            <Button type="button" variant="outline" onClick={onBack}>Back</Button>
            <Button type="submit" className="bg-primary text-white hover:bg-primary/90">Next</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
