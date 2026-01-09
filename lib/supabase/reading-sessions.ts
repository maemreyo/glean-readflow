/**
 * Reading Session utilities for the English Learning App.
 *
 * Provides functions for:
 * - Creating reading sessions
 * - Updating reading sessions
 * - Deleting reading sessions
 * - Getting user's reading sessions
 * - Getting public reading sessions
 * - Getting reading session by ID
 *
 * @see docs/database-schema.md for complete schema documentation
 */

import { supabase } from './client';
import type {
  ReadingSession,
  ReadingSessionInsert,
  ReadingSessionUpdate,
} from './types';

/**
 * Reading session with associated story (if exists)
 */
export interface ReadingSessionWithStory extends ReadingSession {
  story: {
    id: string;
    caption: string | null;
    views_count: number;
    likes_count: number;
    created_at: string;
    expires_at: string;
  } | null;
}

/**
 * Result type for reading session operations
 */
export type ReadingSessionResult<T> = {
  data: T | null;
  error: Error | null;
};

/**
 * Create a new reading session
 * 
 * @param userId - ID of the user creating the session
 * @param sessionData - Reading session data
 * @returns Created reading session
 * 
 * @example
 * ```ts
 * const { data: session, error } = await createReadingSession(userId, {
 *   title: 'My Practice Session',
 *   content: 'Text to practice...',
 *   scroll_speed: 50,
 *   font_size: 18,
 *   text_color: '#000000',
 *   background_color: '#FFFFFF',
 *   is_public: false,
 * });
 * ```
 */
export async function createReadingSession(
  userId: string,
  sessionData: Omit<ReadingSessionInsert, 'user_id'>
): Promise<ReadingSessionResult<ReadingSession>> {
  try {
    const { data, error } = await supabase
      .from('reading_sessions')
      .insert({ ...sessionData, user_id: userId })
      .select()
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error creating reading session:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to create reading session'),
    };
  }
}

/**
 * Update an existing reading session
 * 
 * @param sessionId - ID of the session to update
 * @param updates - Fields to update
 * @returns Updated reading session
 * 
 * @example
 * ```ts
 * const { data: session, error } = await updateReadingSession(sessionId, {
 *   title: 'Updated Title',
 *   content: 'Updated content...',
 * });
 * ```
 */
export async function updateReadingSession(
  sessionId: string,
  updates: ReadingSessionUpdate
): Promise<ReadingSessionResult<ReadingSession>> {
  try {
    const { data, error } = await supabase
      .from('reading_sessions')
      .update(updates)
      .eq('id', sessionId)
      .select()
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error updating reading session:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to update reading session'),
    };
  }
}

/**
 * Delete a reading session
 * 
 * @param sessionId - ID of the session to delete
 * @returns Success status
 * 
 * @example
 * ```ts
 * const { error } = await deleteReadingSession(sessionId);
 * if (error) {
 *   console.error('Failed to delete session:', error.message);
 * }
 * ```
 */
export async function deleteReadingSession(
  sessionId: string
): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase
      .from('reading_sessions')
      .delete()
      .eq('id', sessionId);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    console.error('Error deleting reading session:', error);
    return {
      error: error instanceof Error ? error : new Error('Failed to delete reading session'),
    };
  }
}

/**
 * Get all reading sessions for a user
 * 
 * @param userId - ID of the user
 * @param includePublic - Whether to include public sessions (default: true)
 * @returns User's reading sessions
 * 
 * @example
 * ```ts
 * const { data: sessions, error } = await getUserReadingSessions(userId);
 * ```
 */
export async function getUserReadingSessions(
  userId: string,
  includePublic: boolean = true
): Promise<ReadingSessionResult<ReadingSessionWithStory[]>> {
  try {
    const { data, error } = await supabase
      .from('reading_sessions')
      .select(`
        *,
        story:stories(
          id,
          caption,
          views_count,
          likes_count,
          created_at,
          expires_at
        )
      `)
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching user reading sessions:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to fetch reading sessions'),
    };
  }
}

/**
 * Get public reading sessions
 * 
 * @param limit - Maximum number of sessions to return (default: 20)
 * @param offset - Number of sessions to skip (default: 0)
 * @returns Public reading sessions
 * 
 * @example
 * ```ts
 * const { data: sessions, error } = await getPublicReadingSessions(20);
 * ```
 */
