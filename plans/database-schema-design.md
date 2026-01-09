# Database Schema Design - English Learning App

## Overview

This document outlines the database schema design for an English learning app with teleprompter-style scrolling text reader and Instagram-like story feed functionality.

## Database Architecture

```mermaid
erDiagram
    auth_users ||--o| profiles : "1:1"
    profiles ||--o{ reading_sessions : "1:N"
    profiles ||--o{ stories : "1:N"
    profiles ||--o{ story_views : "1:N"
    profiles ||--o{ story_likes : "1:N"
    reading_sessions ||--o| stories : "1:1"
    stories ||--o{ story_views : "1:N"
    stories ||--o{ story_likes : "1:N"

    auth_users {
        uuid id PK
        timestamp created_at
    }

    profiles {
        uuid id PK
        text display_name
        text avatar_url
        text bio
        timestamp created_at
    }

    reading_sessions {
        uuid id PK
        uuid user_id FK
        text title
        text content
        int scroll_speed
        int font_size
        text text_color
        text background_color
        boolean is_public
        timestamp created_at
        timestamp updated_at
    }

    stories {
        uuid id PK
        uuid reading_session_id FK
        uuid user_id FK
        text caption
        int views_count
        int likes_count
        timestamp created_at
        timestamp expires_at
    }

    story_views {
        uuid id PK
        uuid story_id FK
        uuid user_id FK
        timestamp viewed_at
    }

    story_likes {
        uuid id PK
        uuid story_id FK
        uuid user_id FK
        timestamp created_at
    }
```

## Table Definitions

### 1. `profiles` Table
User profile data linked to Supabase Auth.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, REFERENCES `auth.users(id)` | User ID from Supabase Auth |
| `display_name` | `text` | | User's display name |
| `avatar_url` | `text` | | URL to user's avatar image |
| `bio` | `text` | | User biography/description |
| `created_at` | `timestamptz` | DEFAULT `now()` | Profile creation timestamp |

**Indexes:**
- Primary key on `id`
- (Optional) GIN index on `display_name` for search

### 2. `reading_sessions` Table
Stores reading practice sessions with teleprompter settings.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT `gen_random_uuid()` | Unique session identifier |
| `user_id` | `uuid` | NOT NULL, REFERENCES `profiles(id)` | Owner of the session |
| `title` | `text` | NOT NULL | Session title |
| `content` | `text` | NOT NULL | The text content to read |
| `scroll_speed` | `integer` | NOT NULL, DEFAULT 50 | Pixels per second |
| `font_size` | `integer` | NOT NULL, DEFAULT 18 | Font size in pixels |
| `text_color` | `text` | NOT NULL, DEFAULT '#000000' | Hex color code |
| `background_color` | `text` | NOT NULL, DEFAULT '#FFFFFF' | Hex color code |
| `is_public` | `boolean` | NOT NULL, DEFAULT false | Whether session is shareable |
| `created_at` | `timestamptz` | DEFAULT `now()` | Creation timestamp |
| `updated_at` | `timestamptz` | DEFAULT `now()` | Last update timestamp |

**Indexes:**
- Primary key on `id`
- Index on `user_id` for user queries
- Index on `is_public` and `created_at` for feed queries
- Index on `(user_id, is_public)` composite

### 3. `stories` Table
Published stories from reading sessions (Instagram-style).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT `gen_random_uuid()` | Unique story identifier |
| `reading_session_id` | `uuid` | NOT NULL, REFERENCES `reading_sessions(id)` | Source reading session |
| `user_id` | `uuid` | NOT NULL, REFERENCES `profiles(id)` | Story owner |
| `caption` | `text` | | Optional story caption |
| `views_count` | `integer` | NOT NULL, DEFAULT 0 | Cached view count |
| `likes_count` | `integer` | NOT NULL, DEFAULT 0 | Cached like count |
| `created_at` | `timestamptz` | DEFAULT `now()` | Story creation time |
| `expires_at` | `timestamptz` | NOT NULL, DEFAULT `now() + interval '24 hours'` | When story expires |

