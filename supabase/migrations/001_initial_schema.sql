-- ============================================================================
-- Initial Database Schema Migration
-- ============================================================================
-- English Learning App - Teleprompter & Story Feed
--
-- This migration creates the initial database schema for the application:
-- - profiles: User profile data linked to Supabase Auth
-- - reading_sessions: Teleprompter reading sessions with settings
-- - stories: Published stories from reading sessions (24h expiration)
-- - story_views: Track which users viewed which stories
-- - story_likes: Track which users liked which stories
--
-- @see docs/database-schema.md for complete schema documentation
-- ============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- PROFILES TABLE
-- ============================================================================

-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add comments for documentation
COMMENT ON TABLE public.profiles IS 'User profile data linked to Supabase Auth users';
COMMENT ON COLUMN public.profiles.id IS 'Primary key, references auth.users.id';
COMMENT ON COLUMN public.profiles.display_name IS 'User display name';
COMMENT ON COLUMN public.profiles.avatar_url IS 'URL to user avatar image';
COMMENT ON COLUMN public.profiles.bio IS 'User biography/description';
COMMENT ON COLUMN public.profiles.created_at IS 'Profile creation timestamp';

-- ============================================================================
-- READING SESSIONS TABLE
-- ============================================================================

-- Create reading_sessions table
CREATE TABLE IF NOT EXISTS public.reading_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  scroll_speed INTEGER NOT NULL DEFAULT 50 CHECK (scroll_speed > 0),
  font_size INTEGER NOT NULL DEFAULT 18 CHECK (font_size > 0),
  text_color TEXT NOT NULL DEFAULT '#000000',
  background_color TEXT NOT NULL DEFAULT '#FFFFFF',
  is_public BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add comments for documentation
COMMENT ON TABLE public.reading_sessions IS 'Reading practice sessions with teleprompter settings';
COMMENT ON COLUMN public.reading_sessions.id IS 'Primary key';
COMMENT ON COLUMN public.reading_sessions.user_id IS 'Owner of the session, references profiles.id';
COMMENT ON COLUMN public.reading_sessions.title IS 'Session title';
COMMENT ON COLUMN public.reading_sessions.content IS 'The text content to read';
COMMENT ON COLUMN public.reading_sessions.scroll_speed IS 'Pixels per second';
COMMENT ON COLUMN public.reading_sessions.font_size IS 'Font size in pixels';
COMMENT ON COLUMN public.reading_sessions.text_color IS 'Hex color code for text';
COMMENT ON COLUMN public.reading_sessions.background_color IS 'Hex color code for background';
COMMENT ON COLUMN public.reading_sessions.is_public IS 'Whether session is shareable';
COMMENT ON COLUMN public.reading_sessions.created_at IS 'Creation timestamp';
COMMENT ON COLUMN public.reading_sessions.updated_at IS 'Last update timestamp';

-- ============================================================================
-- STORIES TABLE
-- ============================================================================

-- Create stories table
CREATE TABLE IF NOT EXISTS public.stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reading_session_id UUID NOT NULL REFERENCES public.reading_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  caption TEXT,
  views_count INTEGER NOT NULL DEFAULT 0 CHECK (views_count >= 0),
  likes_count INTEGER NOT NULL DEFAULT 0 CHECK (likes_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '24 hours')
);

-- Add comments for documentation
COMMENT ON TABLE public.stories IS 'Published stories from reading sessions (Instagram-style, 24-hour expiration)';
COMMENT ON COLUMN public.stories.id IS 'Primary key';
COMMENT ON COLUMN public.stories.reading_session_id IS 'Source reading session, references reading_sessions.id';
COMMENT ON COLUMN public.stories.user_id IS 'Story owner, references profiles.id';
COMMENT ON COLUMN public.stories.caption IS 'Optional story caption';
COMMENT ON COLUMN public.stories.views_count IS 'Cached view count';
COMMENT ON COLUMN public.stories.likes_count IS 'Cached like count';
COMMENT ON COLUMN public.stories.created_at IS 'Story creation time';
COMMENT ON COLUMN public.stories.expires_at IS 'When story expires';

-- ============================================================================
-- STORY VIEWS TABLE
-- ============================================================================

-- Create story_views table
CREATE TABLE IF NOT EXISTS public.story_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(story_id, user_id)
);

-- Add comments for documentation
COMMENT ON TABLE public.story_views IS 'Track which users viewed which stories';
COMMENT ON COLUMN public.story_views.id IS 'Primary key';
COMMENT ON COLUMN public.story_views.story_id IS 'Story being viewed, references stories.id';
COMMENT ON COLUMN public.story_views.user_id IS 'User who viewed, references profiles.id';
COMMENT ON COLUMN public.story_views.viewed_at IS 'View timestamp';
COMMENT ON CONSTRAINT story_views_story_id_user_id_key ON public.story_views IS 'Prevent duplicate views from the same user';

-- ============================================================================
-- STORY LIKES TABLE
-- ============================================================================

