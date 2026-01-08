import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
  UserCredential,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import { blogSupabase } from './blogSupabase';
import { saveUserToSupabase } from './supabase';
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role?: 'jobseeker' | 'employer';
  phoneNumber?: string;
  address?: string;
  company?: string;
  location?: string;
  currentJobTitle?: string;
  currentCompany?: string;
  portfolioUrl?: string;
  linkedinUrl?: string;
  createdAt: any;
  updatedAt: any;
}

// Sign up with email and password
export const signUpWithEmail = async (
  email: string,
  password: string,
  displayName: string,
  additionalData?: { role?: 'jobseeker' | 'employer'; phoneNumber?: string; address?: string; company?: string }
): Promise<User> => {
  try {
    const userCredential: UserCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    const user = userCredential.user;

    // Update Firebase Auth profile
    await updateProfile(user, { displayName });

    // Create user profile in Supabase
    try {
      // Split displayName into first and last name
      const nameParts = displayName.trim().split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';

      // Generate username from email (before @ symbol)
      const username = user.email?.split('@')[0] || `user_${user.uid.substring(0, 8)}`;
      
      // Map role: 'jobseeker' -> 'applicant', 'employer' -> 'employer'
      const accountType = (additionalData?.role === 'employer') ? 'employer' : 'applicant';

      const { error } = await blogSupabase.from('users').insert([
        {
          firebase_uid: user.uid,
          email: user.email,
          username: username,
          first_name: firstName,
          last_name: lastName,
          account_type: accountType,
          password_hash: 'firebase_auth', // Placeholder since Firebase handles authentication
          phone: additionalData?.phoneNumber || null,
          email_verified: user.emailVerified || false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]);

      if (error) {
        console.error('Error creating user in Supabase:', error);
        console.error('Error details:', { code: error.code, message: error.message, details: error.details });
        throw error;
      }
      console.log('User profile created successfully in Supabase for:', user.uid);
    } catch (supabaseError: any) {
      console.error('Supabase operation failed:', supabaseError);
      // User is created in Firebase Auth, but Supabase sync failed
      // This is acceptable - user can still use the app
    }

    return user;
  } catch (error: any) {
    console.error('Error signing up:', error);
    throw new Error(error.message);
  }
};

// Sign in with email and password
export const signInWithEmail = async (
  email: string,
  password: string
): Promise<User> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error: any) {
    console.error('Error signing in:', error);
    throw new Error(error.message);
  }
};

// Google Sign UP: requires role and ensures account_type is set/created
export const signUpWithGoogle = async (role: 'jobseeker' | 'employer'): Promise<User> => {
  try {
    const userCredential = await signInWithPopup(auth, googleProvider);
    const user = userCredential.user;

    // Create or update user in Supabase with provided role
    try {
      // Check if user exists
      const { data: existingUser, error: fetchError } = await blogSupabase
        .from('users')
        .select('*')
        .eq('firebase_uid', user.uid)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        // PGRST116 = no rows returned, which is expected for new users
        console.error('Error checking user in Supabase:', fetchError);
      }

      if (!existingUser) {
        console.log('Creating new user profile in Supabase for Google signin:', user.uid);
        // Create new user profile
        // Split displayName into first and last name
        const displayName = user.displayName || 'User';
        const nameParts = displayName.trim().split(' ');
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';
        
        // Generate username from email
        const username = user.email?.split('@')[0] || `user_${user.uid.substring(0, 8)}`;
        
        // Map role: 'jobseeker' -> 'applicant', 'employer' -> 'employer'
        const accountType = (role === 'employer') ? 'employer' : 'applicant';

        const { error: insertError } = await blogSupabase.from('users').insert([
          {
            firebase_uid: user.uid,
            email: user.email,
            username: username,
            first_name: firstName,
            last_name: lastName,
            account_type: accountType,
            password_hash: 'firebase_auth', // Placeholder since Firebase handles authentication
            phone: user.phoneNumber || null,
            email_verified: user.emailVerified || false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ]);

        if (insertError) {
          console.error('Error creating user in Supabase:', insertError);
          console.error('Insert error details:', { code: insertError.code, message: insertError.message });
        } else {
          console.log('User profile created successfully in Supabase');
        }
      } else {
        console.log('User already exists in Supabase, updating if needed');
        // Update existing user - set account_type if not already set, using provided role
        const updateData: any = { updated_at: new Date().toISOString() };
        if (!existingUser.account_type) {
          const accountType = (role === 'employer') ? 'employer' : 'applicant';
          updateData.account_type = accountType;
        }

        const { error: updateError } = await blogSupabase
          .from('users')
          .update(updateData)
          .eq('firebase_uid', user.uid);

        if (updateError) {
          console.error('Error updating user in Supabase:', updateError);
        }
      }
    } catch (supabaseError: any) {
      console.error('Supabase operation failed:', supabaseError);
      // Authentication still succeeded even if Supabase sync failed
    }

    return user;
  } catch (error: any) {
    console.error('Error signing in with Google:', error);

    // Provide more helpful error messages
    if (error.code === 'auth/unauthorized-domain') {
      throw new Error('Please add localhost to authorized domains in Firebase Console (Authentication > Settings > Authorized domains)');
    } else if (error.code === 'auth/popup-blocked') {
      throw new Error('Pop-up was blocked. Please allow pop-ups for this site.');
    } else if (error.code === 'auth/popup-closed-by-user') {
      throw new Error('Sign-in cancelled.');
    }

    throw new Error(error.message || 'Google sign-up failed');
  }
};

