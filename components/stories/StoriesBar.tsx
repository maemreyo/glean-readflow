'use client';

/**
 * StoriesBar component for displaying a horizontal scrollable list of story rings.
 *
 * Features:
 * - Horizontal scrollable list of story rings
 * - Users with unviewed stories first
 * - "Your Story" indicator for current user
 * - Loading state
 * - Empty state
 *
 * @example
 * ```tsx
 * import { StoriesBar } from '@/components/stories/StoriesBar';
 *
 * <StoriesBar
 *   stories={stories}
 *   currentUserId="user-id"
 *   onStoryClick={(userId, index) => openStory(userId, index)}
 *   isLoading={false}
 * />
 * ```
 */

import { useState, useMemo } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { StoryRing } from './StoryRing';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/lib/contexts/AuthContext';
import type { StoryWithDetails } from '@/lib/supabase/types';

export interface StoriesBarProps {
  /** Stories data with interaction status */
  stories: StoryWithDetails[];
  /** Current user's ID */
  currentUserId?: string;
  /** Callback when a story ring is clicked */
  onStoryClick?: (userId: string, storyIndex: number) => void;
  /** Whether stories are loading */
  isLoading?: boolean;
  /** Optional additional CSS classes */
  className?: string;
}

interface UserStories {
  userId: string;
  displayName: string | null;
  avatarUrl: string | null;
  stories: StoryWithDetails[];
  viewedCount: number;
  unviewedCount: number;
}

export function StoriesBar({
  stories,
  currentUserId,
  onStoryClick,
  isLoading = false,
  className = '',
}: StoriesBarProps) {
  const { user } = useAuth();
  const [hoveredUserId, setHoveredUserId] = useState<string | null>(null);

  // Group stories by user
  const { currentUserStories, otherUsersStories } = useMemo(() => {
    const userStoriesMap = new Map<string, UserStories>();

    for (const story of stories) {
      const userId = story.user_id;
      
      if (!userStoriesMap.has(userId)) {
        userStoriesMap.set(userId, {
          userId,
          displayName: story.profile?.display_name || null,
          avatarUrl: story.profile?.avatar_url || null,
          stories: [],
          viewedCount: 0,
          unviewedCount: 0,
        });
      }

      const userStory = userStoriesMap.get(userId)!;
      userStory.stories.push(story);
      
      // For StoryWithDetails, we don't have has_viewed/has_liked
      // Assume all stories are unviewed for now
      userStory.unviewedCount++;
    }

    // Separate current user's stories from others
    let currentUser: UserStories | null = null;
    const otherUsers: UserStories[] = [];

    for (const userStory of userStoriesMap.values()) {
      if (userStory.userId === currentUserId) {
        currentUser = userStory;
      } else {
        otherUsers.push(userStory);
      }
    }

    // Sort other users by unviewed count first, then by total stories
    otherUsers.sort((a, b) => {
      if (a.unviewedCount > 0 && b.unviewedCount === 0) return -1;
      if (a.unviewedCount === 0 && b.unviewedCount > 0) return 1;
      return b.unviewedCount - a.unviewedCount;
    });

    return {
      currentUserStories: currentUser,
      otherUsersStories: otherUsers,
    };
  }, [stories, currentUserId]);

  const handleStoryClick = (userId: string, storyIndex: number) => {
    onStoryClick?.(userId, storyIndex);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className={`w-full ${className}`}>
        <div className="flex gap-4 px-4 py-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <Skeleton className="w-16 h-16 rounded-full" />
              <Skeleton className="w-16 h-4 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Empty state
  if (stories.length === 0) {
    return (
      <div className={`w-full ${className}`}>
        <div className="px-4 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
          No stories yet. Be the first to share your reading practice!
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 ${className}`}>
      <ScrollArea className="w-full">
        <div className="flex gap-4 px-4 py-4">
          {/* Current user's story */}
          {currentUserStories && (
            <StoryRing
              key={currentUserStories.userId}
              avatarUrl={currentUserStories.avatarUrl}
              displayName={currentUserStories.displayName}
              storyCount={currentUserStories.stories.length}
              viewedCount={currentUserStories.viewedCount}
              isCurrentUser={true}
              hasUnviewed={currentUserStories.unviewedCount > 0}
              onClick={() => handleStoryClick(currentUserStories.userId, 0)}
            />
          )}

          {/* Other users' stories */}
          {otherUsersStories.map((userStory) => (
            <StoryRing
              key={userStory.userId}
              avatarUrl={userStory.avatarUrl}
              displayName={userStory.displayName}
              storyCount={userStory.stories.length}
              viewedCount={userStory.viewedCount}
              isCurrentUser={false}
              hasUnviewed={userStory.unviewedCount > 0}
              onClick={() => handleStoryClick(userStory.userId, 0)}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
