import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth-context';
import { recruiterService } from '@/lib/recruiterService';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';

// Import Steps
import BasicInfo from './steps/BasicInfo';
import CompanyDetails from './steps/CompanyDetails';
// We will create these next
import MediaBranding from './steps/MediaBranding';
import VerificationDocs from './steps/VerificationDocs';
import ReviewSubmit from './steps/ReviewSubmit';

// Combined Schema (We can split this if needed, but keeping it central is easier for now)
export const onboardingSchema = z.object({
    // Step 1: Basic Info
    companyName: z.string().min(2, 'Company name is required'),
    website: z.string().url('Invalid URL').optional().or(z.literal('')),
    industry: z.string().min(1, 'Industry is required'),
    companySize: z.string().min(1, 'Company size is required'),
    foundedYear: z.string().optional(), // Can convert to number later
    companyType: z.string().min(1, 'Company type is required'),
    headquartersCountry: z.string().min(1, 'Country is required'),
    headquartersCity: z.string().min(1, 'City is required'),

    // Step 2: Company Details
    description: z.string().min(50, 'Description must be at least 50 characters'),
    missionStatement: z.string().optional(),
    cultureValues: z.array(z.string()).optional(),
    benefits: z.array(z.string()).optional(),
    socialLinks: z.object({
        linkedin: z.string().url().optional().or(z.literal('')),
        twitter: z.string().url().optional().or(z.literal('')),
        facebook: z.string().url().optional().or(z.literal('')),
    }).optional(),

    // Step 3: Media (URLs or File paths)
    logoUrl: z.any().optional(), // Will handle file upload separately or store URL
    bannerUrl: z.any().optional(),
    videoUrl: z.string().optional(),

    // Step 4: Verification
    businessRegNumber: z.string().min(1, 'Registration number is required'),
    taxId: z.string().optional(),
    verificationDoc: z.any().optional(),
    authSignatoryName: z.string().min(1, 'Signatory name is required'),
    authSignatoryEmail: z.string().email('Invalid email'),
    declaration: z.boolean().refine(val => val === true, 'You must agree to the declaration'),
});

const steps = [
    { id: 1, title: 'Basic Info', component: BasicInfo },
    { id: 2, title: 'Company Details', component: CompanyDetails },
    { id: 3, title: 'Media & Branding', component: MediaBranding },
    { id: 4, title: 'Verification', component: VerificationDocs },
    { id: 5, title: 'Review', component: ReviewSubmit },
];

