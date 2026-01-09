/**
 * Tests for lib/supabase/stories.ts
 */

import { describe, it, expect, beforeEach, vi, afterEach } from '@jest/globals';

// Mock the supabase client
vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(),
          order: vi.fn(),
          limit: vi.fn(),
        })),
        order: vi.fn(),
        limit: vi.fn(),
      })),
      insert: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(),
        })),
      })),
      update: vi.fn(() => ({
        eq: vi.fn(() => ({
          select: vi.fn(() => ({
            single: vi.fn(),
          })),
        })),
      })),
      delete: vi.fn(() => ({
        eq: vi.fn(),
      })),
    })),
  },
}));

// Import the functions after mocking
import { 
  getStories, 
  getStoryById, 
  createStory, 
  updateStory, 
  deleteStory,
  getUserStories 
} from '@/lib/supabase/stories';

describe('stories.ts - getStories', () => {
  it('should return a list of stories', async () => {
    const mockStories = [
      { id: '1', title: 'Story 1', content: 'Content 1', user_id: 'user1' },
      { id: '2', title: 'Story 2', content: 'Content 2', user_id: 'user1' },
    ];

    const { supabase } = await import('@/lib/supabase/client');
    const fromMock = supabase.from as jest.Mock;
    const selectMock = vi.fn().mockReturnValue({
      order: vi.fn().mockResolvedValue({ data: mockStories, error: null }),
    });
    fromMock.mockReturnValue({ select: selectMock });

    const result = await getStories();
    expect(result).toEqual(mockStories);
  });

  it('should handle errors when fetching stories', async () => {
    const { supabase } = await import('@/lib/supabase/client');
    const fromMock = supabase.from as jest.Mock;
    const selectMock = vi.fn().mockReturnValue({
      order: vi.fn().mockResolvedValue({ data: null, error: new Error('Failed to fetch') }),
    });
    fromMock.mockReturnValue({ select: selectMock });

    const result = await getStories();
    expect(result).toBeNull();
  });
});

describe('stories.ts - getStoryById', () => {
  it('should return a single story by ID', async () => {
    const mockStory = { id: '1', title: 'Story 1', content: 'Content 1', user_id: 'user1' };

    const { supabase } = await import('@/lib/supabase/client');
    const fromMock = supabase.from as jest.Mock;
    const selectMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        single: vi.fn().mockResolvedValue({ data: mockStory, error: null }),
      }),
    });
    fromMock.mockReturnValue({ select: selectMock });

    const result = await getStoryById('1');
    expect(result).toEqual(mockStory);
  });

  it('should return null for non-existent story', async () => {
    const { supabase } = await import('@/lib/supabase/client');
    const fromMock = supabase.from as jest.Mock;
    const selectMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        single: vi.fn().mockResolvedValue({ data: null, error: null }),
      }),
    });
    fromMock.mockReturnValue({ select: selectMock });

    const result = await getStoryById('non-existent');
    expect(result).toBeNull();
  });
});

describe('stories.ts - createStory', () => {
  it('should create a new story', async () => {
    const newStory = { title: 'New Story', content: 'New Content', user_id: 'user1' };
    const createdStory = { id: '3', ...newStory };

    const { supabase } = await import('@/lib/supabase/client');
    const fromMock = supabase.from as jest.Mock;
    const insertMock = vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        single: vi.fn().mockResolvedValue({ data: createdStory, error: null }),
      }),
    });
    fromMock.mockReturnValue({ insert: insertMock });

    const result = await createStory(newStory);
    expect(result).toEqual(createdStory);
  });

  it('should handle creation errors', async () => {
    const newStory = { title: 'New Story', content: 'New Content', user_id: 'user1' };

    const { supabase } = await import('@/lib/supabase/client');
    const fromMock = supabase.from as jest.Mock;
    const insertMock = vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        single: vi.fn().mockResolvedValue({ data: null, error: new Error('Creation failed') }),
      }),
    });
    fromMock.mockReturnValue({ insert: insertMock });

    const result = await createStory(newStory);
    expect(result).toBeNull();
  });
});

describe('stories.ts - updateStory', () => {
  it('should update an existing story', async () => {
    const updates = { title: 'Updated Story' };
    const updatedStory = { id: '1', title: 'Updated Story', content: 'Content 1', user_id: 'user1' };

    const { supabase } = await import('@/lib/supabase/client');
    const fromMock = supabase.from as jest.Mock;
    const updateMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: updatedStory, error: null }),
        }),
      }),
    });
    fromMock.mockReturnValue({ update: updateMock });

    const result = await updateStory('1', updates);
    expect(result).toEqual(updatedStory);
  });

  it('should handle update errors', async () => {
    const updates = { title: 'Updated Story' };

    const { supabase } = await import('@/lib/supabase/client');
    const fromMock = supabase.from as jest.Mock;
    const updateMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: new Error('Update failed') }),
        }),
      }),
    });
    fromMock.mockReturnValue({ update: updateMock });

    const result = await updateStory('1', updates);
    expect(result).toBeNull();
  });
});

describe('stories.ts - deleteStory', () => {
  it('should delete a story', async () => {
    const { supabase } = await import('@/lib/supabase/client');
    const fromMock = supabase.from as jest.Mock;
    const deleteMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: null }),
    });
    fromMock.mockReturnValue({ delete: deleteMock });

    const result = await deleteStory('1');
    expect(result).toBe(true);
  });

  it('should handle delete errors', async () => {
    const { supabase } = await import('@/lib/supabase/client');
    const fromMock = supabase.from as jest.Mock;
    const deleteMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: new Error('Delete failed') }),
    });
    fromMock.mockReturnValue({ delete: deleteMock });

    const result = await deleteStory('1');
    expect(result).toBe(false);
  });
});

describe('stories.ts - getUserStories', () => {
  it('should return stories for a specific user', async () => {
    const mockStories = [
      { id: '1', title: 'Story 1', user_id: 'user1' },
      { id: '2', title: 'Story 2', user_id: 'user1' },
    ];

    const { supabase } = await import('@/lib/supabase/client');
    const fromMock = supabase.from as jest.Mock;
    const selectMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({ data: mockStories, error: null }),
      }),
    });
    fromMock.mockReturnValue({ select: selectMock });

    const result = await getUserStories('user1');
    expect(result).toEqual(mockStories);
  });

  it('should return empty array when user has no stories', async () => {
    const { supabase } = await import('@/lib/supabase/client');
    const fromMock = supabase.from as jest.Mock;
    const selectMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({ data: [], error: null }),
      }),
    });
    fromMock.mockReturnValue({ select: selectMock });

    const result = await getUserStories('user-without-stories');
    expect(result).toEqual([]);
  });
});
