import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User as FirebaseUser, onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import {
  signUpWithEmail,
  signInWithEmail,
  signInWithGoogle,
  signUpWithGoogle,
  logOut,
  getUserProfile,
  UserProfile,
} from './firebaseAuth';

interface AuthContextType {
  user: FirebaseUser | null;
  userProfile: UserProfile | null;
  isAuthenticating: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signUpWithGoogle: (role: 'jobseeker' | 'employer') => Promise<{ success: boolean; error?: string }>;
  register: (
    email: string,
    password: string,
    displayName: string,
    additionalData?: { role?: 'jobseeker' | 'employer'; phoneNumber?: string; address?: string; company?: string }
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(true);

  const refreshUser = async () => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      try {
        setIsAuthenticating(true);
        const profile = await getUserProfile(currentUser.uid);
        setUserProfile(profile);
      } catch (error) {
        console.error('Error fetching user profile:', error);
      } finally {
        setIsAuthenticating(false);
      }
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          setIsAuthenticating(true);
          const profile = await getUserProfile(firebaseUser.uid);
          setUser(firebaseUser);
          setUserProfile(profile);
        } catch (error: any) {
          // Only log non-offline errors
          if (error?.code !== 'unavailable' && !error?.message?.includes('offline')) {
            console.error('Error fetching user profile:', error);
          }
          setUserProfile(null);
        } finally {
          setIsAuthenticating(false);
        }
      } else {
        setUser(null);
        setUserProfile(null);
        setIsAuthenticating(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setIsAuthenticating(true);
      const user = await signInWithEmail(email, password);
      if (user) {
        const profile = await getUserProfile(user.uid);
        setUser(user);
        setUserProfile(profile);
      }
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Login failed',
      };
    } finally {
      setIsAuthenticating(false);
    }
  };

  const signInWithGoogleHandler = async () => {
    try {
      setIsAuthenticating(true);
      const user = await signInWithGoogle();
      if (user) {
        const profile = await getUserProfile(user.uid);
        setUser(user);
        setUserProfile(profile);
      }
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Google sign-in failed',
      };
    } finally {
      setIsAuthenticating(false);
    }
  };

  const signUpWithGoogleHandler = async (role: 'jobseeker' | 'employer') => {
    try {
      setIsAuthenticating(true);
      const user = await signUpWithGoogle(role);
      if (user) {
        const profile = await getUserProfile(user.uid);
        setUser(user);
        setUserProfile(profile);
      }
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Google sign-up failed',
      };
    } finally {
      setIsAuthenticating(false);
    }
  };

  const register = async (
    email: string,
    password: string,
    displayName: string,
    additionalData?: { role?: 'jobseeker' | 'employer'; phoneNumber?: string; address?: string; company?: string }
  ) => {
    try {
      setIsAuthenticating(true);
      const user = await signUpWithEmail(email, password, displayName, additionalData);
      if (user) {
        // Since this is a new user, their profile is created during signUpWithEmail.
        // We can fetch it to populate our context.
        const profile = await getUserProfile(user.uid);
        setUser(user);
        setUserProfile(profile);
      }
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Registration failed',
      };
    } finally {
      setIsAuthenticating(false);
    }
  };


  const logout = async () => {
    try {
      await logOut();
      setUser(null);
      setUserProfile(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        isAuthenticating,
        isAuthenticated: !!user,
        login,
        signInWithGoogle: signInWithGoogleHandler,
        signUpWithGoogle: signUpWithGoogleHandler,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
