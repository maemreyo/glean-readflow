/**
 * Authentication utility functions for Supabase Auth.
 * 
 * Provides helper functions for user authentication operations including
 * sign up, sign in, sign out, and profile management.
 */

import { supabase } from './client';
import type { Profile, ProfileUpdate } from './types';

/**
 * Error class for authentication errors
 */
export class AuthError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'AuthError';
  }
}

/**
 * Sign up a new user with email and password.
 * 
 * @param email - User's email address
 * @param password - User's password (min 6 characters)
 * @param displayName - Optional display name for the profile
 * 
 * @returns The created user data or null if failed
 * @throws {AuthError} If sign up fails
 * 
 * @example
 * ```ts
 * import { signUp } from '@/lib/supabase/auth';
 * 
 * const user = await signUp('user@example.com', 'password123', 'John Doe');
 * ```
 */
export async function signUp(
  email: string,
  password: string,
  displayName?: string
): Promise<{ user: { id: string; email: string } | null; error: AuthError | null }> {
  try {
    // Sign up with Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName || email.split('@')[0],
        },
      },
    });

    if (error) {
      return {
        user: null,
        error: new AuthError(error.message, error.message),
      };
    }

    return {
      user: data.user
        ? { id: data.user.id, email: data.user.email! }
        : null,
      error: null,
    };
  } catch (error) {
    return {
      user: null,
      error: new AuthError(
        error instanceof Error ? error.message : 'Unknown error occurred'
      ),
    };
  }
}

/**
 * Sign in an existing user with email and password.
 * 
 * @param email - User's email address
 * @param password - User's password
 * 
 * @returns The signed in user data or null if failed
 * @throws {AuthError} If sign in fails
 * 
 * @example
 * ```ts
 * import { signIn } from '@/lib/supabase/auth';
 * 
 * const user = await signIn('user@example.com', 'password123');
 * ```
 */
export async function signIn(
  email: string,
  password: string
): Promise<{ user: { id: string; email: string } | null; error: AuthError | null }> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return {
        user: null,
        error: new AuthError(error.message, error.message),
      };
    }

    return {
      user: data.user
        ? { id: data.user.id, email: data.user.email! }
        : null,
      error: null,
    };
  } catch (error) {
    return {
      user: null,
      error: new AuthError(
        error instanceof Error ? error.message : 'Unknown error occurred'
      ),
    };
  }
}

/**
 * Sign out the current user.
 * 
 * @returns Success status or error
 * 
 * @example
 * ```ts
 * import { signOut } from '@/lib/supabase/auth';
 * 
 * const { error } = await signOut();
 * if (error) {
 *   console.error('Sign out failed:', error.message);
 * }
 * ```
 */
export async function signOut(): Promise<{ error: AuthError | null }> {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return { error: new AuthError(error.message, error.message) };
    }

    return { error: null };
  } catch (error) {
    return {
      error: new AuthError(
        error instanceof Error ? error.message : 'Unknown error occurred'
      ),
    };
  }
}

/**
 * Get the currently authenticated user.
 * 
 * @returns The current user data or null if not authenticated
 * 
 * @example
 * ```ts
 * import { getCurrentUser } from '@/lib/supabase/auth';
 * 
 * const user = await getCurrentUser();
 * if (user) {
 *   console.log('Current user:', user.email);
 * }
 * ```
 */
export async function getCurrentUser(): Promise<{
  user: { id: string; email: string } | null;
  error: AuthError | null;
}> {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error) {
      return {
        user: null,
        error: new AuthError(error.message, error.message),
      };
    }

    return {
      user: user ? { id: user.id, email: user.email! } : null,
      error: null,
    };
  } catch (error) {
    return {
      user: null,
      error: new AuthError(
        error instanceof Error ? error.message : 'Unknown error occurred'
      ),
    };
  }
}

/**
 * Get the current user's session.
 * 
 * @returns The current session data or null if not authenticated
 */
export async function getSession(): Promise<{
  session: { user: { id: string; email: string } } | null;
  error: AuthError | null;
}> {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();

    if (error) {
      return {
        session: null,
        error: new AuthError(error.message, error.message),
      };
    }

    return {
      session: session
        ? { user: { id: session.user.id, email: session.user.email! } }
        : null,
      error: null,
    };
  } catch (error) {
    return {
      session: null,
      error: new AuthError(
        error instanceof Error ? error.message : 'Unknown error occurred'
      ),
    };
  }
}

