import React, { useMemo, useState } from 'react';
import { useAuth } from '../../lib/auth-context';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../../components/ui/form';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateUserProfile } from '../../lib/firebaseAuth';
import { useNavigate } from 'react-router-dom';

const onboardingSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phoneNumber: z.string().min(7, 'Enter a valid phone number').max(20),
  location: z.string().min(2, 'Enter a city or region'),
  currentJobTitle: z.string().min(2, 'Job title is required'),
  currentCompany: z.string().optional(),
  portfolioUrl: z.string().url('Enter a valid URL').optional().or(z.literal('').transform(() => undefined)),
  linkedinUrl: z.string().url('Enter a valid URL').optional().or(z.literal('').transform(() => undefined)),
});

type OnboardingForm = z.infer<typeof onboardingSchema>;

const ApplicantOnboarding = () => {
  const { user, userProfile, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Redirect to dashboard if user already completed onboarding
  React.useEffect(() => {
    if (userProfile && userProfile.currentJobTitle && userProfile.location) {
      navigate('/dashboard', { replace: true });
    }
  }, [userProfile, navigate]);

  const defaultValues = useMemo<OnboardingForm>(
    () => ({
      firstName: userProfile?.displayName?.split(' ')[0] || '',
      lastName: userProfile?.displayName?.split(' ').slice(1).join(' ') || '',
      phoneNumber: userProfile?.phoneNumber || '',
      location: userProfile?.location || '',
      currentJobTitle: userProfile?.currentJobTitle || '',
      currentCompany: userProfile?.currentCompany || '',
      portfolioUrl: userProfile?.portfolioUrl || '',
      linkedinUrl: userProfile?.linkedinUrl || '',
    }),
    [userProfile]
  );

  const form = useForm<OnboardingForm>({
    resolver: zodResolver(onboardingSchema),
    defaultValues,
  });

  React.useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues, form]);

  const onSubmit = async (data: OnboardingForm) => {
    if (!user) return;
    setLoading(true);
    try {
      const displayName = `${data.firstName} ${data.lastName}`.trim();

      await updateUserProfile(user.uid, {
        displayName,
        phoneNumber: data.phoneNumber,
        location: data.location,
        currentJobTitle: data.currentJobTitle,
        currentCompany: data.currentCompany,
        portfolioUrl: data.portfolioUrl,
        linkedinUrl: data.linkedinUrl,
        role: 'jobseeker',
      });

      await refreshUser();
      navigate('/dashboard');
    } catch (error) {
      console.error('Error saving applicant data:', error);
      alert('Could not save your profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-3xl py-12">
      <h1 className="text-3xl font-bold mb-2">Welcome! Let's build your profile.</h1>
      <p className="text-gray-600 mb-8">
        Share a few details so we can personalize your dashboard and match you with better roles.
      </p>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>First Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Jane" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="+1 555 123 4567" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input placeholder="City, Country" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="currentJobTitle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Role</FormLabel>
                  <FormControl>
                    <Input placeholder="Senior Software Engineer" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="currentCompany"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Company (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Acme Corp" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="portfolioUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Portfolio URL (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="https://your-portfolio.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="linkedinUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>LinkedIn URL (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="https://linkedin.com/in/you" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={loading} className="w-full md:w-auto">
              {loading ? 'Saving...' : 'Save and Continue'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default ApplicantOnboarding;
