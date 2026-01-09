# Database Schema Documentation

English Learning App - Teleprompter & Story Feed

## Overview

This database schema supports an English learning application with a teleprompter-style scrolling text reader and an Instagram-like story feed where users share their reading sessions.

## Entity Relationship Diagram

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

## Tables

### profiles

User profile data linked to Supabase Auth users.

| Column | Type | Default | Nullable | Description |
|--------|------|---------|----------|-------------|
| `id` | `uuid` | - | NOT NULL | Primary key, references `auth.users.id` |
| `display_name` | `text` | - | YES | User's display name |
| `avatar_url` | `text` | - | YES | URL to user's avatar image |
| `bio` | `text` | - | YES | User biography/description |
| `created_at` | `timestamptz` | `now()` | NOT NULL | Profile creation timestamp |

**Indexes:**
- Primary key on `id`

### reading_sessions

Stores reading practice sessions with teleprompter settings.

| Column | Type | Default | Nullable | Description |
|--------|------|---------|----------|-------------|
| `id` | `uuid` | `gen_random_uuid()` | NOT NULL | Primary key |
| `user_id` | `uuid` | - | NOT NULL | Owner of the session, references `profiles.id` |
| `title` | `text` | - | NOT NULL | Session title |
| `content` | `text` | - | NOT NULL | The text content to read |
| `scroll_speed` | `integer` | `50` | NOT NULL | Pixels per second |
| `font_size` | `integer` | `18` | NOT NULL | Font size in pixels |
| `text_color` | `text` | `'#000000'` | NOT NULL | Hex color code |
| `background_color` | `text` | `'#FFFFFF'` | NOT NULL | Hex color code |
| `is_public` | `boolean` | `false` | NOT NULL | Whether session is shareable |
| `created_at` | `timestamptz` | `now()` | NOT NULL | Creation timestamp |
| `updated_at` | `timestamptz` | `now()` | NOT NULL | Last update timestamp |

**Indexes:**
- Primary key on `id`
- Index on `user_id`
- Index on `is_public` and `created_at`
- Composite index on `(user_id, is_public)`

### stories

Published stories from reading sessions (Instagram-style, 24-hour expiration).

| Column | Type | Default | Nullable | Description |
|--------|------|---------|----------|-------------|
| `id` | `uuid` | `gen_random_uuid()` | NOT NULL | Primary key |
| `reading_session_id` | `uuid` | - | NOT NULL | Source reading session, references `reading_sessions.id` |
| `user_id` | `uuid` | - | NOT NULL | Story owner, references `profiles.id` |
| `caption` | `text` | - | YES | Optional story caption |
| `views_count` | `integer` | `0` | NOT NULL | Cached view count |
| `likes_count` | `integer` | `0` | NOT NULL | Cached like count |
| `created_at` | `timestamptz` | `now()` | NOT NULL | Story creation time |
| `expires_at` | `timestamptz | `now() + interval '24 hours'` | NOT NULL | When story expires |

**Indexes:**
- Primary key on `id`
- Index on `user_id`
- Index on `created_at`
- Index on `expires_at`
- Composite index on `(user_id, created_at DESC)`

### story_views

Track which users viewed which stories.

| Column | Type | Default | Nullable | Description |
|--------|------|---------|----------|-------------|
| `id` | `uuid` | `gen_random_uuid()` | NOT NULL | Primary key |
| `story_id` | `uuid` | - | NOT NULL | Story being viewed, references `stories.id` |
| `user_id` | `uuid` | - | NOT NULL | User who viewed, references `profiles.id` |
| `viewed_at` | `timestamptz` | `now()` | NOT NULL | View timestamp |

**Indexes:**
- Primary key on `id`
- Unique index on `(story_id, user_id)` - prevents duplicate views
- Index on `user_id`
- Index on `story_id`

### story_likes

Track which users liked which stories.

| Column | Type | Default | Nullable | Description |
|--------|------|---------|----------|-------------|
| `id` | `uuid` | `gen_random_uuid()` | NOT NULL | Primary key |
| `story_id` | `uuid` | - | NOT NULL | Story being liked, references `stories.id` |
| `user_id` | `uuid` | - | NOT NULL | User who liked, references `profiles.id` |
| `created_at` | `timestamptz` | `now()` | NOT NULL | Like timestamp |

**Indexes:**
- Primary key on `id`
- Unique index on `(story_id, user_id)` - prevents duplicate likes
- Index on `user_id`
- Index on `story_id`

## Row Level Security (RLS) Policies

All tables in the `public` schema have Row Level Security enabled to ensure data security and proper access control.

### profiles

| Policy | Operation | Roles | Condition |
|--------|-----------|-------|-----------|
| `public_profiles_viewable` | `SELECT` | `authenticated`, `anon` | Always true |
| `users_insert_own_profile` | `INSERT` | `authenticated` | `auth.uid() = id` |
| `users_update_own_profile` | `UPDATE` | `authenticated` | `auth.uid() = id` |
| `users_delete_own_profile` | `DELETE` | `authenticated` | `auth.uid() = id` |

### reading_sessions

| Policy | Operation | Roles | Condition |
|--------|-----------|-------|-----------|
| `users_view_own_sessions` | `SELECT` | `authenticated` | `auth.uid() = user_id` |
| `public_viewable_sessions` | `SELECT` | `authenticated`, `anon` | `is_public = true` |
| `users_create_own_sessions` | `INSERT` | `authenticated` | `auth.uid() = user_id` |
| `users_update_own_sessions` | `UPDATE` | `authenticated` | `auth.uid() = user_id` |
| `users_delete_own_sessions` | `DELETE` | `authenticated` | `auth.uid() = user_id` |

### stories

| Policy | Operation | Roles | Condition |
|--------|-----------|-------|-----------|
| `active_stories_viewable` | `SELECT` | `authenticated`, `anon` | `expires_at > now()` |
| `users_create_own_stories` | `INSERT` | `authenticated` | `auth.uid() = user_id` |
| `users_update_own_stories` | `UPDATE` | `authenticated` | `auth.uid() = user_id` |
| `users_delete_own_stories` | `DELETE` | `authenticated` | `auth.uid() = user_id` |

### story_views

| Policy | Operation | Roles | Condition |
|--------|-----------|-------|-----------|
| `users_view_own_views` | `SELECT` | `authenticated` | `auth.uid() = user_id` |
| `users_record_own_views` | `INSERT` | `authenticated` | `auth.uid() = user_id` |
| `users_delete_own_views` | `DELETE` | `authenticated` | `auth.uid() = user_id` |

### story_likes

| Policy | Operation | Roles | Condition |
|--------|-----------|-------|-----------|
| `users_view_own_likes` | `SELECT` | `authenticated` | `auth.uid() = user_id` |
| `users_create_own_likes` | `INSERT` | `authenticated` | `auth.uid() = user_id` |
| `users_delete_own_likes` | `DELETE` | `authenticated` | `auth.uid() = user_id` |

## Database Functions

### handle_new_user()

Automatically creates a profile entry when a new user signs up via Supabase Auth.

**Returns:** `TRIGGER`

**Logic:**
```sql
INSERT INTO public.profiles (id, display_name, avatar_url)
VALUES (new.id, 
        new.raw_user_meta_data->>'display_name', 
        new.raw_user_meta_data->>'avatar_url');
