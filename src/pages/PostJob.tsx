import React, { useState, forwardRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate } from 'react-router-dom';
import { api, Job } from '../lib/api';
import { Briefcase, MapPin, FileText, Globe, Building2, ChevronDown, Check, X } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';

// Local Input component with forwardRef to fix console warning
const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        className={`flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

// Local Checkbox component with forwardRef to fix console warning
const Checkbox = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <div className="relative inline-flex items-center justify-center">
        <input
          type="checkbox"
          className={`peer h-5 w-5 appearance-none rounded border border-gray-300 bg-white checked:border-black checked:bg-white focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
          ref={ref}
          {...props}
        />
        <Check className="pointer-events-none absolute h-3.5 w-3.5 text-black opacity-0 peer-checked:opacity-100" />
      </div>
    )
  }
)
Checkbox.displayName = "Checkbox"

// Define the schema for the form based on the Job interface
const jobSchema = z.object({
  title: z.string().min(2, 'Title is required'),
  companyName: z.string().min(2, 'Company name is required'),
  location: z.string().min(2, 'Location is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  requirements: z.string().min(10, 'Requirements must be at least 10 characters'),
  responsibilities: z.string().min(10, 'Responsibilities must be at least 10 characters'),
  category: z.string(), // TODO: Use an enum of available categories
  isRemote: z.boolean().default(false),
  applyUrl: z.preprocess((val) => {
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed.length > 0 && !/^https?:\/\//i.test(trimmed)) return `https://${trimmed}`;
      return trimmed;
    }
    return val;
  }, z.string().url('Must be a valid URL')),
});

type JobFormData = z.infer<typeof jobSchema>;

// TODO: Fetch these from an API or define as constants
const CATEGORIES = ["AI", "IT services", "Healthcare", "Manufacturing & production", "Supply chain", "Infrastructure", "Transport", "Real Estate", "Finance & accounting", "Consulting", "Sales & Marketing", "Hospitality", "Media, Entertainment", "Education", "Others"];

