import React, { useState } from 'react';
import { useAuth } from '../../lib/auth-context';
import { updateUserProfile } from '../../lib/firebaseAuth';
import { Button } from '../ui/button';
import { useNavigate } from 'react-router-dom';

const ChooseRole = () => {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRoleSelection = async (role: 'jobseeker' | 'employer') => {
    if (!user) return;

    setLoading(true);

    try {
      await updateUserProfile(user.uid, { role });
      await refreshUser();
      if (role === 'jobseeker') {
        navigate('/onboarding/applicant');
      } else if (role === 'employer') {
        navigate('/onboarding/recruiter');
      }
    } catch (error) {
      console.error('Error updating user role:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4">Choose Your Role</h2>
      <p className="text-gray-600 mb-6">
        To get the most out of Joblet, please select your role.
      </p>

      <div className="space-y-4">
        <Button
          onClick={() => handleRoleSelection('jobseeker')}
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Please wait...' : 'I am a Job Seeker'}
        </Button>
        <Button
          onClick={() => handleRoleSelection('employer')}
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Please wait...' : 'I am a Recruiter'}
        </Button>
      </div>
    </div>
  );
};

export default ChooseRole;
