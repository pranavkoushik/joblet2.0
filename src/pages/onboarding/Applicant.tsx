import React, { useState } from 'react';
import { useForm, useFormContext, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/lib/auth-context';
import { useNavigate } from 'react-router-dom';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';

// Define schemas for each step
const step1Schema = z.object({
  current_job_title: z.string().min(1, 'Job title is required'),
  current_company: z.string().optional(),
  industry_id: z.string().optional(),
  seniority_level: z.string().optional(),
});

const step2Schema = z.object({
  education: z.array(z.object({
    institution_name: z.string().min(1, "Institution name is required"),
    degree: z.string().min(1, "Degree is required"),
    field_of_study: z.string().optional(),
    start_date: z.string().optional(),
    end_date: z.string().optional(),
  })).optional(),
});

const step3Schema = z.object({
  experience: z.array(z.object({
    company_name: z.string().min(1, "Company name is required"),
    job_title: z.string().min(1, "Job title is required"),
    start_date: z.string().optional(),
    end_date: z.string().optional(),
    description: z.string().optional(),
  })).optional(),
});

const step4Schema = z.object({
    skills: z.string().optional(),
    languages: z.string().optional(),
});

const schemas = [step1Schema, step2Schema, step3Schema, step4Schema];

type ApplicantOnboardingForm = z.infer<typeof step1Schema> &
  z.infer<typeof step2Schema> &
  z.infer<typeof step3Schema> &
  z.infer<typeof step4Schema>;

const steps = [
  { id: 'Step 1', name: 'Your Role', fields: ['current_job_title', 'current_company', 'industry_id', 'seniority_level'] },
  { id: 'Step 2', name: 'Education', fields: ['education'] },
  { id: 'Step 3', name: 'Experience', fields: ['experience'] },
  { id: 'Step 4', name: 'Skills & Languages', fields: ['skills', 'languages'] },
];

const ApplicantOnboarding = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const methods = useForm<ApplicantOnboardingForm>({
    resolver: zodResolver(schemas[currentStep]),
    defaultValues: {
        current_job_title: '',
        current_company: '',
        industry_id: '',
        seniority_level: '',
        education: [],
        experience: [],
        skills: '',
        languages: '',
    },
  });

  const { handleSubmit, trigger, getValues } = methods;
  const { user } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data: ApplicantOnboardingForm) => {
    const finalData = { ...data, userId: user?.uid };

    try {
      const response = await fetch('/api/onboarding/applicant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(finalData),
      });

      if (response.ok) {
        alert('Onboarding complete!');
        navigate('/dashboard'); // Redirect to dashboard or profile page
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit onboarding data.');
      }
    } catch (error) {
      console.error('Onboarding submission failed:', error);
      alert(`An error occurred: ${error instanceof Error ? error.message : String(error)}`);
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
      <h1 className="text-3xl font-bold mb-2">Applicant Onboarding</h1>
      <p className="text-gray-600 mb-8">Let's set up your profile to find your next job.</p>

      <Progress value={((currentStep + 1) / steps.length) * 100} className="mb-8" />

      <Form {...methods}>
        <form onSubmit={handleSubmit(onSubmit)}>
          {currentStep === 0 && <Step1 />}
          {currentStep === 1 && <Step2 />}
          {currentStep === 2 && <Step3 />}
          {currentStep === 3 && <Step4 />}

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
      </Form>
    </div>
  );
};

const Step1 = () => {
    const { control } = useFormContext();
    return (
      <div>
        <h2 className="text-2xl font-semibold mb-4">Your Current Role</h2>
        <div className="space-y-4">
          <FormField
            control={control}
            name="current_job_title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Job Title</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Software Engineer" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="current_company"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Company (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Google" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="industry_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Industry (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Technology" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="seniority_level"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Seniority Level (Optional)</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your seniority level" />
                    </SelectTrigger>
                  </FormControl>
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
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>
    );
  };
  

const Step2 = () => {
    const { control } = useFormContext();
    const { fields, append, remove } = useFieldArray({
      control,
      name: "education",
    });
  
    return (
      <div>
        <h2 className="text-2xl font-semibold mb-4">Education</h2>
        <div className="space-y-4">
          {fields.map((item, index) => (
            <div key={item.id} className="p-4 border rounded-md">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={control}
                  name={`education.${index}.institution_name`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Institution</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name={`education.${index}.degree`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Degree</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="mt-4">
                <FormField
                    control={control}
                    name={`education.${index}.field_of_study`}
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Field of Study</FormLabel>
                        <FormControl>
                            <Input {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
              <FormField
                  control={control}
                  name={`education.${index}.start_date`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name={`education.${index}.end_date`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="button" variant="destructive" size="sm" onClick={() => remove(index)} className="mt-4">
                Remove
              </Button>
            </div>
          ))}
          <Button
            type="button"
            onClick={() => append({ institution_name: "", degree: "", field_of_study: "", start_date: "", end_date: "" })}
          >
            Add Education
          </Button>
        </div>
      </div>
    );
  };
  
const Step3 = () => {
    const { control } = useFormContext();
    const { fields, append, remove } = useFieldArray({
      control,
      name: "experience",
    });
  
    return (
      <div>
        <h2 className="text-2xl font-semibold mb-4">Work Experience</h2>
        <div className="space-y-4">
          {fields.map((item, index) => (
            <div key={item.id} className="p-4 border rounded-md">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={control}
                  name={`experience.${index}.company_name`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name={`experience.${index}.job_title`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Job Title</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="mt-4">
                <FormField
                  control={control}
                  name={`experience.${index}.description`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <textarea
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm h-24"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <FormField
                  control={control}
                  name={`experience.${index}.start_date`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name={`experience.${index}.end_date`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="button" variant="destructive" size="sm" onClick={() => remove(index)} className="mt-4">
                Remove
              </Button>
            </div>
          ))}
          <Button
            type="button"
            onClick={() => append({ company_name: "", job_title: "", description: "", start_date: "", end_date: "" })}
          >
            Add Experience
          </Button>
        </div>
      </div>
    );
  };
  
const Step4 = () => {
    const { control } = useFormContext();
  
    return (
      <div>
        <h2 className="text-2xl font-semibold mb-4">Skills & Languages</h2>
        <div className="space-y-4">
        <FormField
            control={control}
            name="skills"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Skills (comma-separated)</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., React, Node.js, Python" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
          />
          <FormField
            control={control}
            name="languages"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Languages (comma-separated)</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., English, Spanish, French" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
          />
        </div>
      </div>
    );
  };

export default ApplicantOnboarding;
