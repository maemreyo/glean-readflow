/**
 * Topic data utilities for the English Learning App.
 * 
 * Provides functions for:
 * - Publishing topic cards to the database
 * - Fetching published topics by ID
 * 
 * @see docs/database-schema.md for complete schema documentation
 */

import { supabase } from './client';
import type { Topic } from './types';
import type { TopicData } from '@/types/topic';

/**
 * Result type for topic operations
 */
export type TopicResult<T> = {
  data: T | null;
  error: Error | null;
};

/**
 * Publish a new topic card to the database
 * 
 * Creates a new topic entry with the provided card data.
 * The entire TopicData object is stored as JSONB in the content field.
 * 
 * @param data - Complete topic data to publish
 * @returns Created topic with generated ID
 * 
 * @example
 * ```ts
 * const { data: topic, error } = await publishTopic({
 *   title: "My Card Title",
 *   heroImage: "https://...",
 *   heroQuote: "Quote text",
 *   mainContentEn: "Content with [vocabulary]",
 *   mainContentVn: "Translated content",
 *   vocabList: [...]
 * });
 * 
 * if (topic) {
 *   console.log('Published with ID:', topic.id);
 *   const shareUrl = `/view/${topic.id}`;
 * }
 * ```
 */
export async function publishTopic(data: TopicData): Promise<TopicResult<Topic>> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: result, error } = await (supabase
      .from('topics')
      .insert({
        title: data.title,
        content: data,
      } as any)
      .select()
      .single() as any);

    if (error) throw error;

    return { data: result, error: null };
  } catch (error) {
    console.error('Error publishing topic:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to publish topic'),
    };
  }
}

/**
 * Fetch a topic by its ID
 * 
 * Retrieves a published topic card from the database.
 * 
 * @param id - Topic UUID
 * @returns Topic data with content
 * 
 * @example
 * ```ts
 * const { data: topic, error } = await getTopicById('uuid-here');
 * if (topic) {
 *   const topicData = topic.content as TopicData;
 *   console.log('Topic title:', topicData.title);
 * }
 * ```
 */
export async function getTopicById(id: string): Promise<TopicResult<Topic>> {
  try {
    const { data, error } = await supabase
      .from('topics')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error) {
    console.error('Error fetching topic:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to fetch topic'),
    };
  }
}

/**
 * Update an existing topic
 * 
 * @param id - Topic UUID to update
 * @param data - Partial topic data to update
 * @returns Updated topic data
 * 
 * @example
 * ```ts
 * const { data: topic, error } = await updateTopic('uuid-here', {
 *   title: 'Updated Title',
 *   content: { ...newContent }
 * });
 * ```
 */
export async function updateTopic(
  id: string,
  data: Partial<Pick<Topic, 'title' | 'content'>>
): Promise<TopicResult<Topic>> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: result, error } = await (supabase
      .from('topics')
      .update(data as any)
      .eq('id', id)
      .select()
      .single() as any);

    if (error) throw error;

    return { data: result, error: null };
  } catch (error) {
    console.error('Error updating topic:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to update topic'),
    };
  }
}

/**
 * Delete a topic
 * 
 * @param id - Topic UUID to delete
 * @returns Success status
 * 
 * @example
 * ```ts
 * const { error } = await deleteTopic('uuid-here');
 * if (error) {
 *   console.error('Failed to delete:', error.message);
 * }
 * ```
 */
export async function deleteTopic(id: string): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase
      .from('topics')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return { error: null };
  } catch (error) {
    console.error('Error deleting topic:', error);
    return {
      error: error instanceof Error ? error : new Error('Failed to delete topic'),
    };
  }
}
