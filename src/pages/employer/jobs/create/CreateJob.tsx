import React, { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CheckCircle2, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { recruiterService } from '@/lib/recruiterService';
import { useAuth } from '@/lib/auth-context';

// Import Steps
import JobBasics from './steps/JobBasics';
import JobLocation from './steps/JobLocation';
import JobDescription from './steps/JobDescription';
import JobRequirements from './steps/JobRequirements';
import ReviewPublish from './steps/ReviewPublish';

// Combined Job Schema
export const createJobSchema = z.object({
    // Step 1: Basics
    title: z.string().min(5, 'Title must be at least 5 characters'),
    category: z.string().min(1, 'Category is required'),
    jobType: z.string().min(1, 'Job type is required'),
    experienceLevel: z.string().min(1, 'Experience level is required'),

    // Step 2: Location & Pay
    workplaceType: z.string().min(1, 'Workplace type is required'),
    location: z.object({
        city: z.string().optional(),
        country: z.string().min(1, 'Country is required'),
        remoteAllowed: z.boolean().default(false),
    }),
    salary: z.object({
        min: z.string().optional(), // Using string for inputs, convert to number on submit
        max: z.string().optional(),
        currency: z.string().default('USD'),
        period: z.string().default('yearly'),
        showSalary: z.boolean().default(true),
    }),

    // Step 3: Description
    summary: z.string().max(200, 'Summary must be less than 200 characters').optional(),
    description: z.string().min(100, 'Description must be at least 100 characters'),

    // Step 4: Requirements
    requiredSkills: z.array(z.string()).min(1, 'At least one skill is required'),
    qualifications: z.string().optional(),

    // Step 5: Review (No new fields)
});

const steps = [
    { id: 1, title: 'Job Basics', component: JobBasics },
    { id: 2, title: 'Location & Pay', component: JobLocation },
    { id: 3, title: 'Description', component: JobDescription },
    { id: 4, title: 'Requirements', component: JobRequirements },
    { id: 5, title: 'Review & Publish', component: ReviewPublish },
];

export default function CreateJob() {
    const [currentStep, setCurrentStep] = useState(0);
    const [completedSteps, setCompletedSteps] = useState<number[]>([]);
    const navigate = useNavigate();
    const { user } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const methods = useForm({
        resolver: zodResolver(createJobSchema),
        mode: 'onChange',
        defaultValues: {
            title: '',
            category: '',
            jobType: '',
            experienceLevel: '',
            workplaceType: 'onsite',
            location: { city: '', country: '', remoteAllowed: false },
            salary: { min: '', max: '', currency: 'USD', period: 'yearly', showSalary: true },
            summary: '',
            description: '',
            requiredSkills: [],
            qualifications: '',
        }
    });

    const { handleSubmit } = methods;

    const nextStep = async () => {
        // Ideally validate per step here
        setCompletedSteps(prev => [...prev, currentStep]);
        setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    };

    const prevStep = () => {
        setCurrentStep(prev => Math.max(prev - 1, 0));
    };

    const onSubmit = async (data: any) => {
        if (!user) {
            alert("You must be logged in to post a job.");
            return;
        }

        setIsSubmitting(true);
        try {
            // 1. Fetch Recruiter Profile
            const profile = await recruiterService.getRecruiterByFirebaseUid(user.uid);

            if (!profile || !profile.company_id) {
                alert("Recruiter profile not found or no company associated. Please complete onboarding.");
                return;
            }

            // 2. Prepare Payload
            const jobPayload = {
                company_id: profile.company_id,
                posted_by: profile.id,
                title: data.title,
                category: data.category,
                job_type: data.jobType,
                workplace_type: data.workplaceType,
                experience_level: data.experienceLevel,
                location: {
                    city: data.location.city,
                    country: data.location.country,
                    remote_allowed: data.workplaceType === 'remote'
                },
                salary_range: {
                    min: Number(data.salary.min),
                    max: Number(data.salary.max),
                    currency: data.salary.currency,
                    period: data.salary.period,
                    show_salary: data.salary.showSalary
                },
                summary: data.summary,
                description: data.description,
                required_skills: data.requiredSkills,
                required_qualifications: data.qualifications,
                status: 'active',
                created_at: new Date().toISOString()
            };

            // 3. Submit
            await recruiterService.createJob(jobPayload);

            alert('Job Posted Successfully!');
            navigate('/employer/dashboard');
        } catch (error: any) {
            console.error("Submission error:", error);
            alert(`Failed to post job: ${error.message}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const CurrentComponent = steps[currentStep].component;

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <Button variant="ghost" size="sm" onClick={() => navigate('/employer/dashboard')}>
                        <ChevronLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                    </Button>
                </div>

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Post a New Job</h1>
                    <p className="mt-2 text-gray-600">Find your next great hire.</p>
                </div>

                {/* Progress Bar */}
                <div className="mb-8">
                    <Progress value={((currentStep + 1) / steps.length) * 100} className="h-2" />
                    <div className="flex justify-between mt-2 text-sm text-gray-500">
                        {steps.map((step, index) => (
                            <div key={step.id} className={`flex items-center ${index <= currentStep ? 'text-primary' : ''} ${index === currentStep ? 'font-semibold' : ''}`}>
                                {completedSteps.includes(index) && index !== currentStep ? (
                                    <CheckCircle2 className="w-4 h-4 mr-1 text-green-600" />
                                ) : (
                                    <span className={`w-4 h-4 mr-1 border rounded-full flex items-center justify-center text-xs ${index === currentStep ? 'border-primary bg-primary text-white' : 'border-gray-300'}`}>
                                        {index + 1}
                                    </span>
                                )}
                                <span className="hidden sm:inline">{step.title}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>{steps[currentStep].title}</CardTitle>
                        <CardDescription>Step {currentStep + 1} of {steps.length}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <FormProvider {...methods}>
                            <form onSubmit={handleSubmit(onSubmit)}>
                                <CurrentComponent />

                                <div className="flex justify-between mt-8 pt-4 border-t">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={prevStep}
                                        disabled={currentStep === 0}
                                    >
                                        Previous
                                    </Button>

                                    {currentStep === steps.length - 1 ? (
                                        <Button type="submit">Publish Job</Button>
                                    ) : (
                                        <Button type="button" onClick={nextStep}>Next</Button>
                                    )}
                                </div>
                            </form>
                        </FormProvider>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
