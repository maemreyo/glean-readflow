'use client';

/**
 * StoryFeed component for displaying the main stories feed.
 * 
 * Features:
 * - Stories bar at top
 * - Grid of story cards below (past stories)
 * - Filter by "My Stories", "Following", "All"
 * - Infinite scroll support
 * 
 * @example
 * ```tsx
 * import { StoryFeed } from '@/components/stories/StoryFeed';
 * 
 * <StoryFeed
 *   stories={stories}
 *   currentUserId="user-id"
 *   onStoryClick={(userId, index) => openStory(userId, index)}
 *   onLoadMore={() => loadMoreStories()}
 *   isLoading={false}
 *   hasMore={true}
 * />
 * ```
 */

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { StoriesBar } from './StoriesBar';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Eye, Heart, Clock } from 'lucide-react';
import { useInView } from 'framer-motion';
import type { StoryWithDetails } from '@/lib/supabase/types';

export type StoryFilter = 'all' | 'my-stories' | 'following';

export interface StoryFeedProps {
  /** Stories data with interaction status */
  stories: StoryWithDetails[];
  /** Current user's ID */
  currentUserId?: string;
  /** Callback when a story ring is clicked */
  onStoryClick?: (userId: string, storyIndex: number) => void;
  /** Callback when a story card is clicked */
  onStoryCardClick?: (storyId: string) => void;
  /** Callback when loading more stories */
  onLoadMore?: () => void;
  /** Whether stories are loading */
  isLoading?: boolean;
  /** Whether there are more stories to load */
  hasMore?: boolean;
  /** Optional additional CSS classes */
  className?: string;
}

export function StoryFeed({
  stories,
  currentUserId,
  onStoryClick,
  onStoryCardClick,
  onLoadMore,
  isLoading = false,
  hasMore = false,
  className = '',
}: StoryFeedProps) {
  const [filter, setFilter] = useState<StoryFilter>('all');
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(loadMoreRef, { amount: 0.5 });

  // Filter stories based on selected filter
  const filteredStories = useMemo(() => {
    switch (filter) {
      case 'my-stories':
        return stories.filter((story) => story.user_id === currentUserId);
      case 'following':
        // For now, show all except own stories
        // In a real app, this would filter by followed users
        return stories.filter((story) => story.user_id !== currentUserId);
      case 'all':
      default:
        return stories;
    }
  }, [stories, filter, currentUserId]);

  // Group stories by user for card display
  const userStoriesMap = useMemo(() => {
    const map = new Map<
      string,
      {
        displayName: string | null;
        avatarUrl: string | null;
        stories: StoryWithDetails[];
      }
    >();

    for (const story of filteredStories) {
      const userId = story.user_id;

      if (!map.has(userId)) {
        map.set(userId, {
          displayName: story.profile?.display_name || null,
          avatarUrl: story.profile?.avatar_url || null,
          stories: [],
        });
      }

      map.get(userId)!.stories.push(story);
    }

    return map;
  }, [filteredStories]);

  // Convert to array for rendering
  const userStoriesArray = Array.from(userStoriesMap.entries()).map(
    ([userId, data]) => ({
      userId,
      ...data,
    })
  );

  // Infinite scroll trigger
  useEffect(() => {
    if (isInView && hasMore && !isLoading && onLoadMore) {
      onLoadMore();
    }
  }, [isInView, hasMore, isLoading, onLoadMore]);

  const handleFilterChange = useCallback((newFilter: StoryFilter) => {
    setFilter(newFilter);
  }, []);

  const handleStoryCardClick = useCallback(
    (storyId: string) => {
      onStoryCardClick?.(storyId);
    },
    [onStoryCardClick]
  );

  return (
    <div className={`w-full ${className}`}>
      {/* Stories Bar */}
      <StoriesBar
        stories={stories}
        currentUserId={currentUserId}
        onStoryClick={onStoryClick}
        isLoading={isLoading}
      />

      {/* Filter Tabs */}
      <div className="sticky top-0 z-10 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="flex gap-2 px-4 py-2">
          <Button
            variant={filter === 'all' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => handleFilterChange('all')}
          >
            All
          </Button>
          <Button
            variant={filter === 'my-stories' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => handleFilterChange('my-stories')}
            disabled={!currentUserId}
          >
            My Stories
          </Button>
          <Button
            variant={filter === 'following' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => handleFilterChange('following')}
          >
            Following
          </Button>
        </div>
      </div>

      {/* Stories Grid */}
      <div className="p-4">
        {filteredStories.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">
              {filter === 'my-stories'
                ? "You haven't shared any stories yet."
                : filter === 'following'
                ? "No stories from people you follow."
                : 'No stories available.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {userStoriesArray.map(({ userId, displayName, avatarUrl, stories }) => (
              <div key={userId} className="space-y-4">
                {/* User Header */}
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage
                      src={avatarUrl || undefined}
                      alt={displayName || 'User'}
                    />
                    <AvatarFallback>
                      {displayName?.[0]?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-sm">
                      {displayName || 'Anonymous'}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {stories.length} {stories.length === 1 ? 'story' : 'stories'}
                    </p>
                  </div>
                </div>

                {/* Story Cards */}
                <div className="space-y-3">
                  {stories.map((story, index) => (
                    <motion.div
                      key={story.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card
                        className="p-4 cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => handleStoryCardClick(story.id)}
                      >
                        {/* Reading Session Preview */}
                        <div className="aspect-video bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                          <p className="text-xs text-center px-4 line-clamp-3">
                            {story.reading_session?.title || 'No title'}
                          </p>
                        </div>

                        {/* Caption */}
                        {story.caption && (
                          <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2 mb-3">
                            {story.caption}
                          </p>
                        )}

                        {/* Engagement Stats */}
                        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                          <div className="flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            <span>{story.views_count || 0}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Heart className="w-3 h-3" />
                            <span>{story.likes_count || 0}</span>
                          </div>
                          <div className="flex items-center gap-1 ml-auto">
                            <Clock className="w-3 h-3" />
                            <span>
                              {new Date(story.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Load More Trigger */}
      <div ref={loadMoreRef} className="h-10" />

      {/* Loading Indicator */}
      {isLoading && (
        <div className="flex justify-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-gray-100"></div>
        </div>
      )}

      {/* End of Stories Indicator */}
      {!hasMore && filteredStories.length > 0 && (
        <div className="text-center py-4 text-sm text-gray-500 dark:text-gray-400">
          You&apos;ve seen all stories
        </div>
      )}
    </div>
  );
}