**Indexes:**
- Primary key on `id`
- Index on `user_id` for user stories
- Index on `created_at` for sorting feeds
- Index on `expires_at` for cleanup queries
- Composite index on `(user_id, created_at DESC)`
- Composite index on `(expires_at)` for auto-deletion

### 4. `story_views` Table
Track which users viewed which stories.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT `gen_random_uuid()` | Unique view identifier |
| `story_id` | `uuid` | NOT NULL, REFERENCES `stories(id)` | Story being viewed |
| `user_id` | `uuid` | NOT NULL, REFERENCES `profiles(id)` | User who viewed |
| `viewed_at` | `timestamptz` | DEFAULT `now()` | View timestamp |

**Indexes:**
- Primary key on `id`
- Unique index on `(story_id, user_id)` to prevent duplicate views
- Index on `user_id` for user's viewed stories
- Index on `story_id` for story statistics

### 5. `story_likes` Table
Track which users liked which stories.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT `gen_random_uuid()` | Unique like identifier |
| `story_id` | `uuid` | NOT NULL, REFERENCES `stories(id)` | Story being liked |
| `user_id` | `uuid` | NOT NULL, REFERENCES `profiles(id)` | User who liked |
| `created_at` | `timestamptz` | DEFAULT `now()` | Like timestamp |

**Indexes:**
- Primary key on `id`
- Unique index on `(story_id, user_id)` to prevent duplicate likes
- Index on `user_id` for user's liked stories
- Index on `story_id` for story statistics

## Row Level Security (RLS) Policies

### `profiles` Table Policies

1. **Public profiles are viewable by everyone**
   - Operation: `SELECT`
   - Roles: `authenticated`, `anon`
   - Policy: `USING (true)`

2. **Users can insert their own profile**
   - Operation: `INSERT`
   - Roles: `authenticated`
   - Policy: `WITH CHECK ((select auth.uid()) = id)`

3. **Users can update their own profile**
   - Operation: `UPDATE`
   - Roles: `authenticated`
   - Policy: `USING ((select auth.uid()) = id) WITH CHECK ((select auth.uid()) = id)`

4. **Users can delete their own profile**
   - Operation: `DELETE`
   - Roles: `authenticated`
   - Policy: `USING ((select auth.uid()) = id)`

### `reading_sessions` Table Policies

1. **Users can view their own sessions**
   - Operation: `SELECT`
   - Roles: `authenticated`
   - Policy: `USING ((select auth.uid()) = user_id)`

2. **Everyone can view public sessions**
   - Operation: `SELECT`
   - Roles: `authenticated`, `anon`
   - Policy: `USING (is_public = true)`

3. **Users can create their own sessions**
   - Operation: `INSERT`
   - Roles: `authenticated`
   - Policy: `WITH CHECK ((select auth.uid()) = user_id)`

4. **Users can update their own sessions**
   - Operation: `UPDATE`
   - Roles: `authenticated`
   - Policy: `USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id)`

5. **Users can delete their own sessions**
   - Operation: `DELETE`
   - Roles: `authenticated`
   - Policy: `USING ((select auth.uid()) = user_id)`

### `stories` Table Policies

1. **Authenticated users can view all active stories**
   - Operation: `SELECT`
   - Roles: `authenticated`, `anon`
   - Policy: `USING (expires_at > now())`

2. **Users can create stories from their own sessions**
   - Operation: `INSERT`
   - Roles: `authenticated`
   - Policy: `WITH CHECK ((select auth.uid()) = user_id)`

3. **Users can update their own stories**
   - Operation: `UPDATE`
   - Roles: `authenticated`
   - Policy: `USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id)`

4. **Users can delete their own stories**
   - Operation: `DELETE`
   - Roles: `authenticated`
   - Policy: `USING ((select auth.uid()) = user_id)`

### `story_views` Table Policies

1. **Users can view story views (for statistics)**
   - Operation: `SELECT`
   - Roles: `authenticated`
   - Policy: `USING ((select auth.uid()) = user_id)`

