/**
 * TypeScript type definitions for the Supabase database schema.
 * 
 * These types match the database tables defined in the migration script:
 * - profiles
 * - reading_sessions
 * - stories
 * - story_views
 * - story_likes
 * 
 * @see docs/database-schema.md for complete schema documentation
 */

/**
 * JSON column type for storing arbitrary JSON data
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

/**
 * Common database timestamp type
 */
export type DateTime = string;

/**
 * UUID type for primary and foreign keys
 */
export type UUID = string;

/**
 * ============================================================================
 * PROFILES TABLE
 * ============================================================================
 */

/**
 * Profile row structure from the profiles table
 */
export interface Profile {
  id: UUID;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: DateTime;
}

/**
 * Fields that can be inserted into the profiles table
 * Note: id and created_at are typically auto-generated
 */
export type ProfileInsert = Omit<Profile, 'created_at'> & {
  created_at?: DateTime;
};

/**
 * Fields that can be updated in the profiles table
 */
export type ProfileUpdate = Partial<
  Pick<Profile, 'display_name' | 'avatar_url' | 'bio'>
>;

/**
 * ============================================================================
 * READING SESSIONS TABLE
 * ============================================================================
 */

/**
 * Reading session row structure from the reading_sessions table
 */
export interface ReadingSession {
  id: UUID;
  user_id: UUID;
  title: string;
  content: string;
  scroll_speed: number;
  font_size: number;
  text_color: string;
  background_color: string;
  is_public: boolean;
  created_at: DateTime;
  updated_at: DateTime;
}

/**
 * Fields that can be inserted into the reading_sessions table
 * Note: id, created_at, and updated_at are typically auto-generated
 */
export type ReadingSessionInsert = Omit<
  ReadingSession,
  'id' | 'created_at' | 'updated_at'
> & {
  id?: UUID;
  created_at?: DateTime;
  updated_at?: DateTime;
};

/**
 * Fields that can be updated in the reading_sessions table
 */
export type ReadingSessionUpdate = Partial<
  Pick<
    ReadingSession,
    | 'title'
    | 'content'
    | 'scroll_speed'
    | 'font_size'
    | 'text_color'
    | 'background_color'
    | 'is_public'
  >
>;

/**
 * ============================================================================
 * STORIES TABLE
 * ============================================================================
 */

/**
 * Story row structure from the stories table
 */
export interface Story {
  id: UUID;
  reading_session_id: UUID;
  user_id: UUID;
  caption: string | null;
  views_count: number;
  likes_count: number;
  created_at: DateTime;
  expires_at: DateTime;
}

/**
 * Fields that can be inserted into the stories table
 * Note: id, views_count, likes_count, created_at, and expires_at are typically auto-generated
 */
export type StoryInsert = Omit<
  Story,
  'id' | 'views_count' | 'likes_count' | 'created_at' | 'expires_at'
> & {
  id?: UUID;
  views_count?: number;
  likes_count?: number;
  created_at?: DateTime;
  expires_at?: DateTime;
};

/**
 * Fields that can be updated in the stories table
 */
export type StoryUpdate = Partial<Pick<Story, 'caption'>>;

/**
 * ============================================================================
 * STORY VIEWS TABLE
 * ============================================================================
 */

/**
 * Story view row structure from the story_views table
 */
export interface StoryView {
  id: UUID;
  story_id: UUID;
  user_id: UUID;
  viewed_at: DateTime;
}

/**
 * Fields that can be inserted into the story_views table
 * Note: id and viewed_at are typically auto-generated
 */
export type StoryViewInsert = Omit<StoryView, 'id' | 'viewed_at'> & {
  id?: UUID;
  viewed_at?: DateTime;
};

/**
 * Fields that can be updated in the story_views table
 * (typically no updates needed for views)
 */
export type StoryViewUpdate = Partial<StoryView>;

/**
 * ============================================================================
 * STORY LIKES TABLE
 * ============================================================================
 */

/**
 * Story like row structure from the story_likes table
 */
export interface StoryLike {
  id: UUID;
  story_id: UUID;
  user_id: UUID;
  created_at: DateTime;
}

/**
 * Fields that can be inserted into the story_likes table
 * Note: id and created_at are typically auto-generated
 */
