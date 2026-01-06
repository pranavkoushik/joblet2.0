import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateUserProfile } from '@/lib/firebaseAuth';
import { updateProfile } from 'firebase/auth';
import { auth } from '@/lib/firebase';

const RecruiterDashboard = () => {
  const { userProfile, user, refreshUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form state
  const [displayName, setDisplayName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [company, setCompany] = useState('');

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setPhoneNumber(userProfile.phoneNumber || '');
      setCompany(userProfile.company || '');
    }
  }, [userProfile]);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset form state to initial profile data
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setPhoneNumber(userProfile.phoneNumber || '');
      setCompany(userProfile.company || '');
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Update Firestore profile
      await updateUserProfile(user.uid, { displayName, phoneNumber, company });

      // Also update Firebase Auth profile for consistency
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName });
      }

      await refreshUser();
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Failed to save profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">Recruiter Dashboard</h1>
        {!isEditing && (
          <Button onClick={handleEdit}>Edit Profile</Button>
        )}
      </div>

      <div className="space-y-6">
        <div>
          <Label htmlFor="displayName">Name</Label>
          {isEditing ? (
            <Input
              id="displayName"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="max-w-sm"
            />
          ) : (
            <p className="text-lg">{userProfile?.displayName}</p>
          )}
        </div>
        <div>
          <Label>Email</Label>
          <p className="text-lg text-gray-500">{userProfile?.email}</p>
        </div>
        <div>
          <Label htmlFor="phone">Phone Number</Label>
          {isEditing ? (
            <Input
              id="phone"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="max-w-sm"
            />
          ) : (
            <p className="text-lg">{userProfile?.phoneNumber || 'Not provided'}</p>
          )}
        </div>
        <div>
          <Label htmlFor="company">Company</Label>
          {isEditing ? (
            <Input
              id="company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="max-w-sm"
            />
          ) : (
            <p className="text-lg">{userProfile?.company || 'Not provided'}</p>
          )}
        </div>

        {isEditing && (
          <div className="flex items-center space-x-2 pt-4">
            <Button onClick={handleSave} disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecruiterDashboard;