export default function EmployerOnboarding() {
    const [currentStep, setCurrentStep] = useState(0);
    const [completedSteps, setCompletedSteps] = useState<number[]>([]);

    const methods = useForm({
        resolver: zodResolver(onboardingSchema),
        mode: 'onChange',
        defaultValues: {
            companyName: '',
            website: '',
            industry: '',
            companySize: '',
            foundedYear: '',
            companyType: '',
            headquartersCountry: '',
            headquartersCity: '',
            description: '',
            missionStatement: '',
            cultureValues: [],
            benefits: [],
            socialLinks: { linkedin: '', twitter: '', facebook: '' },
            businessRegNumber: '',
            authSignatoryName: '',
            authSignatoryEmail: '',
            declaration: false,
        }
    });

    const { trigger, handleSubmit } = methods;

    const [isSubmitting, setIsSubmitting] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();



    const nextStep = async () => {
        let fieldsToValidate: any = [];

        // Define fields per step based on schema keys
        switch (currentStep) {
            case 0: // Basic Info
                fieldsToValidate = ['companyName', 'website', 'industry', 'companySize', 'companyType', 'headquartersCountry', 'headquartersCity'];
                break;
            case 1: // Company Details
                fieldsToValidate = ['description', 'missionStatement', 'cultureValues', 'benefits', 'socialLinks'];
                break;
            case 2: // Media
                fieldsToValidate = ['logoUrl', 'bannerUrl', 'videoUrl'];
                break;
            case 3: // Verification
                fieldsToValidate = ['businessRegNumber', 'taxId', 'verificationDoc', 'authSignatoryName', 'authSignatoryEmail', 'declaration'];
                break;
            case 4: // Review
                // No specific validation needed to enter review, but triggering all before final submit is good
                fieldsToValidate = undefined; // trigger all
                break;
            default:
                fieldsToValidate = [];
        }

        const isValid = await trigger(fieldsToValidate);
        if (!isValid) return;

        setCompletedSteps(prev => [...prev, currentStep]);
        setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    };

    const prevStep = () => {
        setCurrentStep(prev => Math.max(prev - 1, 0));
    };

    const onSubmit = async (data: any) => {
        if (!user) {
            alert('You must be logged in to submit.');
            return;
        }

        setIsSubmitting(true);
        try {
            // 1. Create Company
            // CRITICAL: Using absolute minimal payload - actual DB schema is very different from SQL file
            // Storing ALL data in social_links JSONB field since most columns don't exist
            const companyData: any = {
                name: data.companyName,
                // website: data.website || null, // May not exist
                // industry: data.industry, // May not exist
                // description: data.description, // Confirmed missing
                social_links: {
                    // All form data stored here
                    website: data.website,
                    industry: data.industry,
                    description: data.description,
                    company_size: data.companySize,
                    founded_year: data.foundedYear,
                    company_type: data.companyType,
                    headquarters_country: data.headquartersCountry,
                    headquarters_city: data.headquartersCity,
                    mission_statement: data.missionStatement,
                    linkedin: data.socialLinks?.linkedin,
                    twitter: data.socialLinks?.twitter,
                    facebook: data.socialLinks?.facebook,
                    business_registration_number: data.businessRegNumber,
                    tax_id: data.taxId,
                    auth_signatory_name: data.authSignatoryName,
                    auth_signatory_email: data.authSignatoryEmail,
                    declaration: data.declaration
                },
                // status: 'pending_review', // May not exist
            };

            console.log("Submitting absolute minimal company data:", companyData);

            const company = await recruiterService.createCompany(companyData);

            // 2. Create/Update Recruiter Profile
            // We check if one exists for this firebase_uid first? 
            // Actually, we can try to get it, if null, create.
            let recruiter = await recruiterService.getRecruiterByFirebaseUid(user.uid);

            if (recruiter) {
                // Update with company_id
                await recruiterService.updateRecruiterCompany(recruiter.id, company.id);
            } else {
                // Create new recruiter profile
                await recruiterService.createRecruiterProfile({
                    firebase_uid: user.uid,
                    full_name: user.displayName || 'Recruiter',
                    email: user.email,
                    company_id: company.id,
                    role: 'company_admin',
                    can_post_jobs: false // Until verified
                });
            }

            // Notify admin of new company registration
            try {
                const { adminService } = await import('@/lib/adminService');
                await adminService.notifyAdminOfNewCompany(
                    company.id,
                    company.name,
                    user.displayName || 'Recruiter',
                    user.email || ''
                );
            } catch (emailError) {
                console.error('Failed to send admin notification:', emailError);
                // Don't block the flow if email fails
            }

            alert('Company details submitted for verification!');
            navigate('/employer/dashboard');

        } catch (error: any) {
            console.error('Onboarding error:', error);
            alert(`Submission failed: ${error.message}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const CurrentComponent = steps[currentStep].component;

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Company Setup</h1>
                    <p className="mt-2 text-gray-600">Tell us about your company to start hiring.</p>
                </div>

                {/* Progress Bar */}
                <div className="mb-8">
                    <Progress value={((currentStep + 1) / steps.length) * 100} className="h-2" />
                    <div className="flex justify-between mt-2 text-sm text-gray-500">
                        {steps.map((step, index) => (
                            <div key={step.id} className={`flex items-center ${index <= currentStep ? 'text-primary' : ''}`}>
                                {completedSteps.includes(index) ? (
                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                ) : (
                                    <span className="w-4 h-4 mr-1 border rounded-full flex items-center justify-center text-xs">{index + 1}</span>
                                )}
                                {step.title}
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
                            <form onSubmit={handleSubmit(onSubmit, (errors) => {
                                console.error("Validation Errors:", errors);
                                alert("Please ensure all fields are filled correctly.");
                            })}>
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
                                        <Button type="submit" disabled={isSubmitting}>
                                            {isSubmitting ? 'Submitting...' : 'Submit for Verification'}
                                        </Button>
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
