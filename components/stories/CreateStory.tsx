'use client';

/**
 * CreateStory component - Dialog for creating stories from reading sessions.
 * 
 * Features:
 * - Caption input for story
 * - Preview of the reading session
 * - Privacy toggle (public/private)
 * - Share button that creates story from reading session
 * - Loading states and error handling
 * 
 * @example
 * ```tsx
 * import { CreateStory } from '@/components/stories/CreateStory';
 * 
 * <CreateStory
 *   readingSessionId="session-id"
 *   isOpen={true}
 *   onClose={() => setOpen(false)}
 *   onSuccess={(story) => console.log('Story created:', story)}
 * />
 * ```
 */

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/lib/contexts/AuthContext';
import { createStoryFromReadingSession } from '@/lib/supabase/stories';
import { getReadingSessionById } from '@/lib/supabase/reading-sessions';
import { toast } from 'sonner';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import type { Story } from '@/lib/supabase/types';

export interface CreateStoryProps {
  /** ID of the reading session to create story from */
  readingSessionId: string;
  /** Whether the dialog is open */
  isOpen: boolean;
  /** Callback when dialog closes */
  onClose: () => void;
  /** Callback when story is successfully created */
  onSuccess?: (story: Story) => void;
}

export function CreateStory({
  readingSessionId,
  isOpen,
  onClose,
  onSuccess,
}: CreateStoryProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [caption, setCaption] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isLoadingSession, setIsLoadingSession] = useState(false);
  const [sessionData, setSessionData] = useState<{
    title: string;
    content: string;
  } | null>(null);

  // Load reading session data when dialog opens
  const loadSessionData = useCallback(async () => {
    if (!isOpen || !readingSessionId) return;

    setIsLoadingSession(true);
    try {
      const { data: session, error } = await getReadingSessionById(readingSessionId);
      
      if (error || !session) {
        toast.error('Failed to load reading session');
        onClose();
        return;
      }

      setSessionData({
        title: session.title,
        content: session.content,
      });
    } catch (error) {
      console.error('Error loading reading session:', error);
      toast.error('Failed to load reading session');
      onClose();
    } finally {
      setIsLoadingSession(false);
    }
  }, [isOpen, readingSessionId, onClose]);

  // Reset form when dialog opens/closes
  const handleOpenChange = useCallback((open: boolean) => {
    if (!open) {
      setCaption('');
      setIsPublic(true);
      setSessionData(null);
      onClose();
    } else {
      loadSessionData();
    }
  }, [onClose, loadSessionData]);

  // Create story
  const handleCreateStory = useCallback(async () => {
    if (!user) {
      toast.error('You must be signed in to create a story');
      return;
    }

    setIsCreating(true);
    try {
      const { data: story, error } = await createStoryFromReadingSession(
        readingSessionId,
        user.id,
        caption.trim() || undefined
      );

      if (error || !story) {
        throw error || new Error('Failed to create story');
      }

      toast.success('Story created successfully!');
      
      // Reset form
      setCaption('');
      setIsPublic(true);
      
      // Call success callback
      onSuccess?.(story);
      
      // Close dialog
      onClose();
      
      // Optionally navigate to stories page
      // router.push('/stories');
    } catch (error) {
      console.error('Error creating story:', error);
      toast.error('Failed to create story. Please try again.');
    } finally {
      setIsCreating(false);
    }
  }, [user, readingSessionId, caption, onSuccess, onClose, router]);

  const isDisabled = isCreating || isLoadingSession || !user;

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Story</DialogTitle>
          <DialogDescription>
            Share your reading practice as a story. Stories expire after 24 hours.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Reading Session Preview */}
          {isLoadingSession ? (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ) : sessionData ? (
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-2">{sessionData.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {sessionData.content}
                </p>
              </CardContent>
            </Card>
          ) : null}

          {/* Caption Input */}
          <div className="space-y-2">
            <label htmlFor="caption" className="text-sm font-medium">
              Caption <span className="text-muted-foreground">(optional)</span>
            </label>
            <Textarea
              id="caption"
              placeholder="Add a caption to your story..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              maxLength={500}
              rows={3}
              disabled={isDisabled}
            />
            <p className="text-xs text-muted-foreground text-right">
              {caption.length}/500
            </p>
          </div>

          {/* Privacy Toggle */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <label htmlFor="public" className="text-sm font-medium">
                Public Story
              </label>
              <p className="text-xs text-muted-foreground">
                Allow others to view your story
              </p>
            </div>
            <Switch
              id="public"
              checked={isPublic}
              onCheckedChange={setIsPublic}
              disabled={isDisabled}
            />
          </div>

          {/* Privacy Status */}
          <div className="flex items-center gap-2 text-sm">
            {isPublic ? (
              <>
                <Eye className="w-4 h-4 text-green-600" />
                <span className="text-green-600">Anyone can see this story</span>
              </>
            ) : (
              <>
                <EyeOff className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Only you can see this story</span>
              </>
            )}
          </div>

          {/* Story Info */}
          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-xs text-muted-foreground">
              <strong>Note:</strong> Stories are automatically deleted after 24 hours. 
              Make a copy of your reading session if you want to keep it permanently.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isCreating}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleCreateStory}
            disabled={isDisabled}
          >
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              'Share Story'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
