# Supabase Setup Guide

This directory contains database migrations and configuration for the English Learning App with Supabase.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Environment Configuration](#environment-configuration)
- [Database Migration](#database-migration)
- [Verifying the Setup](#verifying-the-setup)
- [Common Operations](#common-operations)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before setting up Supabase, ensure you have:

- A [Supabase account](https://supabase.com/signup)
- Node.js 18+ installed
- A Supabase project created (see Quick Start below)

## Quick Start

### 1. Create a Supabase Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click **"New Project"**
3. Enter your project details:
   - **Name**: e.g., `glean-english-learning`
   - **Database Password**: Choose a strong password (save it securely)
   - **Region**: Choose a region closest to your users
4. Wait for the project to be provisioned (typically 2-3 minutes)

### 2. Get Your Project Credentials

Once your project is ready:

1. Go to **Project Settings** → **API**
2. Copy the following values:
   - **Project URL**: Looks like `https://xxxxxxxxxxxxx.supabase.co`
   - **anon/public key**: The public anon key

### 3. Configure Environment Variables

Create a `.env.local` file in your project root (or copy from `.env.example`):

```bash
# Copy the example file
cp .env.example .env.local
```

Then update `.env.local` with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**⚠️ Important**: Never commit your `.env.local` file to version control. It's already in `.gitignore`.

### 4. Run the Database Migration

Choose one of the following methods:

#### Option A: Using Supabase Dashboard SQL Editor (Recommended)

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **SQL Editor** in the left sidebar
4. Click **"New Query"**
5. Copy the contents of [`supabase/migrations/001_initial_schema.sql`](./migrations/001_initial_schema.sql)
6. Paste into the SQL Editor
7. Click **"Run"** (or press `Ctrl+Enter`)
8. Verify the success message in the results panel

#### Option B: Using Supabase CLI

If you have the [Supabase CLI](https://supabase.com/docs/guides/cli) installed:

```bash
# Link your local project to Supabase
supabase link --project-ref your-project-ref

# Push the migration
supabase db push
```

## Environment Configuration

### Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | `https://xxxxxxxxxxxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anonymous key | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |

### Finding Your Credentials

1. Log into [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Settings** → **API**
4. Copy from the **Project API keys** section

## Database Migration

### Migration Files

- **[`001_initial_schema.sql`](./migrations/001_initial_schema.sql)**: Creates all tables, indexes, RLS policies, and triggers

### What the Migration Creates

1. **Tables**:
   - `profiles` - User profile data
   - `reading_sessions` - Teleprompter reading sessions
   - `stories` - Published stories from reading sessions
   - `story_views` - Track story views
   - `story_likes` - Track story likes

2. **Security**:
   - Row Level Security (RLS) enabled on all tables
   - Policies for authenticated and anonymous access
   - Automatic profile creation on user signup

3. **Indexes**:
   - Performance-optimized indexes on foreign keys
   - Composite indexes for common query patterns

4. **Triggers**:
   - Auto-create profile on user signup
   - Auto-update `updated_at` timestamps
   - Automatic counter updates for views/likes

### Running Additional Migrations

For future schema changes:

1. Create a new migration file: `supabase/migrations/002_descriptive_name.sql`
2. Add your SQL changes
3. Run the migration using the SQL Editor or CLI

## Verifying the Setup

### 1. Check Tables in Supabase Studio

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Click **Table Editor** in the left sidebar
4. Verify these tables exist:
   - `profiles`
   - `reading_sessions`
   - `stories`
   - `story_views`
   - `story_likes`

### 2. Test the Supabase Client

Create a test file or use your browser console:

```typescript
import { supabase } from '@/lib/supabase/client';

// Test connection
const { data, error } = await supabase
  .from('profiles')
  .select('*')
  .limit(1);

if (error) {
  console.error('Supabase connection failed:', error);
} else {
  console.log('Supabase connected successfully!', data);
}
```

### 3. Verify RLS Policies

1. Go to **SQL Editor** in Supabase Dashboard
2. Run this query to check policies:

```sql
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

You should see policies for all tables.

## Common Operations

### Creating a Test User

```sql
-- In SQL Editor, insert a test profile
INSERT INTO public.profiles (id, display_name, bio)
VALUES 
  ('00000000-0000-0000-0000-000000000001', 'Test User', 'This is a test user');
```

### Viewing Story Feed

```sql
-- Get active stories with user details
SELECT 
  s.id,
  s.caption,
  s.views_count,
  s.likes_count,
  s.created_at,
  p.display_name,
  p.avatar_url,
  rs.title,
  rs.content
FROM stories s
JOIN profiles p ON s.user_id = p.id
JOIN reading_sessions rs ON s.reading_session_id = rs.id
WHERE s.expires_at > now()
ORDER BY s.created_at DESC
LIMIT 10;
```

### Cleaning Up Expired Stories

```sql
-- Delete stories that expired more than 7 days ago
SELECT public.delete_expired_stories();
```

### Resetting the Database

⚠️ **Warning**: This will delete all data!

```sql
-- Drop all tables
DROP TABLE IF EXISTS public.story_likes CASCADE;
DROP TABLE IF EXISTS public.story_views CASCADE;
DROP TABLE IF EXISTS public.stories CASCADE;
DROP TABLE IF EXISTS public.reading_sessions CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Then re-run the migration
```

## Troubleshooting

### "Relation does not exist" Error

**Cause**: Migration hasn't been run yet.

**Solution**: Run the migration using the SQL Editor or CLI (see [Database Migration](#database-migration)).

### "Permission denied" Error

**Cause**: RLS policies may be blocking access, or user is not authenticated.

**Solution**: 
- Ensure you're authenticated when trying to modify data
- Check RLS policies in the SQL Editor
- Verify you're using the correct user ID

### Environment Variables Not Working

**Cause**: Variables not loaded or incorrect format.

**Solution**:
- Restart your development server after changing `.env.local`
- Verify variable names match exactly (case-sensitive)
- Ensure no extra spaces around values
- Check that `.env.local` is in the project root

### Migration Fails Partway Through

**Cause**: SQL error or missing dependencies.

**Solution**:
- Check the error message for specific issues
- Some commands use `IF NOT EXISTS` to be idempotent
- You can safely re-run the entire migration
- Check that extensions are available: `SELECT * FROM pg_extension WHERE extname = 'uuid-ossp';`

### TypeScript Type Errors

**Cause**: Database types not matching TypeScript definitions.

**Solution**:
- Ensure [`lib/supabase/types.ts`](../lib/supabase/types.ts) matches your schema
- Regenerate types if you make schema changes
- Check for case sensitivity in column names

## Next Steps

After setup is complete:

1. **Implement Authentication**: Set up Supabase Auth in your Next.js app
2. **Create UI Components**: Build the teleprompter and story feed interfaces
3. **Add Realtime Subscriptions**: Use Supabase Realtime for live updates
4. **Set Up Storage**: Configure Supabase Storage for avatars and media

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Database Schema Documentation](../docs/database-schema.md)
- [Supabase Client Reference](https://supabase.com/docs/reference/javascript)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)

## Support

If you encounter issues:

1. Check the [Troubleshooting](#troubleshooting) section
2. Review [Supabase Docs](https://supabase.com/docs)
3. Search existing [GitHub Issues](https://github.com/supabase/supabase/issues)
4. Ask in [Supabase Discord](https://supabase.com/discord)