export default function PostJob() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    control,
    watch,
    reset,
  } = useForm<JobFormData>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      isRemote: false,
    },
  });

  const selectedCategory = watch('category');

  const onSubmit = async (data: JobFormData) => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Get current user's company
      const { useAuth } = await import('../lib/auth-context');
      const { user } = useAuth();

      if (!user) {
        setError('You must be logged in to post a job');
        setLoading(false);
        return;
      }

      const { recruiterService } = await import('../lib/recruiterService');
      const recruiter = await recruiterService.getRecruiterByFirebaseUid(user.uid);

      if (!recruiter?.company_id) {
        setError('You must complete your company profile before posting jobs');
        setLoading(false);
        return;
      }

      // Generate Description HTML
      let formattedDescription = `<strong>Description</strong><br><p><u><b>Summary:</b></u></p><p>${data.description.replace(/\n/g, '<br />')}</p>`;

      if (data.responsibilities) {
        formattedDescription += `<p><u><b>Responsibilities:</b></u></p><ul>`;
        data.responsibilities.split('\n').forEach(line => {
          if (line.trim()) {
            formattedDescription += `<li>${line.trim()}</li>`;
          }
        });
        formattedDescription += `</ul>`;
      }

      if (data.requirements) {
        formattedDescription += `<p><u><b>Requirements:</b></u></p><ul>`;
        data.requirements.split('\n').forEach(line => {
          if (line.trim()) {
            formattedDescription += `<li>${line.trim()}</li>`;
          }
        });
        formattedDescription += `</ul>`;
      }

      // Create job data for the jobs table
      const jobData = {
        company_id: recruiter.company_id,
        title: data.title,
        description: formattedDescription,
        job_type: data.isRemote ? 'remote' : 'on-site',
        location: data.location,
        status: 'active',
        published_at: new Date().toISOString()
      };

      // Use Supabase to insert the job
      const { supabase } = await import('../lib/supabase');
      const { data: newJob, error: jobError } = await supabase
        .from('jobs')
        .insert([jobData])
        .select()
        .single();

      if (jobError) throw jobError;

      setSuccess(true);
      reset();
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        navigate('/employer/dashboard');
      }, 2000);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl mb-4">
            Post a New Job
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Create a job listing that stands out.
          </p>
        </div>

        {success && (
          <div className="mb-8 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-full text-green-600">
                <Check className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-medium text-green-900">Job Posted Successfully!</h3>
                <p className="text-sm text-green-700">Your job listing is now live.</p>
              </div>
            </div>
            <button
              onClick={() => setSuccess(false)}
              className="p-1 hover:bg-green-100 rounded-full text-green-600 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
          {error && (
            <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-r-md flex items-center">
              <div className="flex-shrink-0 text-red-500">
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          {/* Section 1: Key Details */}
          <div className="bg-white shadow-sm rounded-xl border border-gray-100">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center gap-3 rounded-t-xl">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <Briefcase className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Job Details</h2>
            </div>
            <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-gray-700 font-medium">Job Title</Label>
                <Input id="title" {...register('title')} className="h-11" placeholder="e.g. Senior Developer" />
                {errors.title && <p className="text-sm text-red-500 mt-1">{errors.title.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyName" className="text-gray-700 font-medium">Company Name</Label>
                <Input id="companyName" {...register('companyName')} className="h-11" placeholder="e.g. XYZ Corp" />
                {errors.companyName && <p className="text-sm text-red-500 mt-1">{errors.companyName.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="category" className="text-gray-700 font-medium">Category</Label>
                <div className="relative">
                  <input type="hidden" {...register('category')} />
                  <div
                    className="flex items-center justify-between bg-white rounded-lg px-3 py-2 w-full border border-gray-300 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 cursor-pointer h-11"
                    onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                  >
                    <span className={selectedCategory ? "text-gray-900" : "text-gray-400"}>
                      {selectedCategory || "Select a category"}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showCategoryDropdown ? 'rotate-180' : ''}`} />
                  </div>

                  {showCategoryDropdown && (
                    <div className="absolute z-50 mt-1 w-full bg-white rounded-lg shadow-lg border border-gray-200 max-h-60 overflow-y-auto">
                      <div className="p-1">
                        {CATEGORIES.map(cat => (
                          <div
                            key={cat}
                            className={`px-3 py-2 text-sm cursor-pointer hover:bg-gray-50 rounded flex items-center justify-between ${selectedCategory === cat ? 'bg-blue-50 text-blue-600' : 'text-gray-700'}`}
                            onClick={() => {
                              setValue('category', cat, { shouldValidate: true });
                              setShowCategoryDropdown(false);
                            }}
                          >
                            {cat}
                            {selectedCategory === cat && <Check className="w-4 h-4" />}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {errors.category && <p className="text-sm text-red-500 mt-1">{errors.category.message}</p>}
              </div>
            </div>
          </div>

          {/* Section 2: Location & Type */}
          <div className="bg-white shadow-sm rounded-xl overflow-hidden border border-gray-100">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                <MapPin className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Location & Type</h2>
            </div>
            <div className="p-6 md:p-8 space-y-8">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="location" className="text-gray-700 font-medium">Location</Label>
                  <Input id="location" {...register('location')} className="h-11" placeholder="e.g., 'San Francisco, CA' or 'Remote'" />
                  {errors.location && <p className="text-sm text-red-500 mt-1">{errors.location.message}</p>}
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isRemote"
                    {...register('isRemote')}
                    className="border-gray-300"
                  />
                  <Label htmlFor="isRemote" className="font-medium text-gray-700 cursor-pointer">This is a fully remote position</Label>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Description */}
          <div className="bg-white shadow-sm rounded-xl overflow-hidden border border-gray-100">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
                <FileText className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Job Description</h2>
            </div>
            <div className="p-6 md:p-8 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="description" className="text-gray-700 font-medium">Overview</Label>
                <textarea id="description" {...register('description')} rows={6} className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" placeholder="Describe the role and the company..." />
                {errors.description && <p className="text-sm text-red-500 mt-1">{errors.description.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="responsibilities" className="text-gray-700 font-medium">Key Responsibilities</Label>
                <textarea id="responsibilities" {...register('responsibilities')} rows={5} className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" placeholder="Describe the work that will be undertaken... " />
                {errors.responsibilities && <p className="text-sm text-red-500 mt-1">{errors.responsibilities.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="requirements" className="text-gray-700 font-medium">Requirements</Label>
                <textarea id="requirements" {...register('requirements')} rows={5} className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" placeholder="Describe the qualifications and skills needed for this role..." />
                {errors.requirements && <p className="text-sm text-red-500 mt-1">{errors.requirements.message}</p>}
              </div>
            </div>
          </div>

          {/* Section 5: Application */}
          <div className="bg-white shadow-sm rounded-xl overflow-hidden border border-gray-100">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
                <Globe className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Application Method</h2>
            </div>
            <div className="p-6 md:p-8">
              <div className="space-y-2">
                <Label htmlFor="applyUrl" className="text-gray-700 font-medium">Application URL</Label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input id="applyUrl" type="text" {...register('applyUrl')} className="pl-10 h-11" placeholder="https://yourcompany.com/careers/apply/..." />
                </div>
                <p className="text-xs text-gray-500">Candidates will be redirected to this URL to apply.</p>
                {errors.applyUrl && <p className="text-sm text-red-500 mt-1">{errors.applyUrl.message}</p>}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-6 pb-12">
            <Button type="submit" disabled={loading} className="h-12 px-8 text-lg shadow-lg hover:shadow-xl transition-all text-white">
              {loading ? 'Submitting...' : 'Publish Job Opening'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

