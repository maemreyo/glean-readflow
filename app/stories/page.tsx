'use client';

/**
 * Stories page - Instagram-like story feed for the English Learning App.
 * 
 * This page displays:
 * - Stories bar at top with user avatars
 * - Grid of story cards below
 * - Filter by "My Stories", "Following", "All"
 * - Full-screen story viewer
 * 
 * @example
 * Visit /stories to view the story feed
 */

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/contexts/AuthContext';
import { StoryFeed } from '@/components/stories/StoryFeed';
import { Story } from '@/components/stories/Story';
import { fetchActiveStories, fetchStoriesWithInteractions } from '@/lib/supabase/stories';
import { toast } from 'sonner';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import type { StoryWithDetails } from '@/lib/supabase/types';

export default function StoriesPage() {
  const { user } = useAuth();
  const [stories, setStories] = useState<StoryWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isStoryViewerOpen, setIsStoryViewerOpen] = useState(false);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Fetch stories on mount
  useEffect(() => {
    if (!user) return;

    const fetchStories = async () => {
      setIsLoading(true);
      try {
        const { data: storiesData, error } = await fetchActiveStories();

        if (error) {
          throw error;
        }

        if (storiesData) {
          setStories(storiesData);
        }
      } catch (error) {
        console.error('Error fetching stories:', error);
        toast.error('Failed to load stories');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStories();
  }, [user]);

  // Group stories by user for navigation
  const storiesByUser = useCallback(() => {
    const map = new Map<string, StoryWithDetails[]>();

    for (const story of stories) {
      const userId = story.user_id;

      if (!map.has(userId)) {
        map.set(userId, []);
      }

      map.get(userId)!.push(story);
    }

    return map;
  }, [stories]);

  // Handle story ring click
  const handleStoryClick = useCallback(
    (userId: string, storyIndex: number) => {
      const userStories = storiesByUser().get(userId);

      if (!userStories || userStories.length === 0) {
        toast.error('No stories available');
        return;
      }

      setSelectedUserId(userId);
      setCurrentStoryIndex(storyIndex);
      setIsStoryViewerOpen(true);
    },
    [storiesByUser]
  );

  // Handle story card click
  const handleStoryCardClick = useCallback(
    (storyId: string) => {
      const storyIndex = stories.findIndex((s) => s.id === storyId);

      if (storyIndex === -1) {
        toast.error('Story not found');
        return;
      }

      const userId = stories[storyIndex].user_id;
      setSelectedUserId(userId);
      setCurrentStoryIndex(storyIndex);
      setIsStoryViewerOpen(true);
    },
    [stories]
  );

  // Get stories for current user (for story viewer)
  const getUserStories = useCallback(
    (userId: string) => {
      return stories.filter((s) => s.user_id === userId);
    },
    [stories]
  );

  // Handle story viewer close
  const handleStoryViewerClose = useCallback(() => {
    setIsStoryViewerOpen(false);
    setSelectedUserId(null);
    setCurrentStoryIndex(0);
  }, []);

  // Handle load more (for infinite scroll)
  const handleLoadMore = useCallback(() => {
    // In a real app, this would fetch more stories
    // For now, we'll just log that there are no more stories
    console.log('Load more stories');
  }, []);

  // Calculate the actual story index within the user's stories
  const getStoryIndexInUserStories = useCallback(
    (userId: string, globalIndex: number) => {
      const userStories = getUserStories(userId);
      const targetStory = stories[globalIndex];

      return userStories.findIndex((s) => s.id === targetStory.id);
    },
    [getUserStories, stories]
  );

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        {/* Header */}
        <div className="sticky top-0 z-30 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Stories
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Share your reading practice with the community
            </p>
          </div>
        </div>

        {/* Story Feed */}
        <StoryFeed
          stories={stories}
          currentUserId={user?.id}
          onStoryClick={handleStoryClick}
          onStoryCardClick={handleStoryCardClick}
          onLoadMore={handleLoadMore}
          isLoading={isLoading}
          hasMore={false}
        />

        {/* Story Viewer */}
        {selectedUserId && (
          <Story
            stories={getUserStories(selectedUserId)}
            initialIndex={getStoryIndexInUserStories(selectedUserId, currentStoryIndex)}
            isOpen={isStoryViewerOpen}
            onClose={handleStoryViewerClose}
            currentUserId={user?.id}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}
