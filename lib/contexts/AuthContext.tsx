'use client';

/**
 * Authentication Context for the English Learning App.
 * 
 * Provides authentication state and functions throughout the application
 * using React Context API and Supabase Auth.
 * 
 * @example
 * ```tsx
 * import { useAuth } from '@/lib/contexts/AuthContext';
 * 
 * function MyComponent() {
 *   const { user, profile, signIn, signOut, isLoading } = useAuth();
 * 
 *   if (isLoading) return <div>Loading...</div>;
 *   if (!user) return <div>Please sign in</div>;
 * 
 *   return <div>Welcome, {profile?.display_name}!</div>;
 * }
 * ```
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { Profile } from '@/lib/supabase/types';
import { supabase } from '@/lib/supabase/client';
import { getProfile, onAuthStateChange, type AuthError } from '@/lib/supabase/auth';

/**
 * Authentication state types
 */
export type AuthState = 'loading' | 'authenticated' | 'unauthenticated';

/**
 * User data structure
 */
export interface AuthUser {
  id: string;
  email: string;
}

/**
 * Authentication context value shape
 */
export interface AuthContextValue {
  /** Current authentication state */
  authState: AuthState;
  /** Current user data (if authenticated) */
  user: AuthUser | null;
  /** User profile data (if authenticated) */
  profile: Profile | null;
  /** Whether authentication state is being loaded */
  isLoading: boolean;
  /** Sign up a new user */
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  /** Sign in an existing user */
  signIn: (email: string, password: string) => Promise<void>;
  /** Sign out the current user */
  signOut: () => Promise<void>;
  /** Refresh user profile data */
  refreshProfile: () => Promise<void>;
  /** Update user profile */
  updateProfile: (updates: Partial<Pick<Profile, 'display_name' | 'avatar_url' | 'bio'>>) => Promise<void>;
  /** Reset password */
  resetPassword: (email: string) => Promise<void>;
}

/**
 * Authentication context
 */
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * Props for AuthProvider component
 */
export interface AuthProviderProps {
  children: React.ReactNode;
}

