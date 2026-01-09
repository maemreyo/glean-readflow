/**
 * Mock Supabase Client for testing
 */

const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
  created_at: new Date().toISOString(),
};

const mockSession = {
  user: mockUser,
  access_token: 'mock-access-token',
  refresh_token: 'mock-refresh-token',
};

const mockProfile = {
  id: 'test-user-id',
  display_name: 'Test User',
  avatar_url: null,
  bio: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mockSupabaseClient: any = {
  auth: {
    signUp: jest.fn().mockResolvedValue({
      data: { user: mockUser, session: mockSession },
      error: null,
    }),
    signInWithPassword: jest.fn().mockResolvedValue({
      data: { user: mockUser, session: mockSession },
      error: null,
    }),
    signOut: jest.fn().mockResolvedValue({ error: null }),
    getUser: jest.fn().mockResolvedValue({
      data: { user: mockUser, session: null },
      error: null,
    }),
    getSession: jest.fn().mockResolvedValue({
      data: { session: mockSession },
      error: null,
    }),
    resetPasswordForEmail: jest.fn().mockResolvedValue({ error: null }),
    updateUser: jest.fn().mockResolvedValue({
      data: { user: mockUser, session: null },
      error: null,
    }),
    onAuthStateChange: jest.fn().mockImplementation((callback: (event: string, session: typeof mockSession | null) => void) => {
      callback('INITIAL_SESSION', mockSession);
      return { unsubscribe: jest.fn() };
    }),
  },
  from: jest.fn().mockImplementation(() => ({
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({
      data: mockProfile,
      error: null,
    }),
  })),
};

jest.mock('@/lib/supabase/client', () => ({
  supabase: mockSupabaseClient,
}));

export { mockSupabaseClient, mockUser, mockSession, mockProfile };