-- Create story_likes table
CREATE TABLE IF NOT EXISTS public.story_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(story_id, user_id)
);

-- Add comments for documentation
COMMENT ON TABLE public.story_likes IS 'Track which users liked which stories';
COMMENT ON COLUMN public.story_likes.id IS 'Primary key';
COMMENT ON COLUMN public.story_likes.story_id IS 'Story being liked, references stories.id';
COMMENT ON COLUMN public.story_likes.user_id IS 'User who liked, references profiles.id';
COMMENT ON COLUMN public.story_likes.created_at IS 'Like timestamp';
COMMENT ON CONSTRAINT story_likes_story_id_user_id_key ON public.story_likes IS 'Prevent duplicate likes from the same user';

-- ============================================================================
-- INDEXES
-- ============================================================================

-- Profiles table indexes
CREATE INDEX IF NOT EXISTS profiles_id_idx ON public.profiles(id);

-- Reading sessions table indexes
CREATE INDEX IF NOT EXISTS reading_sessions_user_id_idx ON public.reading_sessions(user_id);
CREATE INDEX IF NOT EXISTS reading_sessions_is_public_created_at_idx ON public.reading_sessions(is_public, created_at DESC);
CREATE INDEX IF NOT EXISTS reading_sessions_user_id_is_public_idx ON public.reading_sessions(user_id, is_public);

-- Stories table indexes
CREATE INDEX IF NOT EXISTS stories_user_id_idx ON public.stories(user_id);
CREATE INDEX IF NOT EXISTS stories_created_at_idx ON public.stories(created_at DESC);
CREATE INDEX IF NOT EXISTS stories_expires_at_idx ON public.stories(expires_at);
CREATE INDEX IF NOT EXISTS stories_user_id_created_at_idx ON public.stories(user_id, created_at DESC);

-- Story views table indexes
CREATE INDEX IF NOT EXISTS story_views_user_id_idx ON public.story_views(user_id);
CREATE INDEX IF NOT EXISTS story_views_story_id_idx ON public.story_views(story_id);