export type StoryLikeInsert = Omit<StoryLike, 'id' | 'created_at'> & {
  id?: UUID;
  created_at?: DateTime;
};

/**
 * Fields that can be updated in the story_likes table
 * (typically no updates needed for likes)
 */
export type StoryLikeUpdate = Partial<StoryLike>;

/**
 * ============================================================================
 * JOIN TYPES - Common Query Result Shapes
 * ============================================================================
 */

/**
 * Story with associated profile and reading session data
 * Useful for story feed queries
 */
export interface StoryWithDetails extends Story {
  profile: {
    display_name: string | null;
    avatar_url: string | null;
  };
  reading_session: {
    title: string;
    content: string;
    scroll_speed: number;
    font_size: number;
    text_color: string;
    background_color: string;
  };
}

/**
 * Story with user interaction data (viewed/liked status)
 * Useful for displaying stories with user interaction state
 */
export interface StoryWithInteractions extends Story {
  profile: {
    display_name: string | null;
    avatar_url: string | null;
  };
  has_viewed: boolean;
  has_liked: boolean;
}

/**
 * Reading session with owner profile data
 * Useful for displaying public reading sessions
 */
export interface ReadingSessionWithProfile extends ReadingSession {
  profile: {
    display_name: string | null;
    avatar_url: string | null;
  };
}

/**
 * Reading session with associated story (if exists)
 */
export interface ReadingSessionWithStory extends ReadingSession {
  story: {
    id: UUID;
    caption: string | null;
    views_count: number;
    likes_count: number;
    created_at: DateTime;
    expires_at: DateTime;
  } | null;
}

/**
 * ============================================================================
 * TOPICS TABLE
 * ============================================================================
 */

/**
 * Topic row structure from the topics table
 */
export interface Topic {
  id: UUID;
  created_at: DateTime;
  title: string | null;
  content: Json; // TopicData stored as JSONB
}

/**
 * Fields that can be inserted into the topics table
 * Note: id and created_at are typically auto-generated
 */
export type TopicInsert = Omit<Topic, 'id' | 'created_at'> & {
  id?: UUID;
  created_at?: DateTime;
};

/**
 * Fields that can be updated in the topics table
 */
export type TopicUpdate = Partial<Pick<Topic, 'title' | 'content'>>;

/**
 * ============================================================================
 * DATABASE TYPE DEFINITION
 * ============================================================================
 */

/**
 * Complete database schema type definition
 * Matches Supabase's expected format for type generation
 */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: ProfileInsert;
        Update: ProfileUpdate;
      };
      reading_sessions: {
        Row: ReadingSession;
        Insert: ReadingSessionInsert;
        Update: ReadingSessionUpdate;
      };
      stories: {
        Row: Story;
        Insert: StoryInsert;
        Update: StoryUpdate;
      };
      story_views: {
        Row: StoryView;
        Insert: StoryViewInsert;
        Update: StoryViewUpdate;
      };
      story_likes: {
        Row: StoryLike;
        Insert: StoryLikeInsert;
        Update: StoryLikeUpdate;
      };
      topics: {
        Row: Topic;
        Insert: TopicInsert;
        Update: TopicUpdate;
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}

/**
 * ============================================================================
 * UTILITY TYPES
 * ============================================================================
 */

/**
 * Extract row type from a table
 */
export type Row<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];

/**
 * Extract insert type from a table
 */
export type Insert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];

/**
 * Extract update type from a table
 */
export type Update<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];

/**
 * ============================================================================
 * QUERY HELPER TYPES
 * ============================================================================
 */

/**
 * Generic query response from Supabase
 */
export type QueryResponse<T> = {
  data: T | null;
  error: Error | null;
};

/**
 * Generic list query response from Supabase
 */
export type QueryListResponse<T> = {
  data: T[] | null;
  error: Error | null;
};

/**
 * Pagination parameters for list queries
 */
export interface PaginationParams {
  limit?: number;
  offset?: number;
}

/**
 * Sorting parameters for list queries
 */
export interface SortParams {
  column?: string;
  ascending?: boolean;
}

/**
 * ============================================================================
 * EXPORT ALL TYPES
 * ============================================================================
 */

/**
 * Default export of the Database type
 * Useful when importing the entire module
 */
export default Database;