2. **Users can record their own views**
   - Operation: `INSERT`
   - Roles: `authenticated`
   - Policy: `WITH CHECK ((select auth.uid()) = user_id)`

3. **Users can delete their own views**
   - Operation: `DELETE`
   - Roles: `authenticated`
   - Policy: `USING ((select auth.uid()) = user_id)`

### `story_likes` Table Policies

1. **Users can view story likes (for statistics)**
   - Operation: `SELECT`
   - Roles: `authenticated`
   - Policy: `USING ((select auth.uid()) = user_id)`

2. **Users can create their own likes**
   - Operation: `INSERT`
   - Roles: `authenticated`
   - Policy: `WITH CHECK ((select auth.uid()) = user_id)`

3. **Users can delete their own likes**
   - Operation: `DELETE`
   - Roles: `authenticated`
   - Policy: `USING ((select auth.uid()) = user_id)`

## Database Functions and Triggers

### Auto-Create Profile on User Signup

**Function:** `public.handle_new_user()`
- Automatically creates a profile entry when a new user signs up via Supabase Auth
- Extracts display name and avatar URL from user metadata
- Returns `TRIGGER` type

**Trigger:** `on_auth_user_created`
- Fires: `AFTER INSERT` on `auth.users`
- Executes: `public.handle_new_user()`

### Automatic Timestamp Updates

**Function:** `public.update_updated_at_column()`
- Automatically updates `updated_at` timestamp on row modification
- Applicable to: `reading_sessions` table

**Trigger:** `update_reading_sessions_updated_at`
- Fires: `BEFORE UPDATE` on `reading_sessions`
- Executes: `public.update_updated_at_column()`

### Story Expiration Cleanup

**Function:** `public.delete_expired_stories()`
- Scheduled function to delete stories past their expiration
- Can be called via pg_cron or external scheduler

## Implementation Files

### Files to Create

1. **`docs/database-schema.md`**
   - Comprehensive database documentation
   - Table definitions with detailed column descriptions
   - RLS policy explanations
   - Entity relationship diagrams

2. **`lib/supabase/client.ts`**
   - Supabase client singleton initialization
   - Environment variable validation
   - Type-safe client export
   - Client configuration with proper auth settings

3. **`lib/supabase/types.ts`**
   - TypeScript interfaces for all database tables
   - Row types matching database schema
   - Join types for common queries
   - Database export type

4. **`supabase/migrations/001_initial_schema.sql`**
   - Complete SQL migration script
   - All table creation statements
   - Index creation
   - RLS policy creation
   - Function and trigger creation
   - Comment blocks for documentation

5. **`supabase/README.md`**
   - Setup instructions
   - Migration guide
   - Environment configuration
   - Common queries examples
   - Troubleshooting tips

## Security Considerations

1. **RLS Enabled on All Tables**: All public schema tables have RLS enabled
2. **No Public Write Access**: All insert/update/delete operations require authentication
3. **Foreign Key Constraints**: All relationships enforced at database level
4. **Unique Constraints**: Prevent duplicate views and likes via unique indexes
5. **Default Values**: Sensible defaults for timestamps and counters
6. **Validation**: Check constraints for data integrity (e.g., positive scroll speeds)

## Performance Optimizations

1. **Strategic Indexes**: All foreign keys and frequently queried columns indexed
2. **Composite Indexes**: Optimize common query patterns (e.g., user's stories by date)
3. **Cached Counters**: `views_count` and `likes_count` denormalized for quick reads
4. **Timestamp Indexes**: Enable efficient time-based queries and sorting
5. **Unique Indexes**: Prevent duplicate data and enable efficient lookups

## Next Steps

Once you approve this design, the implementation will proceed in the following order:

1. Create the migration script with all SQL
2. Generate TypeScript types from the schema
3. Configure the Supabase client
4. Write comprehensive documentation
5. Test RLS policies with sample data

---

*This plan focuses solely on database schema design and Supabase configuration. No UI components will be implemented at this stage.*