-- Story likes table indexes
CREATE INDEX IF NOT EXISTS story_likes_user_id_idx ON public.story_likes(user_id);
CREATE INDEX IF NOT EXISTS story_likes_story_id_idx ON public.story_likes(story_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_likes ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- Profiles RLS Policies
-- ----------------------------------------------------------------------------

-- Public profiles are viewable by everyone
CREATE POLICY "public_profiles_viewable"
ON public.profiles
FOR SELECT
TO authenticated, anon
USING (true);

-- Users can insert their own profile
CREATE POLICY "users_insert_own_profile"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK ((select auth.uid()) = id);

-- Users can update their own profile
CREATE POLICY "users_update_own_profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING ((select auth.uid()) = id)
WITH CHECK ((select auth.uid()) = id);

-- Users can delete their own profile
CREATE POLICY "users_delete_own_profile"
ON public.profiles
FOR DELETE
TO authenticated
USING ((select auth.uid()) = id);

-- ----------------------------------------------------------------------------
-- Reading Sessions RLS Policies
-- ----------------------------------------------------------------------------

-- Users can view their own sessions
CREATE POLICY "users_view_own_sessions"
ON public.reading_sessions
FOR SELECT
TO authenticated
USING ((select auth.uid()) = user_id);

-- Everyone can view public sessions
CREATE POLICY "public_viewable_sessions"
ON public.reading_sessions
FOR SELECT
TO authenticated, anon
USING (is_public = true);

-- Users can create their own sessions
CREATE POLICY "users_create_own_sessions"
ON public.reading_sessions
FOR INSERT
TO authenticated
WITH CHECK ((select auth.uid()) = user_id);

-- Users can update their own sessions
CREATE POLICY "users_update_own_sessions"
ON public.reading_sessions
FOR UPDATE
TO authenticated
USING ((select auth.uid()) = user_id)
WITH CHECK ((select auth.uid()) = user_id);

-- Users can delete their own sessions
CREATE POLICY "users_delete_own_sessions"
ON public.reading_sessions
FOR DELETE
TO authenticated
USING ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- Stories RLS Policies
-- ----------------------------------------------------------------------------

-- Authenticated and anonymous users can view active stories
CREATE POLICY "active_stories_viewable"
ON public.stories
FOR SELECT
TO authenticated, anon
USING (expires_at > now());

-- Users can create stories from their own sessions
CREATE POLICY "users_create_own_stories"
ON public.stories
FOR INSERT
TO authenticated
WITH CHECK ((select auth.uid()) = user_id);

-- Users can update their own stories
CREATE POLICY "users_update_own_stories"
ON public.stories
FOR UPDATE
TO authenticated
USING ((select auth.uid()) = user_id)
WITH CHECK ((select auth.uid()) = user_id);

-- Users can delete their own stories
CREATE POLICY "users_delete_own_stories"
ON public.stories
FOR DELETE
TO authenticated
USING ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- Story Views RLS Policies
-- ----------------------------------------------------------------------------

-- Users can view their own views
CREATE POLICY "users_view_own_views"
ON public.story_views
FOR SELECT
TO authenticated
USING ((select auth.uid()) = user_id);

-- Users can record their own views
CREATE POLICY "users_record_own_views"
ON public.story_views
FOR INSERT
TO authenticated
WITH CHECK ((select auth.uid()) = user_id);

-- Users can delete their own views
CREATE POLICY "users_delete_own_views"
ON public.story_views
FOR DELETE
TO authenticated
USING ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- Story Likes RLS Policies
-- ----------------------------------------------------------------------------

-- Users can view their own likes
CREATE POLICY "users_view_own_likes"
ON public.story_likes
FOR SELECT
TO authenticated
USING ((select auth.uid()) = user_id);

-- Users can create their own likes
CREATE POLICY "users_create_own_likes"
ON public.story_likes
FOR INSERT
TO authenticated
WITH CHECK ((select auth.uid()) = user_id);

-- Users can delete their own likes
CREATE POLICY "users_delete_own_likes"
ON public.story_likes
FOR DELETE
TO authenticated
USING ((select auth.uid()) = user_id);

-- ============================================================================
-- DATABASE FUNCTIONS AND TRIGGERS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Auto-create Profile on User Signup
-- ----------------------------------------------------------------------------

-- Function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'display_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$;

-- Add comment
COMMENT ON FUNCTION public.handle_new_user() IS 'Automatically creates a profile entry when a new user signs up via Supabase Auth';

-- Trigger to fire on new user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Auto-update updated_at Timestamp
-- ----------------------------------------------------------------------------

-- Function to update updated_at column
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Add comment
COMMENT ON FUNCTION public.update_updated_at_column() IS 'Automatically updates the updated_at timestamp on row modification';

-- Trigger for reading_sessions table
DROP TRIGGER IF EXISTS update_reading_sessions_updated_at ON public.reading_sessions;
CREATE TRIGGER update_reading_sessions_updated_at
  BEFORE UPDATE ON public.reading_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ----------------------------------------------------------------------------
-- Story Count Updates (Optional - for maintaining counters)
-- ----------------------------------------------------------------------------

-- Function to increment story views count
CREATE OR REPLACE FUNCTION public.increment_story_views()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.stories
  SET views_count = views_count + 1
  WHERE id = NEW.story_id;
  RETURN NEW;
END;
$$;

-- Trigger to increment views on new view record
DROP TRIGGER IF EXISTS increment_story_views_count ON public.story_views;
CREATE TRIGGER increment_story_views_count
  AFTER INSERT ON public.story_views
  FOR EACH ROW
  EXECUTE FUNCTION public.increment_story_views();

-- Function to increment/decrement story likes count
CREATE OR REPLACE FUNCTION public.update_story_likes_count()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE public.stories
    SET likes_count = likes_count + 1
    WHERE id = NEW.story_id;
    RETURN NEW;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE public.stories
    SET likes_count = likes_count - 1
    WHERE id = OLD.story_id;
    RETURN OLD;
  END IF;
END;
$$;

-- Trigger to update likes count
DROP TRIGGER IF EXISTS update_story_likes_count_trigger ON public.story_likes;
CREATE TRIGGER update_story_likes_count_trigger
  AFTER INSERT OR DELETE ON public.story_likes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_story_likes_count();

-- ============================================================================
-- HELPER FUNCTION: Story Expiration Cleanup
-- ============================================================================

-- Function to delete expired stories (can be called via cron or manually)
CREATE OR REPLACE FUNCTION public.delete_expired_stories()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  -- Delete stories that expired more than 7 days ago
  DELETE FROM public.stories
  WHERE expires_at < now() - interval '7 days';
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  
  RETURN deleted_count;
END;
$$;

-- Add comment
COMMENT ON FUNCTION public.delete_expired_stories() IS 'Deletes stories that expired more than 7 days ago. Returns the number of deleted stories.';

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================

-- Grant usage on sequences (if any)
-- (Not needed as we use UUID with gen_random_uuid())

-- Grant usage on schemas
GRANT USAGE ON SCHEMA public TO authenticated, anon;

-- Grant select on all tables to authenticated and anon
GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticated, anon;

-- Grant insert, update, delete on appropriate tables to authenticated
GRANT INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.reading_sessions TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.stories TO authenticated;
GRANT INSERT, DELETE ON public.story_views TO authenticated;
GRANT INSERT, DELETE ON public.story_likes TO authenticated;

-- ============================================================================
-- MIGRATION COMPLETE
-- ============================================================================

-- Log migration completion
DO $$
BEGIN
  RAISE NOTICE 'Migration 001_initial_schema.sql completed successfully';
  RAISE NOTICE 'Created tables: profiles, reading_sessions, stories, story_views, story_likes';
  RAISE NOTICE 'Enabled RLS and created security policies';
  RAISE NOTICE 'Created indexes for performance optimization';
  RAISE NOTICE 'Created triggers for auto-profile creation and counter updates';
END $$;