// Google Sign IN: no role prompt; backfill account_type only when safely inferred
export const signInWithGoogle = async (): Promise<User> => {
  try {
    const userCredential = await signInWithPopup(auth, googleProvider);
    const user = userCredential.user;

    // Check user and backfill account_type only if inferable
    try {
      const { data: existingUser, error: fetchError } = await blogSupabase
        .from('users')
        .select('*')
        .eq('firebase_uid', user.uid)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        console.error('Error checking user in Supabase:', fetchError);
      }

      if (!existingUser) {
        // Do not create a user without explicit role in sign-in path
        return user;
      }

      if (!existingUser.account_type) {
        try {
          const { getApplicantProfile } = await import('./applicantService');
          const applicantProfile = await getApplicantProfile(user.uid);
          if (applicantProfile) {
            const { error: updateError } = await blogSupabase
              .from('users')
              .update({ account_type: 'applicant', updated_at: new Date().toISOString() })
              .eq('firebase_uid', user.uid);
            if (updateError) {
              console.error('Error backfilling account_type:', updateError);
            }
          }
        } catch (e) {
          // Ignore inference errors; continue sign-in
        }
      }
    } catch (supabaseError: any) {
      console.error('Supabase operation failed:', supabaseError);
    }

    return user;
  } catch (error: any) {
    console.error('Error signing in with Google:', error);

    if (error.code === 'auth/unauthorized-domain') {
      throw new Error('Please add localhost to authorized domains in Firebase Console (Authentication > Settings > Authorized domains)');
    } else if (error.code === 'auth/popup-blocked') {
      throw new Error('Pop-up was blocked. Please allow pop-ups for this site.');
    } else if (error.code === 'auth/popup-closed-by-user') {
      throw new Error('Sign-in cancelled.');
    }

    throw new Error(error.message || 'Google sign-in failed');
  }
};

// Sign out
export const logOut = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error: any) {
    console.error('Error signing out:', error);
    throw new Error(error.message);
  }
};

// Get user profile from Supabase using Firebase UID
export const getUserProfile = async (firebaseUid: string): Promise<UserProfile | null> => {
  try {
    const { data, error } = await blogSupabase
      .from('users')
      .select('*')
      .eq('firebase_uid', firebaseUid)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned - user doesn't exist yet
        return null;
      }
      console.error('Error getting user profile:', error);
      return null;
    }

    // Map Supabase format to UserProfile interface
    // Convert account_type back to role format for compatibility
    const role = data.account_type === 'applicant' ? 'jobseeker' : 'employer';
    
    return {
      uid: data.user_id,
      email: data.email,
      displayName: `${data.first_name || ''} ${data.last_name || ''}`.trim() || 'User',
      role: role as 'jobseeker' | 'employer',
      phoneNumber: data.phone,
      address: '',
      company: '',
      location: '',
      currentJobTitle: '',
      currentCompany: '',
      portfolioUrl: '',
      linkedinUrl: '',
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  } catch (error: any) {
    console.error('Error getting user profile:', error);
    return null;
  }
};

// Update user profile in Supabase
export const updateUserProfile = async (
  firebaseUid: string,
  data: Partial<UserProfile>
): Promise<void> => {
  try {
    // Map UserProfile fields to Supabase column names
    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    if (data.displayName !== undefined) {
      const nameParts = data.displayName.trim().split(' ');
      updateData.first_name = nameParts[0] || '';
      updateData.last_name = nameParts.slice(1).join(' ') || '';
    }
    if (data.role !== undefined) {
      // Map 'jobseeker' -> 'applicant', 'employer' -> 'employer'
      updateData.account_type = (data.role === 'employer') ? 'employer' : 'applicant';
    }
    if (data.phoneNumber !== undefined) updateData.phone = data.phoneNumber;
    // Note: address, company, location, job titles, urls are not in the current table schema
    // They would need to be added to the users table or stored in a separate profile table

    const { error } = await blogSupabase
      .from('users')
      .update(updateData)
      .eq('firebase_uid', firebaseUid);

    if (error) {
      console.error('Error updating user profile:', error);
      throw new Error(error.message);
    }
  } catch (error: any) {
    console.error('Error updating user profile:', error);
    throw new Error(error.message);
  }
};



