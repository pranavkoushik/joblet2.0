import React, { useState } from 'react';
import { useForm, FormProvider, useFormContext } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/lib/auth-context';
import { useNavigate } from 'react-router-dom';

const step1Schema = z.object({
  company_name: z.string().min(1, 'Company name is required'),
  recruiter_type: z.enum(['agency', 'hiring_manager']),
});

const schemas = [step1Schema];

type RecruiterOnboardingForm = z.infer<typeof step1Schema>;

const steps = [
  { id: 'Step 1', name: 'Your Company', fields: ['company_name', 'recruiter_type'] },
];

const RecruiterOnboarding = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const { user } = useAuth();
  const navigate = useNavigate();

  const methods = useForm({
    resolver: zodResolver(schemas[currentStep]),
    defaultValues: {
      company_name: '',
      recruiter_type: 'hiring_manager',
    },
  });

  const { handleSubmit, trigger, getValues } = methods;

  const onSubmit = async () => {
    const formData = getValues();
    const finalData = { ...formData, userId: user?.uid };

    try {
      const response = await fetch('/api/onboarding/recruiter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(finalData),
      });

      if (response.ok) {
        alert('Onboarding complete!');
        navigate('/dashboard');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit onboarding data.');
      }
    } catch (error) {
      console.error('Onboarding submission failed:', error);
      alert(`Error: ${error.message}`);
    }
  };

  const nextStep = async () => {
    const isValid = await trigger();
    if (isValid) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-2">Recruiter Onboarding</h1>
      <p className="text-gray-600 mb-8">Let's set up your profile to start hiring.</p>

      <Progress value={((currentStep + 1) / steps.length) * 100} className="mb-8" />

      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)}>
          {currentStep === 0 && <Step1 />}

          <div className="flex justify-between mt-8">
            {currentStep > 0 && (
              <Button type="button" onClick={prevStep}>
                Previous
              </Button>
            )}
            <div />
            {currentStep < steps.length - 1 && (
              <Button type="button" onClick={nextStep}>
                Next
              </Button>
            )}
            {currentStep === steps.length - 1 && (
              <Button type="submit">
                Submit
              </Button>
            )}
          </div>
        </form>
      </FormProvider>
    </div>
  );
};

const Step1 = () => {
  const { register, formState: { errors } } = useFormContext();
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Your Company</h2>
      <div className="space-y-4">
        <div>
          <label htmlFor="company_name" className="block text-sm font-medium text-gray-700">
            Company Name
          </label>
          <input
            id="company_name"
            {...register('company_name')}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
          />
          {errors.company_name && <p className="text-red-500 text-xs mt-1">{errors.company_name.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Recruiter Type</label>
          <div className="flex gap-4 mt-1">
            <label className="flex items-center">
              <input
                type="radio"
                value="hiring_manager"
                {...register('recruiter_type')}
                className="mr-2"
              />
              <span className="text-sm">Hiring Manager</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                value="agency"
                {...register('recruiter_type')}
                className="mr-2"
              />
              <span className="text-sm">Agency Recruiter</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecruiterOnboarding;