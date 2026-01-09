/**
 * Story data utilities for the English Learning App.
 * 
 * Provides functions for:
 * - Fetching stories (with expiry filter)
 * - Creating story from reading session
 * - Tracking story views
 * - Like/unlike story
 * - Getting stories by user
 * - Getting user's unviewed stories
 * 
 * @see docs/database-schema.md for complete schema documentation
 */

import { supabase } from './client';
import type {
  Story,
  StoryInsert,
  StoryView,
  StoryLike,
  StoryWithDetails,
  StoryWithInteractions,
  ReadingSession,
  Profile,
} from './types';

/**
 * Result type for story operations
 */
export type StoryResult<T> = {
  data: T | null;
  error: Error | null;
};

/**
 * Fetch all active (non-expired) stories with user and reading session details
 * 
 * @returns Stories with profile and reading session data
 * 
 * @example
 * ```ts
 * const { data: stories, error } = await fetchActiveStories();
 * if (stories) {
 *   stories.forEach(story => console.log(story.profile.display_name));
 * }
 * ```
 */
export async function fetchActiveStories(): Promise<StoryResult<StoryWithDetails[]>> {
  try {
    const { data, error } = await supabase
      .from('stories')
      .select(`
        id,
        reading_session_id,
        user_id,
        caption,
        views_count,
        likes_count,
        created_at,
        expires_at,
        profile:profiles!stories_user_id_fkey (
          display_name,
          avatar_url
        ),
        reading_session:reading_sessions (
          title,
          content,
          scroll_speed,
          font_size,
          text_color,
          background_color
        )
      `)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false });

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching active stories:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to fetch stories'),
    };
  }
}

/**
 * Fetch stories with current user's interaction status (viewed/liked)
 * 
 * @param userId - Current user's ID
 * @returns Stories with interaction data
 * 
 * @example
 * ```ts
 * const { data: stories, error } = await fetchStoriesWithInteractions(user.id);
 * ```
 */
export async function fetchStoriesWithInteractions(
  userId: string
): Promise<StoryResult<StoryWithInteractions[]>> {
  try {
    // First, get all active stories
    const { data: stories, error: storiesError } = await supabase
      .from('stories')
      .select(`
        id,
        reading_session_id,
        user_id,
        caption,
        views_count,
        likes_count,
        created_at,
        expires_at,
        profile:profiles!stories_user_id_fkey (
          display_name,
          avatar_url
        )
      `)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false });

    if (storiesError) throw storiesError;

    if (!stories || stories.length === 0) {
      return { data: [], error: null };
    }

    // Get story IDs
    const storyIds = stories.map((s) => s.id);

    // Fetch viewed stories
    const { data: viewedStories } = await supabase
      .from('story_views')
      .select('story_id')
      .eq('user_id', userId)
      .in('story_id', storyIds);

    const viewedStoryIds = new Set(viewedStories?.map((v) => v.story_id) || []);

    // Fetch liked stories
    const { data: likedStories } = await supabase
      .from('story_likes')
      .select('story_id')
      .eq('user_id', userId)
      .in('story_id', storyIds);

    const likedStoryIds = new Set(likedStories?.map((l) => l.story_id) || []);

    // Combine data
    const storiesWithInteractions: StoryWithInteractions[] = stories.map((story) => ({
      ...story,
      has_viewed: viewedStoryIds.has(story.id),
      has_liked: likedStoryIds.has(story.id),
    }));

    return { data: storiesWithInteractions, error: null };
  } catch (error) {
    console.error('Error fetching stories with interactions:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to fetch stories'),
    };
  }
}

/**
 * Create a new story from a reading session
 * 
 * @param readingSessionId - ID of the reading session to create story from
 * @param userId - ID of the user creating the story
 * @param caption - Optional caption for the story
 * @returns Created story data
 * 
 * @example
 * ```ts
 * const { data: story, error } = await createStoryFromReadingSession(
 *   'reading-session-id',
 *   'user-id',
 *   'Check out my reading practice!'
 * );
 * ```
 */
export async function createStoryFromReadingSession(
  readingSessionId: string,
  userId: string,
  caption?: string
): Promise<StoryResult<Story>> {
  try {
    const storyData: StoryInsert = {
      reading_session_id: readingSessionId,
      user_id: userId,
      caption: caption || null,
    };

    const { data, error } = await supabase
      .from('stories')
      .insert(storyData)
      .select()
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error creating story:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to create story'),
    };
  }
}

/**
 * Track a story view (increments view count and records view)
 * 
 * @param storyId - ID of the story being viewed
 * @param userId - ID of the user viewing the story
 * @returns Success status
 * 
 * @example
 * ```ts
 * const { error } = await trackStoryView('story-id', 'user-id');
 * if (error) {
 *   console.error('Failed to track view:', error.message);
 * }
 * ```
 */
export async function trackStoryView(
  storyId: string,
  userId: string
): Promise<{ error: Error | null }> {
  try {
    // First check if already viewed (due to unique constraint)
    const { data: existingView } = await supabase
      .from('story_views')
      .select('id')
      .eq('story_id', storyId)
      .eq('user_id', userId)
      .single();

    if (existingView) {
      // Already viewed, no need to increment
      return { error: null };
    }

    // Record the view
    const { error: viewError } = await supabase
      .from('story_views')
      .insert({
        story_id: storyId,
        user_id: userId,
      });

    if (viewError) {
      // If it's a unique constraint violation, the view was already recorded
      if (viewError.code === '23505') {
        return { error: null };
      }
      throw viewError;
    }

    // Increment the view count on the story
    // First try RPC function
    const { error: incrementError } = await supabase.rpc('increment_story_views', {
      story_id: storyId,
    });

    // If RPC doesn't exist, fall back to fetch and update
    if (incrementError) {
      const { data: story } = await supabase
        .from('stories')
        .select('views_count')
        .eq('id', storyId)
        .single();

      if (story) {
        const { error: updateError } = await supabase
          .from('stories')
          .update({
            views_count: story.views_count + 1,
          })
          .eq('id', storyId);

        if (updateError) throw updateError;
      }
    }

    return { error: null };
  } catch (error) {
    console.error('Error tracking story view:', error);
    return {
      error: error instanceof Error ? error : new Error('Failed to track view'),
    };
  }
}

/**
 * Like a story (increments like count and records like)
 * 
 * @param storyId - ID of the story to like
 * @param userId - ID of the user liking the story
 * @returns Success status
 * 
 * @example
 * ```ts
 * const { error } = await likeStory('story-id', 'user-id');
 * ```
 */
export async function likeStory(
  storyId: string,
  userId: string
): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase
      .from('story_likes')
      .insert({
        story_id: storyId,
        user_id: userId,
      });

    if (error) {
      // If it's a unique constraint violation, already liked
      if (error.code === '23505') {
        return { error: null };
      }
      throw error;
    }

    // Increment the like count on the story
    // First try RPC function
    const { error: incrementError } = await supabase.rpc('increment_story_likes', {
      story_id: storyId,
    });

    // If RPC doesn't exist, fall back to fetch and update
    if (incrementError) {
      const { data: story } = await supabase
        .from('stories')
        .select('likes_count')
        .eq('id', storyId)
        .single();

      if (story) {
        const { error: updateError } = await supabase
          .from('stories')
          .update({
            likes_count: story.likes_count + 1,
          })
          .eq('id', storyId);

        if (updateError) throw updateError;
      }
    }

    return { error: null };
  } catch (error) {
    console.error('Error liking story:', error);
    return {
      error: error instanceof Error ? error : new Error('Failed to like story'),
    };
  }
}

/**
 * Unlike a story (decrements like count and removes like record)
 * 
 * @param storyId - ID of the story to unlike
 * @param userId - ID of the user unliking the story
 * @returns Success status
 * 
 * @example
 * ```ts
 * const { error } = await unlikeStory('story-id', 'user-id');
 * ```
 */
export async function unlikeStory(
  storyId: string,
  userId: string
): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase
      .from('story_likes')
      .delete()
      .eq('story_id', storyId)
      .eq('user_id', userId);

    if (error) throw error;

    // Decrement the like count on the story
    const { error: decrementError } = await supabase.rpc('decrement_story_likes', {
      story_id: storyId,
    });

    if (decrementError) {
      // If RPC doesn't exist, fall back to direct update
      const { data: story } = await supabase
        .from('stories')
        .select('likes_count')
        .eq('id', storyId)
        .single();

      if (story && story.likes_count > 0) {
        const { error: updateError } = await supabase
          .from('stories')
          .update({
            likes_count: story.likes_count - 1,
          })
          .eq('id', storyId);

        if (updateError) throw updateError;
      }
    }

    return { error: null };
  } catch (error) {
    console.error('Error unliking story:', error);
    return {
      error: error instanceof Error ? error : new Error('Failed to unlike story'),
    };
  }
}

/**
 * Toggle story like status
 * 
 * @param storyId - ID of the story
 * @param userId - ID of the user
 * @param currentlyLiked - Current like status
 * @returns Success status
 * 
 * @example
 * ```ts
 * const { error } = await toggleStoryLike('story-id', 'user-id', true); // Will unlike
 * ```
 */
export async function toggleStoryLike(
  storyId: string,
  userId: string,
  currentlyLiked: boolean
): Promise<{ error: Error | null }> {
  if (currentlyLiked) {
    return unlikeStory(storyId, userId);
  } else {
    return likeStory(storyId, userId);
  }
}

/**
 * Get all stories by a specific user
 * 
 * @param userId - ID of the user
 * @param includeExpired - Whether to include expired stories (default: false)
 * @returns Stories by the user
 * 
 * @example
 * ```ts
 * const { data: stories, error } = await getStoriesByUser('user-id');
 * ```
 */
export async function getStoriesByUser(
  userId: string,
  includeExpired: boolean = false
): Promise<StoryResult<StoryWithDetails[]>> {
  try {
    let query = supabase
      .from('stories')
      .select(`
        id,
        reading_session_id,
        user_id,
        caption,
        views_count,
        likes_count,
        created_at,
        expires_at,
        profile:profiles!stories_user_id_fkey (
          display_name,
          avatar_url
        ),
        reading_session:reading_sessions (
          title,
          content,
          scroll_speed,
          font_size,
          text_color,
          background_color
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (!includeExpired) {
      query = query.gt('expires_at', new Date().toISOString());
    }

    const { data, error } = await query;

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching stories by user:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to fetch stories'),
    };
  }
}

/**
 * Get user's unviewed stories grouped by user
 * 
 * @param userId - Current user's ID
 * @returns Map of user IDs to their unviewed stories
 * 
 * @example
 * ```ts
 * const { data: unviewedMap, error } = await getUnviewedStoriesByUser('user-id');
 * if (unviewedMap) {
 *   for (const [userId, stories] of Object.entries(unviewedMap)) {
 *     console.log(`User ${userId} has ${stories.length} unviewed stories`);
 *   }
 * }
 * ```
 */
export async function getUnviewedStoriesByUser(
  userId: string
): Promise<StoryResult<Record<string, StoryWithDetails[]>>> {
  try {
    // Get all active stories
    const { data: allStories, error: storiesError } = await fetchActiveStories();

    if (storiesError) throw storiesError;

    if (!allStories || allStories.length === 0) {
      return { data: {}, error: null };
    }

    // Get all viewed story IDs for the user
    const { data: viewedStories } = await supabase
      .from('story_views')
      .select('story_id')
      .eq('user_id', userId);

    const viewedStoryIds = new Set(viewedStories?.map((v) => v.story_id) || []);

    // Filter out viewed stories and group by user
    const unviewedByUser: Record<string, StoryWithDetails[]> = {};

    for (const story of allStories) {
      // Skip own stories and viewed stories
      if (story.user_id === userId || viewedStoryIds.has(story.id)) {
        continue;
      }

      if (!unviewedByUser[story.user_id]) {
        unviewedByUser[story.user_id] = [];
      }

      unviewedByUser[story.user_id].push(story);
    }

    return { data: unviewedByUser, error: null };
  } catch (error) {
    console.error('Error fetching unviewed stories:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to fetch unviewed stories'),
    };
  }
}

/**
 * Get a single story with all details
 * 
 * @param storyId - ID of the story
 * @returns Story with full details
 * 
 * @example
 * ```ts
 * const { data: story, error } = await getStoryById('story-id');
 * ```
 */
export async function getStoryById(
  storyId: string
): Promise<StoryResult<StoryWithDetails>> {
  try {
    const { data, error } = await supabase
      .from('stories')
      .select(`
        id,
        reading_session_id,
        user_id,
        caption,
        views_count,
        likes_count,
        created_at,
        expires_at,
        profile:profiles!stories_user_id_fkey (
          display_name,
          avatar_url
        ),
        reading_session:reading_sessions (
          title,
          content,
          scroll_speed,
          font_size,
          text_color,
          background_color
        )
      `)
      .eq('id', storyId)
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching story:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to fetch story'),
    };
  }
}

/**
 * Check if a user has viewed a specific story
 * 
 * @param storyId - ID of the story
 * @param userId - ID of the user
 * @returns Whether the story has been viewed
 * 
 * @example
 * ```ts
 * const { data: hasViewed } = await hasUserViewedStory('story-id', 'user-id');
 * ```
 */
export async function hasUserViewedStory(
  storyId: string,
  userId: string
): Promise<{ data: boolean | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('story_views')
      .select('id')
      .eq('story_id', storyId)
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned, not viewed
        return { data: false, error: null };
      }
      throw error;
    }

    return { data: !!data, error: null };
  } catch (error) {
    console.error('Error checking view status:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to check view status'),
    };
  }
}

/**
 * Check if a user has liked a specific story
 * 
 * @param storyId - ID of the story
 * @param userId - ID of the user
 * @returns Whether the story has been liked
 * 
 * @example
 * ```ts
 * const { data: hasLiked } = await hasUserLikedStory('story-id', 'user-id');
 * ```
 */
export async function hasUserLikedStory(
  storyId: string,
  userId: string
): Promise<{ data: boolean | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('story_likes')
      .select('id')
      .eq('story_id', storyId)
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned, not liked
        return { data: false, error: null };
      }
      throw error;
    }

    return { data: !!data, error: null };
  } catch (error) {
    console.error('Error checking like status:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to check like status'),
    };
  }
}

/**
 * Delete a story
 * 
 * @param storyId - ID of the story to delete
 * @returns Success status
 * 
 * @example
 * ```ts
 * const { error } = await deleteStory('story-id');
 * ```
 */
export async function deleteStory(storyId: string): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase
      .from('stories')
      .delete()
      .eq('id', storyId);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    console.error('Error deleting story:', error);
    return {
      error: error instanceof Error ? error : new Error('Failed to delete story'),
    };
  }
}

/**
 * Get stories count for a user
 * 
 * @param userId - ID of the user
 * @param includeExpired - Whether to include expired stories
 * @returns Count of stories
 * 
 * @example
 * ```ts
 * const { data: count } = await getUserStoriesCount('user-id');
 * ```
 */
export async function getUserStoriesCount(
  userId: string,
  includeExpired: boolean = false
): Promise<{ data: number | null; error: Error | null }> {
  try {
    let query = supabase
      .from('stories')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (!includeExpired) {
      query = query.gt('expires_at', new Date().toISOString());
    }

    const { count, error } = await query;

    if (error) throw error;

    return { data: count || 0, error: null };
  } catch (error) {
    console.error('Error getting stories count:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to get stories count'),
    };
  }
}
