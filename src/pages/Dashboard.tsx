import React from 'react';
import { useAuth } from '@/lib/auth-context';
import ApplicantDashboard from '@/components/dashboards/ApplicantDashboard';
import RecruiterDashboard from '@/components/dashboards/RecruiterDashboard';
import DashboardSkeleton from '@/components/dashboards/DashboardSkeleton';

const Dashboard = () => {
  const { userProfile, loading } = useAuth();

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (!userProfile) {
    // This case will be hit if the profile is loading or failed to load.
    // The auth context change makes loading faster, so userProfile might be null briefly.
    // A skeleton is appropriate here.
    return <DashboardSkeleton />;
  }

  if (!userProfile.role) {
    // This should theoretically not be reached if the OnboardingModal works correctly.
    return (
      <div className="flex justify-center items-center h-screen">
        Please select a role to continue.
      </div>
    );
  }

  return (
    <div>
      {userProfile.role === 'jobseeker' && <ApplicantDashboard />}
      {userProfile.role === 'employer' && <RecruiterDashboard />}
    </div>
  );
};

export default Dashboard;