```

### update_updated_at_column()

Automatically updates the `updated_at` timestamp on row modification.

**Returns:** `TRIGGER`

**Logic:**
```sql
NEW.updated_at = now();
```

## Database Triggers

### on_auth_user_created

- **Event:** `AFTER INSERT` on `auth.users`
- **Function:** `public.handle_new_user()`
- **Purpose:** Auto-create profile on user signup

### update_reading_sessions_updated_at

- **Event:** `BEFORE UPDATE` on `reading_sessions`
- **Function:** `public.update_updated_at_column()`
- **Purpose:** Auto-update `updated_at` timestamp

## Security Considerations

1. **RLS Enabled:** All tables have Row Level Security enabled
2. **No Anonymous Writes:** All insert/update/delete operations require authentication
3. **Foreign Key Constraints:** All relationships enforced at database level
4. **Unique Constraints:** Prevent duplicate views and likes
5. **Check Constraints:** Validate data integrity (e.g., positive scroll speeds)

## Performance Optimizations

1. **Strategic Indexes:** All foreign keys and frequently queried columns indexed
2. **Composite Indexes:** Optimize common query patterns
3. **Denormalized Counters:** `views_count` and `likes_count` for quick reads
4. **Timestamp Indexes:** Efficient time-based queries and sorting

## Common Queries

### Get user's profile
```sql
SELECT * FROM profiles WHERE id = auth.uid();
```

### Get user's reading sessions
```sql
SELECT * FROM reading_sessions 
WHERE user_id = auth.uid() 
ORDER BY created_at DESC;
```

### Get active stories feed
```sql
SELECT s.*, p.display_name, p.avatar_url, rs.title, rs.content
FROM stories s
JOIN profiles p ON s.user_id = p.id
JOIN reading_sessions rs ON s.reading_session_id = rs.id
WHERE s.expires_at > now()
ORDER BY s.created_at DESC;
```

### Check if user viewed a story
```sql
SELECT EXISTS(
  SELECT 1 FROM story_views 
  WHERE story_id = $1 AND user_id = auth.uid()
);
```

### Toggle story like
```sql
INSERT INTO story_likes (story_id, user_id)
VALUES ($1, auth.uid())
ON CONFLICT (story_id, user_id) 
DO NOTHING;
```

## Maintenance

### Story Expiration Cleanup

Stories should be periodically cleaned up after expiration. This can be done via:

1. **Scheduled function** (using pg_cron):
```sql
DELETE FROM stories 
WHERE expires_at < now() - interval '7 days';
```

2. **External cron job** calling an Edge Function

3. **Manual cleanup** via Supabase Dashboard SQL Editor
