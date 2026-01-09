/**
 * Tests for Supabase Auth Utilities
 * 
 * Tests authentication functions including signUp, signIn, signOut, and profile operations.
 */

import { 
  signUp, 
  signIn, 
  signOut, 
  getCurrentUser, 
  getSession, 
  getProfile,
  updateProfile,
  AuthError 
} from '../auth';

// Import mock client
jest.mock('@/lib/supabase/client', () => ({
  supabase: {
    auth: {
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
      getUser: jest.fn(),
      getSession: jest.fn(),
      resetPasswordForEmail: jest.fn(),
      updateUser: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn(),
      update: jest.fn().mockReturnThis(),
    }),
  },
}));

import { supabase } from '@/lib/supabase/client';

describe('Auth Utilities', () => {
  const mockUser = {
    id: 'test-user-id',
    email: 'test@example.com',
  };

  const mockSession = {
    user: mockUser,
  };

  const mockProfile = {
    id: 'test-user-id',
    display_name: 'Test User',
    avatar_url: null,
    bio: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('signUp', () => {
    it('should successfully sign up a new user', async () => {
      (supabase.auth.signUp as jest.Mock).mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null,
      });

      const result = await signUp('test@example.com', 'password123', 'Test User');

      expect(result.user).toEqual(mockUser);
      expect(result.error).toBeNull();
      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        options: {
          data: {
            display_name: 'Test User',
          },
        },
      });
    });

    it('should return error when sign up fails', async () => {
      (supabase.auth.signUp as jest.Mock).mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Email already exists' },
      });

      const result = await signUp('test@example.com', 'password123');

      expect(result.user).toBeNull();
      expect(result.error).toBeInstanceOf(AuthError);
      expect(result.error?.message).toBe('Email already exists');
    });

    it('should use email prefix as display name when not provided', async () => {
      (supabase.auth.signUp as jest.Mock).mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null,
      });

      await signUp('john@example.com', 'password123');

      expect(supabase.auth.signUp).toHaveBeenCalledWith({
        email: 'john@example.com',
        password: 'password123',
        options: {
          data: {
            display_name: 'john',
          },
        },
      });
    });
  });

  describe('signIn', () => {
    it('should successfully sign in an existing user', async () => {
      (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null,
      });

      const result = await signIn('test@example.com', 'password123');

      expect(result.user).toEqual(mockUser);
      expect(result.error).toBeNull();
    });

    it('should return error when sign in fails', async () => {
      (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Invalid credentials' },
      });

      const result = await signIn('test@example.com', 'wrongpassword');

      expect(result.user).toBeNull();
      expect(result.error).toBeInstanceOf(AuthError);
      expect(result.error?.message).toBe('Invalid credentials');
    });
  });

  describe('signOut', () => {
    it('should successfully sign out user', async () => {
      (supabase.auth.signOut as jest.Mock).mockResolvedValue({
        error: null,
      });

      const result = await signOut();

      expect(result.error).toBeNull();
    });

    it('should return error when sign out fails', async () => {
      (supabase.auth.signOut as jest.Mock).mockResolvedValue({
        error: { message: 'Sign out failed' },
      });

      const result = await signOut();

      expect(result.error).toBeInstanceOf(AuthError);
      expect(result.error?.message).toBe('Sign out failed');
    });
  });

  describe('getCurrentUser', () => {
    it('should return current user when authenticated', async () => {
      (supabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const result = await getCurrentUser();

      expect(result.user).toEqual(mockUser);
      expect(result.error).toBeNull();
    });

    it('should return null user when not authenticated', async () => {
      (supabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const result = await getCurrentUser();

      expect(result.user).toBeNull();
      expect(result.error).toBeNull();
    });

    it('should return error when getUser fails', async () => {
      (supabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: null },
        error: { message: 'Failed to get user' },
      });

      const result = await getCurrentUser();

      expect(result.user).toBeNull();
      expect(result.error).toBeInstanceOf(AuthError);
    });
  });

  describe('getSession', () => {
    it('should return session when authenticated', async () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      const result = await getSession();

      expect(result.session).toEqual(mockSession);
      expect(result.error).toBeNull();
    });

    it('should return null session when not authenticated', async () => {
      (supabase.auth.getSession as jest.Mock).mockResolvedValue({
        data: { session: null },
        error: null,
      });

      const result = await getSession();

      expect(result.session).toBeNull();
      expect(result.error).toBeNull();
    });
  });

  describe('getProfile', () => {
    it('should return profile when user is authenticated', async () => {
      (supabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const mockFrom = supabase.from as jest.Mock;
      mockFrom.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: mockProfile,
          error: null,
        }),
      });

      const result = await getProfile();

      expect(result.profile).toEqual(mockProfile);
      expect(result.error).toBeNull();
    });

    it('should return error when user is not authenticated', async () => {
      (supabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const result = await getProfile();

      expect(result.profile).toBeNull();
      expect(result.error).toBeInstanceOf(AuthError);
      expect(result.error?.message).toBe('Not authenticated');
    });

    it('should return error when profile fetch fails', async () => {
      (supabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const mockFrom = supabase.from as jest.Mock;
      mockFrom.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Profile not found' },
        }),
      });

      const result = await getProfile();

      expect(result.profile).toBeNull();
      expect(result.error).toBeInstanceOf(AuthError);
    });
  });

  describe('updateProfile', () => {
    it('should successfully update profile', async () => {
      (supabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const updatedProfile = { ...mockProfile, display_name: 'Updated Name' };
      
      const mockFrom = supabase.from as jest.Mock;
      mockFrom.mockReturnValue({
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: updatedProfile,
          error: null,
        }),
      });

      const result = await updateProfile({ display_name: 'Updated Name' });

      expect(result.profile).toEqual(updatedProfile);
      expect(result.error).toBeNull();
    });

    it('should return error when user is not authenticated', async () => {
      (supabase.auth.getUser as jest.Mock).mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const result = await updateProfile({ display_name: 'Test' });

      expect(result.profile).toBeNull();
      expect(result.error).toBeInstanceOf(AuthError);
      expect(result.error?.message).toBe('Not authenticated');
    });
  });

  describe('AuthError', () => {
    it('should create error with message and code', () => {
      const error = new AuthError('Test error', 'TEST_CODE');

      expect(error.message).toBe('Test error');
      expect(error.code).toBe('TEST_CODE');
      expect(error.name).toBe('AuthError');
    });

    it('should create error without code', () => {
      const error = new AuthError('Test error');

      expect(error.message).toBe('Test error');
      expect(error.code).toBeUndefined();
    });
  });
});
