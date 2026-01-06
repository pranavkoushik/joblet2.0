import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

interface ApplicantStep3Props {
  onNext: (data: any) => void;
  onBack: () => void;
  defaultValues: any;
}

export function ApplicantStep3({ onNext, onBack, defaultValues }: ApplicantStep3Props) {
  const [noticePeriodDays, setNoticePeriodDays] = useState(defaultValues.notice_period_days || '');
  const [currentlyAcceptingOffers, setCurrentlyAcceptingOffers] = useState(defaultValues.currently_accepting_offers ?? true);
  const [willingToRelocate, setWillingToRelocate] = useState(defaultValues.willing_to_relocate ?? false);
  const [relocationLocations, setRelocationLocations] = useState<string>(
    defaultValues.relocation_locations?.join(', ') || ''
  );
  const [visaSponsorshipNeeded, setVisaSponsorshipNeeded] = useState(defaultValues.visa_sponsorship_needed ?? false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Convert comma-separated string to array
    const locations = relocationLocations
      .split(',')
      .map(loc => loc.trim())
      .filter(loc => loc !== '');
    
    onNext({ 
      notice_period_days: Number(noticePeriodDays), 
      currently_accepting_offers: currentlyAcceptingOffers, 
      willing_to_relocate: willingToRelocate,
      relocation_locations: willingToRelocate ? locations : [],
      visa_sponsorship_needed: visaSponsorshipNeeded,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Availability & Relocation</CardTitle>
        <CardDescription>Let us know about your availability and relocation preferences.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-6">
          <div className="grid gap-2">
            <Label htmlFor="notice-period">Notice Period (in days)</Label>
            <Input 
              id="notice-period" 
              type="number" 
              placeholder="e.g., 30" 
              required 
              value={noticePeriodDays} 
              onChange={(e) => setNoticePeriodDays(e.target.value)}
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
                <Label htmlFor="accepting-offers">Currently accepting offers</Label>
                <p className="text-sm text-muted-foreground">
                    Let recruiters know you are open to new opportunities.
                </p>
            </div>
            <Switch 
              id="accepting-offers"
              checked={currentlyAcceptingOffers}
              onCheckedChange={setCurrentlyAcceptingOffers}
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
                <Label htmlFor="relocate">Willing to relocate</Label>
                <p className="text-sm text-muted-foreground">
                    Expand your job search to different locations.
                </p>
            </div>
            <Switch 
              id="relocate"
              checked={willingToRelocate}
              onCheckedChange={setWillingToRelocate}
            />
          </div>

          {willingToRelocate && (
            <div className="grid gap-2">
              <Label htmlFor="relocation-locations">Preferred Relocation Locations</Label>
              <Input
                id="relocation-locations"
                placeholder="e.g., New York, Los Angeles, Chicago"
                value={relocationLocations}
                onChange={(e) => setRelocationLocations(e.target.value)}
              />
              <p className="text-xs text-slate-500">Separate multiple locations with commas</p>
            </div>
          )}

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
                <Label htmlFor="visa">Visa sponsorship needed</Label>
                <p className="text-sm text-muted-foreground">
                    Do you need visa sponsorship to work?
                </p>
            </div>
            <Switch 
              id="visa"
              checked={visaSponsorshipNeeded}
              onCheckedChange={setVisaSponsorshipNeeded}
            />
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