export async function getPublicReadingSessions(
  limit: number = 20,
  offset: number = 0
): Promise<ReadingSessionResult<ReadingSessionWithProfile[]>> {
  try {
    const { data, error } = await supabase
      .from('reading_sessions')
      .select(`
        *,
        profile:profiles(
          display_name,
          avatar_url
        )
      `)
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching public reading sessions:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to fetch public sessions'),
    };
  }
}

/**
 * Get a reading session by ID
 * 
 * @param sessionId - ID of the session
 * @returns Reading session data
 * 
 * @example
 * ```ts
 * const { data: session, error } = await getReadingSessionById(sessionId);
 * ```
 */
export async function getReadingSessionById(
  sessionId: string
): Promise<ReadingSessionResult<ReadingSession>> {
  try {
    const { data, error } = await supabase
      .from('reading_sessions')
      .select()
      .eq('id', sessionId)
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching reading session:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to fetch reading session'),
    };
  }
}

/**
 * Get reading sessions that have been published as stories
 * 
 * @param userId - ID of the user
 * @returns Published reading sessions
 * 
 * @example
 * ```ts
 * const { data: sessions, error } = await getPublishedReadingSessions(userId);
 * ```
 */
export async function getPublishedReadingSessions(
  userId: string
): Promise<ReadingSessionResult<ReadingSessionWithStory[]>> {
  try {
    const { data, error } = await supabase
      .from('reading_sessions')
      .select(`
        *,
        story:stories(
          id,
          caption,
          views_count,
          likes_count,
          created_at,
          expires_at
        )
      `)
      .eq('user_id', userId)
      .not('story', 'is', null)
      .order('updated_at', { ascending: false });

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching published reading sessions:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to fetch published sessions'),
    };
  }
}

/**
 * Get reading sessions that are drafts (not published as stories)
 * 
 * @param userId - ID of the user
 * @returns Draft reading sessions
 * 
 * @example
 * ```ts
 * const { data: sessions, error } = await getDraftReadingSessions(userId);
 * ```
 */
export async function getDraftReadingSessions(
  userId: string
): Promise<ReadingSessionResult<ReadingSession[]>> {
  try {
    const { data, error } = await supabase
      .from('reading_sessions')
      .select(`
        id,
        user_id,
        title,
        content,
        scroll_speed,
        font_size,
        text_color,
        background_color,
        is_public,
        created_at,
        updated_at
      `)
      .eq('user_id', userId)
      .not('id', 'in', `(SELECT reading_session_id FROM stories WHERE user_id = '${userId}')`)
      .order('updated_at', { ascending: false });

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching draft reading sessions:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to fetch draft sessions'),
    };
  }
}

/**
 * Check if a reading session has been published as a story
 * 
 * @param sessionId - ID of the reading session
 * @returns Whether the session has a story
 * 
 * @example
 * ```ts
 * const { data: isPublished } = await isSessionPublished(sessionId);
 * ```
 */
export async function isSessionPublished(
  sessionId: string
): Promise<{ data: boolean | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('stories')
      .select('id')
      .eq('reading_session_id', sessionId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned, not published
        return { data: false, error: null };
      }
      throw error;
    }

    return { data: !!data, error: null };
  } catch (error) {
    console.error('Error checking if session is published:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to check publish status'),
    };
  }
}

/**
 * Get reading session count for a user
 * 
 * @param userId - ID of the user
 * @returns Count of reading sessions
 * 
 * @example
 * ```ts
 * const { data: count } = await getUserReadingSessionsCount(userId);
 * ```
 */
export async function getUserReadingSessionsCount(
  userId: string
): Promise<{ data: number | null; error: Error | null }> {
  try {
    const { count, error } = await supabase
      .from('reading_sessions')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (error) throw error;

    return { data: count || 0, error: null };
  } catch (error) {
    console.error('Error getting reading sessions count:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to get sessions count'),
    };
  }
}

/**
 * Reading session with profile data (for public sessions)
 */
export interface ReadingSessionWithProfile extends ReadingSession {
  profile: {
    display_name: string | null;
    avatar_url: string | null;
  };
}
