-- ============================================================================
-- Add Topics Table Migration
-- ============================================================================
-- Publish & Share Feature - Educational Content Cards
--
-- This migration creates the topics table to support the "Publish & Share" feature
-- that transforms the Web Studio from a local tool into a platform. The table stores
-- published educational content cards that can be viewed publicly.
--
-- Topics are published anonymously without requiring authentication, making the
-- platform open and accessible to all users.
-- ============================================================================

-- ============================================================================
-- TOPICS TABLE
-- ============================================================================

-- Create topics table
CREATE TABLE IF NOT EXISTS public.topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  title TEXT,
  content JSONB NOT NULL
);

-- Add comments for documentation
COMMENT ON TABLE public.topics IS 'Published educational content cards from the Web Studio. Topics are publicly viewable and can be created anonymously.';
COMMENT ON COLUMN public.topics.id IS 'Primary key, auto-generated UUID';
COMMENT ON COLUMN public.topics.created_at IS 'Publication timestamp';
COMMENT ON COLUMN public.topics.title IS 'Topic title/headline';
COMMENT ON COLUMN public.topics.content IS 'Complete TopicData object stored as JSONB for flexible schema evolution';

-- ============================================================================
-- INDEXES
-- ============================================================================

-- Index for querying topics by creation date (most recent first)
CREATE INDEX IF NOT EXISTS topics_created_at_idx ON public.topics(created_at DESC);

-- Index for full-text search on title (optional, for search functionality)
CREATE INDEX IF NOT EXISTS topics_title_gin_idx ON public.topics USING gin(to_tsvector('english', title));

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on topics table
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- Topics RLS Policies
-- ----------------------------------------------------------------------------

-- Public view policy: Allow anyone (authenticated and anonymous) to view topics
CREATE POLICY "Public view"
ON public.topics
FOR SELECT
TO authenticated, anon
USING (true);

-- Public insert policy: Allow anyone (authenticated and anonymous) to publish topics
CREATE POLICY "Public insert"
ON public.topics
FOR INSERT
TO authenticated, anon
WITH CHECK (true);

-- Note: No update or delete policies are created by default.
-- Topics are designed to be immutable once published.
-- If moderation is needed, policies can be added later to allow
-- service role or authenticated users with specific roles to update/delete.

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================

-- Grant usage on sequences (not needed as we use UUID with gen_random_uuid())

-- Grant select permissions to authenticated and anonymous users
GRANT SELECT ON public.topics TO authenticated, anon;

-- Grant insert permissions to authenticated and anonymous users for publishing
GRANT INSERT ON public.topics TO authenticated, anon;

-- ============================================================================
-- MIGRATION COMPLETE
-- ============================================================================

-- Log migration completion
DO $$
BEGIN
  RAISE NOTICE 'Migration 002_add_topics_table.sql completed successfully';
  RAISE NOTICE 'Created table: topics';
  RAISE NOTICE 'Enabled RLS with public view and insert policies';
  RAISE NOTICE 'Created indexes for performance optimization';
  RAISE NOTICE 'Topics can now be published and viewed anonymously';
END $$;
