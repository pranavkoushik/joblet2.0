import React, { useState } from 'react';
import { useAuth } from '../lib/auth-context';
import { updateUserProfile } from '../lib/firebaseAuth';
import { useNavigate } from 'react-router-dom';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRoleSelected: (role: 'jobseeker' | 'employer') => void;
}

export default function OnboardingModal({ isOpen, onClose, onRoleSelected }: OnboardingModalProps) {
  const [loading, setLoading] = useState(false); // Keep loading for button state
  const handleRoleSelection = async (role: 'jobseeker' | 'employer') => {
    setLoading(true);
    // Delegate profile update and navigation to parent
    onRoleSelected(role);
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 p-8">
        <h2 className="text-2xl font-bold mb-4">Complete Your Profile</h2>
        <p className="text-gray-600 mb-6">
          To get the most out of Joblet, please select your role.
        </p>

        <div className="space-y-4">
          <button
            onClick={() => handleRoleSelection('jobseeker')}
            disabled={loading}
            className="w-full btn btn-primary"
          >
            {loading ? 'Please wait...' : 'I am a Job Seeker'}
          </button>
          <button
            onClick={() => handleRoleSelection('employer')}
            disabled={loading}
            className="w-full btn btn-primary"
          >
            {loading ? 'Please wait...' : 'I am a Recruiter'}
          </button>
        </div>
      </div>
    </div>
  );
}
