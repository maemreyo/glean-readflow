'use client';

/**
 * MyStories component - Manages user's reading sessions and stories.
 *
 * Features:
 * - List of user's reading sessions
 * - Options to edit, delete, or publish as story
 * - Filter by published/unpublished
 * - Empty state with CTA to create
 *
 * @example
 * ```tsx
 * import { MyStories } from '@/components/stories/MyStories';
 *
 * <MyStories />
 * ```
 */

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/lib/contexts/AuthContext';
import { getUserReadingSessions } from '@/lib/supabase/reading-sessions';
import { deleteStory } from '@/lib/supabase/stories';
import { toast } from 'sonner';
import {
  FileText,
  Trash2,
  Share2,
  Edit,
  Plus,
  Loader2,
  Eye,
  EyeOff,
  Calendar
} from 'lucide-react';
import type { ReadingSessionWithStory } from '@/lib/supabase/reading-sessions';

/**
 * Format date to relative time string
 */
function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return date.toLocaleDateString();
}

type FilterType = 'all' | 'drafts' | 'published';

export function MyStories() {
  const router = useRouter();
  const { user } = useAuth();
  const [sessions, setSessions] = useState<ReadingSessionWithStory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Load reading sessions
  const loadSessions = useCallback(async () => {
    if (!user) {
      setSessions([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await getUserReadingSessions(user.id);
      
      if (error) {
        toast.error('Failed to load reading sessions');
        return;
      }

      setSessions(data || []);
    } catch (error) {
      console.error('Error loading sessions:', error);
      toast.error('Failed to load reading sessions');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  // Delete reading session
  const handleDelete = useCallback(async (sessionId: string) => {
    setDeletingId(sessionId);
    try {
      const { deleteReadingSession } = await import('@/lib/supabase/reading-sessions');
      const { error } = await deleteReadingSession(sessionId);

      if (error) {
        throw error;
      }

      toast.success('Reading session deleted');
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch (error) {
      console.error('Error deleting session:', error);
      toast.error('Failed to delete reading session');
    } finally {
      setDeletingId(null);
    }
  }, []);

  // Edit reading session
  const handleEdit = useCallback((sessionId: string) => {
    router.push(`/studio?edit=${sessionId}`);
  }, [router]);

  // Create story from session
  const handleCreateStory = useCallback((sessionId: string) => {
    router.push(`/studio?createStory=${sessionId}`);
  }, [router]);

  // Filter sessions
  const filteredSessions = sessions.filter((session) => {
    if (filter === 'drafts') return !session.story;
    if (filter === 'published') return !!session.story;
    return true;
  });

  // Empty state
  const isEmpty = filteredSessions.length === 0 && !isLoading;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">My Reading Sessions</h1>
        <p className="text-muted-foreground">
          Manage your practice sessions and share them as stories
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Filter Tabs */}
        <div className="flex gap-2 p-1 bg-muted rounded-lg">
          <Button
            variant={filter === 'all' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            All ({sessions.length})
          </Button>
          <Button
            variant={filter === 'drafts' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter('drafts')}
          >
            Drafts ({sessions.filter((s) => !s.story).length})
          </Button>
          <Button
            variant={filter === 'published' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter('published')}
          >
            Published ({sessions.filter((s) => s.story).length})
          </Button>
        </div>

        {/* Create New Button */}
        <Button
          onClick={() => router.push('/studio')}
          className="ml-auto"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Session
        </Button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="space-y-3">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {isEmpty && (
        <Card className="border-dashed">
          <CardContent className="p-12 text-center">
            <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No reading sessions yet</h3>
            <p className="text-muted-foreground mb-6">
              {filter === 'drafts' && "You don't have any draft sessions."}
              {filter === 'published' && "You haven't published any stories yet."}
              {filter === 'all' && "Create your first reading session to get started."}
            </p>
            <Button onClick={() => router.push('/studio')}>
              <Plus className="w-4 h-4 mr-2" />
              Create Reading Session
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Sessions List */}
      {!isLoading && filteredSessions.length > 0 && (
        <ScrollArea className="h-[calc(100vh-300px)]">
          <div className="space-y-4 pr-4">
            {filteredSessions.map((session) => (
              <Card key={session.id} className="group hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <CardTitle className="truncate">{session.title}</CardTitle>
                        {session.is_public ? (
                          <Eye className="w-4 h-4 text-green-600 shrink-0" />
                        ) : (
                          <EyeOff className="w-4 h-4 text-muted-foreground shrink-0" />
                        )}
                      </div>
                      <CardDescription className="flex items-center gap-2">
                        <Calendar className="w-3 h-3" />
                        {formatRelativeTime(session.updated_at)}
                        {session.story && (
                          <>
                            <span>•</span>
                            <span className="text-green-600">Published</span>
                          </>
                        )}
                      </CardDescription>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      {!session.story && (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => handleCreateStory(session.id)}
                          title="Share as story"
                        >
                          <Share2 className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleEdit(session.id)}
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDelete(session.id)}
                        disabled={deletingId === session.id}
                        title="Delete"
                      >
                        {deletingId === session.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4 text-destructive" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {session.content}
                  </p>

                  {/* Story Stats */}
                  {session.story && (
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {session.story.views_count || 0} views
                      </div>
                      <div className="flex items-center gap-1">
                        <Share2 className="w-3 h-3" />
                        {session.story.likes_count || 0} likes
                      </div>
                      <div>
                        Expires {formatRelativeTime(session.story.expires_at)}
                      </div>
                    </div>
                  )}

                  {/* Settings Preview */}
                  <div className="flex items-center gap-3 mt-3 pt-3 border-t text-xs text-muted-foreground">
                    <span>Speed: {session.scroll_speed}px/s</span>
                    <span>•</span>
                    <span>Size: {session.font_size}px</span>
                    <span>•</span>
                    <span 
                      className="w-3 h-3 rounded-full border"
                      style={{ 
                        backgroundColor: session.text_color,
                        borderColor: session.text_color === '#ffffff' ? '#ccc' : session.text_color
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
