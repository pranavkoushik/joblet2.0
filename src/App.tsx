import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import Layout from './components/Layout';
import LandingPage from './pages/Landing';
import JobListing from './components/JobListing';
import JobDetails from './components/JobDetails';
import ContactPage from './pages/Contact';
import EmployerDashboard from './pages/employer/dashboard/EmployerDashboard';
import ReferAndEarn from './pages/ReferAndEarn';
import AuthCallback from './components/AuthCallback';
import BlogListing from './pages/BlogListing';
import BlogPost from './pages/BlogPost';
import PostJob from './pages/PostJob'; // Import the new page
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './lib/auth-context';
import { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { HelmetProvider } from 'react-helmet-async';
import ApplicantOnboardingNew from './pages/onboarding/ApplicantOnboardingNew';
import EmployerOnboarding from './pages/employer/onboarding/EmployerOnboarding';
import EmployerRegister from './pages/employer/auth/Register'; // This line was uncommented in a previous step
import CreateJob from './pages/employer/jobs/create/CreateJob';
import CompanyProfile from './pages/employer/profile/CompanyProfile';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import CompanyReview from './pages/admin/CompanyReview';

const queryClient = new QueryClient();

// GTM Pageview Tracker Component
function GTMPageViewTracker() {
  const location = useLocation();

  useEffect(() => {
    // Send pageview to GTM when route changes
    if (window.dataLayer) {
      window.dataLayer.push({
        event: 'pageview',
        page: {
          url: location.pathname + location.search + location.hash,
          title: document.title,
        },
      });
    }
  }, [location]);

  return null;
}

function AppContent() {
  const { user, userProfile, isAuthenticating } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [hasCheckedOnboarding, setHasCheckedOnboarding] = useState(false);

  // Protect routes: redirect to onboarding if user hasn't completed it
  useEffect(() => {
    const checkOnboardingStatus = async () => {
      if (user && !isAuthenticating && userProfile && !hasCheckedOnboarding) {
        const hasRole = userProfile.role && userProfile.role !== undefined;

        if (!hasRole) return;

        const onboardingPaths = ['/onboarding/applicant', '/onboarding/recruiter', '/employer/onboarding'];
        const isOnOnboardingPage = onboardingPaths.includes(location.pathname);

        // For applicants, check if applicant profile exists
        if (userProfile.role === 'jobseeker') {
          try {
            const { getApplicantProfile } = await import('./lib/applicantService');
            const applicantProfile = await getApplicantProfile(user.uid);

            const hasCompletedOnboarding = !!applicantProfile;

            // If user needs onboarding but is not on an onboarding page, redirect them
            if (!hasCompletedOnboarding && !isOnOnboardingPage) {
              navigate('/onboarding/applicant', { replace: true });
            }
            // If onboarding is complete and user navigates to home, redirect to dashboard
            else if (hasCompletedOnboarding && location.pathname === '/') {
              navigate('/dashboard', { replace: true });
            }
            setHasCheckedOnboarding(true);
          } catch (error) {
            // If applicant profile doesn't exist, user needs onboarding
            if (!isOnOnboardingPage) {
              navigate('/onboarding/applicant', { replace: true });
            }
            setHasCheckedOnboarding(true);
          }
        } else if (userProfile.role === 'employer') {
          // For employers, check if recruiter profile with company_id exists
          try {
            const { recruiterService } = await import('./lib/recruiterService');
            const recruiter = await recruiterService.getRecruiterByFirebaseUid(user.uid);
            const hasCompletedOnboarding = !!recruiter?.company_id;

            // If recruiter needs onboarding but is not on onboarding page, redirect
            if (!hasCompletedOnboarding && !isOnOnboardingPage) {
              navigate('/onboarding/recruiter', { replace: true });
            }
            // If onboarding is complete and user navigates to home, redirect to employer dashboard
            else if (hasCompletedOnboarding && location.pathname === '/') {
              navigate('/employer/dashboard', { replace: true });
            }
            setHasCheckedOnboarding(true);
          } catch (error) {
            // If recruiter profile doesn't exist, user needs onboarding
            if (!isOnOnboardingPage) {
              navigate('/onboarding/recruiter', { replace: true });
            }
            setHasCheckedOnboarding(true);
          }
        } else {
          // Unknown role
          setHasCheckedOnboarding(true);
        }
      }
    };

    checkOnboardingStatus();
  }, [user, userProfile, isAuthenticating, navigate, location.pathname, hasCheckedOnboarding]);

  return (
    <>
      <GTMPageViewTracker />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<JobListing />} />
          <Route path="jobs" element={<JobListing />} />
          <Route path="about-us" element={<LandingPage />} />
          <Route path="jobs/:slug" element={<JobDetails />} />
          {/* <Route path="pricing" element={<PricingPage />} /> */}
          <Route path="contact" element={<ContactPage />} />
          <Route path="refer" element={<ReferAndEarn />} />
          <Route path="employer/dashboard" element={<EmployerDashboard />} />
          <Route path="employer/profile" element={<CompanyProfile />} />
          <Route path="blog" element={<BlogListing />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          <Route path="post-job" element={<PostJob />} />
          <Route path="onboarding/applicant" element={<ApplicantOnboardingNew />} />
          <Route path="onboarding/recruiter" element={<EmployerOnboarding />} />
          <Route path="employer/jobs/create" element={<CreateJob />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="admin/dashboard" element={<AdminDashboard />} />
          <Route path="admin/company/:id" element={<CompanyReview />} />
        </Route>
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="employer/register" element={<EmployerRegister />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <div className="min-h-screen bg-background">
            <Analytics />
            <AppContent />
          </div>
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