/**
 * Get the current user's profile data.
 * 
 * @returns The user's profile or null if not found
 * 
 * @example
 * ```ts
 * import { getProfile } from '@/lib/supabase/auth';
 * 
 * const profile = await getProfile();
 * if (profile) {
 *   console.log('Display name:', profile.display_name);
 * }
 * ```
 */
export async function getProfile(): Promise<{
  profile: Profile | null;
  error: AuthError | null;
}> {
  try {
    // First get the current user
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { profile: null, error: new AuthError('Not authenticated') };
    }

    // Fetch profile data
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      return {
        profile: null,
        error: new AuthError(error.message, error.message),
      };
    }

    return { profile: data, error: null };
  } catch (error) {
    return {
      profile: null,
      error: new AuthError(
        error instanceof Error ? error.message : 'Unknown error occurred'
      ),
    };
  }
}

/**
 * Update the current user's profile.
 * 
 * @param updates - Profile fields to update
 * 
 * @returns The updated profile or null if failed
 * 
 * @example
 * ```ts
 * import { updateProfile } from '@/lib/supabase/auth';
 * 
 * const profile = await updateProfile({
 *   display_name: 'John Doe',
 *   bio: 'English learner'
 * });
 * ```
 */
export async function updateProfile(
  updates: ProfileUpdate
): Promise<{ profile: Profile | null; error: AuthError | null }> {
  try {
    // First get the current user
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { profile: null, error: new AuthError('Not authenticated') };
    }

    // Update profile data
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();

    if (error) {
      return {
        profile: null,
        error: new AuthError(error.message, error.message),
      };
    }

    return { profile: data, error: null };
  } catch (error) {
    return {
      profile: null,
      error: new AuthError(
        error instanceof Error ? error.message : 'Unknown error occurred'
      ),
    };
  }
}

/**
 * Send a password reset email.
 * 
 * @param email - User's email address
 * @param redirectTo - URL to redirect to after password reset
 * 
 * @returns Success status or error
 * 
 * @example
 * ```ts
 * import { resetPassword } from '@/lib/supabase/auth';
 * 
 * const { error } = await resetPassword('user@example.com', '/auth/reset-password');
 * if (error) {
 *   console.error('Reset failed:', error.message);
 * }
 * ```
 */
export async function resetPassword(
  email: string,
  redirectTo: string = '/auth/reset-password'
): Promise<{ error: AuthError | null }> {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}${redirectTo}`,
    });

    if (error) {
      return { error: new AuthError(error.message, error.message) };
    }

    return { error: null };
  } catch (error) {
    return {
      error: new AuthError(
        error instanceof Error ? error.message : 'Unknown error occurred'
      ),
    };
  }
}

/**
 * Update the user's password.
 * 
 * @param newPassword - New password (min 6 characters)
 * 
 * @returns Success status or error
 * 
 * @example
 * ```ts
 * import { updatePassword } from '@/lib/supabase/auth';
 * 
 * const { error } = await updatePassword('newPassword123');
 * if (error) {
 *   console.error('Update failed:', error.message);
 * }
 * ```
 */
export async function updatePassword(
  newPassword: string
): Promise<{ error: AuthError | null }> {
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      return { error: new AuthError(error.message, error.message) };
    }

    return { error: null };
  } catch (error) {
    return {
      error: new AuthError(
        error instanceof Error ? error.message : 'Unknown error occurred'
      ),
    };
  }
}

/**
 * Subscribe to auth state changes.
 * 
 * @param callback - Function to call when auth state changes
 * 
 * @returns Unsubscribe function
 * 
 * @example
 * ```ts
 * import { onAuthStateChange } from '@/lib/supabase/auth';
 * 
 * const unsubscribe = onAuthStateChange((event, session) => {
 *   console.log('Auth event:', event);
 *   console.log('Session:', session);
 * });
 * 
 * // Later: unsubscribe();
 * ```
 */
export function onAuthStateChange(
  callback: (event: string, session: { user: { id: string; email: string } } | null) => void
): () => void {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    callback(
      event,
      session ? { user: { id: session.user.id, email: session.user.email! } } : null
    );
  });

  return () => {
    subscription.unsubscribe();
  };
}
