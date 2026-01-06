import React, { useState } from 'react';
import { ApplicantStep1 } from './ApplicantStep1';
import { ApplicantStep2 } from './ApplicantStep2';
import { ApplicantStep3 } from './ApplicantStep3';
import { ApplicantStep4 } from './ApplicantStep4';
import { ApplicantStep5 } from './ApplicantStep5';
import { Progress } from '@/components/ui/progress';

const ApplicantOnboardingNew = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    // Step 1: Professional Identity
    current_job_title: '',
    current_company: '',
    industry_id: '',
    
    // Step 2: Job Preferences
    seniority_level: '',
    current_salary: 0,
    current_salary_currency: 'USD',
    salary_expectation_min: 0,
    salary_visibility: 'recruiters_only',
    preferred_job_types: [] as string[],
    preferred_remote_options: [] as string[],
    
    // Step 3: Availability
    notice_period_days: 0,
    currently_accepting_offers: true,
    willing_to_relocate: false,
    relocation_locations: [] as string[],
    visa_sponsorship_needed: false,

    // Step 4: Links & Portfolio
    portfolio_url: '',
    linkedin_url: '',
  });

  const steps = [
    { id: 1, name: 'Professional Identity', component: ApplicantStep1 },
    { id: 2, name: 'Job Preferences', component: ApplicantStep2 },
    { id: 3, name: 'Availability', component: ApplicantStep3 },
    { id: 4, name: 'Links & Portfolio', component: ApplicantStep4 },
    { id: 5, name: 'Review', component: ApplicantStep5 },
  ];

  const handleNext = (stepData: any) => {
    setFormData(prev => ({ ...prev, ...stepData }));
    setCurrentStep(prev => prev + 1);
  };

  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  const CurrentStepComponent = steps[currentStep].component;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Complete Your Profile</h1>
          <p className="text-slate-600">Step {currentStep + 1} of {steps.length}: {steps[currentStep].name}</p>
          <Progress value={progress} className="mt-4" />
        </div>

        {currentStep === 0 && <CurrentStepComponent onNext={handleNext} />}
        {currentStep === 1 && (
          <CurrentStepComponent
            onNext={handleNext}
            onBack={handleBack}
            defaultValues={formData}
          />
        )}
        {currentStep === 2 && (
          <CurrentStepComponent
            onNext={handleNext}
            onBack={handleBack}
            defaultValues={formData}
          />
        )}
        {currentStep === 3 && (
          <CurrentStepComponent
            onNext={handleNext}
            onBack={handleBack}
            defaultValues={formData}
          />
        )}
        {currentStep === 4 && (
          <CurrentStepComponent
            onBack={handleBack}
            defaultValues={formData}
          />
        )}
      </div>
    </div>
  );
};

export default ApplicantOnboardingNew;