/**
 * Authentication Provider Component
 * 
 * Wraps the application to provide authentication state and functions.
 * Handles session management with auto-refresh via Supabase auth.
 * 
 * @example
 * ```tsx
 * // app/layout.tsx
 * import { AuthProvider } from '@/lib/contexts/AuthContext';
 * 
 * export default function RootLayout({ children }) {
 *   return (
 *     <html>
 *       <body>
 *         <AuthProvider>
 *           {children}
 *         </AuthProvider>
 *       </body>
 *     </html>
 *   );
 * }
 * ```
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const [authState, setAuthState] = useState<AuthState>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  /**
   * Fetch user profile data
   */
  const fetchProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      return;
    }

    const { profile: profileData, error } = await getProfile();
    
    if (error) {
      console.error('Error fetching profile:', error.message);
      // Don't throw error, just log it
      return;
    }

    if (profileData) {
      setProfile(profileData);
    }
  }, [user]);

  /**
   * Sign up a new user
   */
  const signUp = useCallback(async (
    email: string,
    password: string,
    displayName?: string
  ) => {
    const { signUp: signUpFn } = await import('@/lib/supabase/auth');
    const { user: newUser, error } = await signUpFn(email, password, displayName);

    if (error) {
      throw error;
    }

    if (newUser) {
      setUser(newUser);
      setAuthState('authenticated');
      await fetchProfile();
      router.push('/');
    }
  }, [router, fetchProfile]);

  /**
   * Sign in an existing user
   */
  const signIn = useCallback(async (email: string, password: string) => {
    const { signIn: signInFn } = await import('@/lib/supabase/auth');
    const { user: signedInUser, error } = await signInFn(email, password);

    if (error) {
      throw error;
    }

    if (signedInUser) {
      setUser(signedInUser);
      setAuthState('authenticated');
      await fetchProfile();
      router.push('/');
    }
  }, [router, fetchProfile]);

  /**
   * Sign out the current user
   */
  const signOut = useCallback(async () => {
    const { signOut: signOutFn } = await import('@/lib/supabase/auth');
    const { error } = await signOutFn();

    if (error) {
      throw error;
    }

    setUser(null);
    setProfile(null);
    setAuthState('unauthenticated');
    router.push('/auth/login');
  }, [router]);

  /**
   * Refresh user profile data
   */
  const refreshProfile = useCallback(async () => {
    await fetchProfile();
  }, [fetchProfile]);

  /**
   * Update user profile
   */
  const updateProfile = useCallback(async (
    updates: Partial<Pick<Profile, 'display_name' | 'avatar_url' | 'bio'>>
  ) => {
    const { updateProfile: updateProfileFn } = await import('@/lib/supabase/auth');
    const { profile: updatedProfile, error } = await updateProfileFn(updates);

    if (error) {
      throw error;
    }

    if (updatedProfile) {
      setProfile(updatedProfile);
    }
  }, []);

  /**
   * Reset password
   */
  const resetPassword = useCallback(async (email: string) => {
    const { resetPassword: resetPasswordFn } = await import('@/lib/supabase/auth');
    const { error } = await resetPasswordFn(email);

    if (error) {
      throw error;
    }
  }, []);

  // Initialize auth state on mount
  useEffect(() => {
    let mounted = true;

    // Get initial session
    const initializeAuth = async () => {
      const { getSession } = await import('@/lib/supabase/auth');
      const { session, error } = await getSession();

      if (!mounted) return;

      if (error) {
        console.error('Error getting session:', error.message);
        setAuthState('unauthenticated');
        return;
      }

      if (session?.user) {
        setUser(session.user);
        setAuthState('authenticated');
      } else {
        setAuthState('unauthenticated');
      }
    };

    initializeAuth();

    // Subscribe to auth state changes
    const unsubscribe = onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      if (event === 'SIGNED_IN' && session?.user) {
        setUser(session.user);
        setAuthState('authenticated');
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setProfile(null);
        setAuthState('unauthenticated');
      } else if (event === 'USER_UPDATED' && session?.user) {
        setUser(session.user);
        setAuthState('authenticated');
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  // Fetch profile when user changes
  useEffect(() => {
    if (user && authState === 'authenticated') {
      fetchProfile();
    }
  }, [user, authState, fetchProfile]);

  const value: AuthContextValue = {
    authState,
    user,
    profile,
    isLoading: authState === 'loading',
    signUp,
    signIn,
    signOut,
    refreshProfile,
    updateProfile,
    resetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to access authentication context
 * 
 * @throws {Error} If used outside of AuthProvider
 * 
 * @example
 * ```tsx
 * import { useAuth } from '@/lib/contexts/AuthContext';
 * 
 * function MyComponent() {
 *   const { user, profile, signIn, signOut, isLoading } = useAuth();
 * 
 *   if (isLoading) return <div>Loading...</div>;
 *   if (!user) return <button onClick={() => signIn('email', 'pass')}>Sign In</button>;
 * 
 *   return (
 *     <div>
 *       <p>Welcome, {profile?.display_name}!</p>
 *       <button onClick={signOut}>Sign Out</button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}

/**
 * HOC to protect components that require authentication
 * 
 * @example
 * ```tsx
 * import { withAuth } from '@/lib/contexts/AuthContext';
 * 
 * function ProtectedComponent() {
 *   return <div>This is protected</div>;
 * }
 * 
 * export default withAuth(ProtectedComponent);
 * ```
 */
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: React.ComponentType
) {
  return function AuthProtectedComponent(props: P) {
    const { authState, isLoading } = useAuth();

    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-pulse text-gray-500">Loading...</div>
        </div>
      );
    }

    if (authState !== 'authenticated') {
      const FallbackComponent = fallback || (() => (
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-gray-500">Please sign in to continue</p>
        </div>
      ));
      return <FallbackComponent />;
    }

    return <Component {...props} />;
  };
}
