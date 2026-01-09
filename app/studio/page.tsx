'use client';

/**
 * Studio page - Main creation page for reading sessions and stories.
 * 
 * Features:
 * - Teleprompter editor for creating content
 * - Practice mode with teleprompter
 * - Save as draft button
 * - Publish as story button (opens CreateStory dialog)
 * - List of saved drafts (MyStories component)
 * 
 * URL params:
 * - edit=<sessionId> - Edit existing session
 * - createStory=<sessionId> - Open CreateStory dialog for session
 */

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Teleprompter } from '@/components/teleprompter/Teleprompter';
import { TeleprompterControls } from '@/components/teleprompter/TeleprompterControls';
import { CreateStory } from '@/components/stories/CreateStory';
import { MyStories } from '@/components/stories/MyStories';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/lib/contexts/AuthContext';
import { useTeleprompterStore } from '@/lib/stores/teleprompter-store';
import { createReadingSession, updateReadingSession } from '@/lib/supabase/reading-sessions';
import { toast } from 'sonner';
import { 
  Save, 
  Share2, 
  FileText, 
  Plus,
  Loader2,
  Edit3
} from 'lucide-react';
import type { ReadingSession } from '@/lib/supabase/types';

export default function StudioPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const {
    title,
    content,
    settings,
    setTitle,
    setContent,
    resetAll
  } = useTeleprompterStore();

  const [isSaving, setIsSaving] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isCreateStoryOpen, setIsCreateStoryOpen] = useState(false);
  const [showDrafts, setShowDrafts] = useState(false);
  const [isLoadingSession, setIsLoadingSession] = useState(false);

  // Get URL params
  const editSessionId = searchParams.get('edit');
  const createStoryParam = searchParams.get('createStory');

  // Load session for editing
  useEffect(() => {
    const loadSession = async () => {
      if (!editSessionId || !user) return;

      setIsLoadingSession(true);
      try {
        const { getReadingSessionById } = await import('@/lib/supabase/reading-sessions');
        const { data: session, error } = await getReadingSessionById(editSessionId);

        if (error || !session) {
          toast.error('Failed to load reading session');
          router.push('/studio');
          return;
        }

        // Check ownership
        if (session.user_id !== user.id) {
          toast.error('You do not have permission to edit this session');
          router.push('/studio');
          return;
        }

        // Load session data into store
        setTitle(session.title);
        setContent(session.content);
        setCurrentSessionId(session.id);
      } catch (error) {
        console.error('Error loading session:', error);
        toast.error('Failed to load reading session');
      } finally {
        setIsLoadingSession(false);
      }
    };

    loadSession();
  }, [editSessionId, user, router, setTitle, setContent]);

  // Open CreateStory dialog if param is set
  useEffect(() => {
    if (createStoryParam && currentSessionId) {
      if (createStoryParam === currentSessionId) {
        setIsCreateStoryOpen(true);
      }
    }
  }, [createStoryParam, currentSessionId]);

  // Save reading session
  const handleSave = useCallback(async () => {
    if (!user) {
      toast.error('You must be signed in to save reading sessions');
      return;
    }

    if (!title.trim() || !content.trim()) {
      toast.error('Please enter a title and content');
      return;
    }

    setIsSaving(true);
    try {
      const sessionData = {
        title: title.trim(),
        content: content.trim(),
        scroll_speed: settings.scrollSpeed,
        font_size: settings.fontSize,
        text_color: settings.textColor,
        background_color: settings.backgroundColor,
        is_public: false, // Drafts are private by default
      };

      if (currentSessionId) {
        // Update existing session
        const { data, error } = await updateReadingSession(currentSessionId, sessionData);
        
        if (error) throw error;
        
        toast.success('Reading session updated successfully');
      } else {
        // Create new session
        const { data, error } = await createReadingSession(user.id, sessionData);
        
        if (error) throw error;
        
        if (data) {
          setCurrentSessionId(data.id);
          toast.success('Reading session saved successfully');
        }
      }
    } catch (error) {
      console.error('Error saving session:', error);
      toast.error('Failed to save reading session');
    } finally {
      setIsSaving(false);
    }
  }, [user, title, content, settings, currentSessionId]);

  // Create new session
  const handleNew = useCallback(() => {
    resetAll();
    setCurrentSessionId(null);
    router.push('/studio');
  }, [resetAll, router]);

  // Share as story
  const handleShare = useCallback(async () => {
    if (!user) {
      toast.error('You must be signed in to share stories');
      return;
    }

    // Save session first if not saved
    if (!currentSessionId) {
      await handleSave();
      // After save, currentSessionId should be set
      return;
    }

    setIsCreateStoryOpen(true);
  }, [user, currentSessionId, handleSave]);

  // Toggle drafts view
  const handleToggleDrafts = useCallback(() => {
    setShowDrafts((prev) => !prev);
  }, []);

  if (isLoadingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading session...</p>
        </div>
      </div>
    );
  }

  if (showDrafts) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold">My Reading Sessions</h1>
                <p className="text-sm text-muted-foreground">
                  Manage your drafts and published stories
                </p>
              </div>
              <Button onClick={handleToggleDrafts}>
                <Edit3 className="w-4 h-4 mr-2" />
                Back to Editor
              </Button>
            </div>
          </div>
        </header>
        <MyStories />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Edit3 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Studio</h1>
                <p className="text-sm text-muted-foreground">
                  Create and share your reading practice sessions
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={handleToggleDrafts}
              >
                <FileText className="w-4 h-4 mr-2" />
                My Sessions
              </Button>
              <Button
                variant="outline"
                onClick={handleNew}
              >
                <Plus className="w-4 h-4 mr-2" />
                New
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Actions Bar */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="text-sm text-muted-foreground">
                  {currentSessionId ? (
                    <>Editing: <strong>{title}</strong></>
                  ) : (
                    <>New session: <strong>{title || 'Untitled'}</strong></>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={handleSave}
                    disabled={isSaving || !user}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save Draft
                      </>
                    )}
                  </Button>

                  <Button
                    onClick={handleShare}
                    disabled={isSaving || !user || !currentSessionId}
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share as Story
                  </Button>
                </div>
              </div>

              {!user && (
                <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
                  <a href="/auth/login" className="text-primary hover:underline">
                    Sign in
                  </a>
                  {' '}to save your sessions and share stories
                </div>
              )}
            </CardContent>
          </Card>

          {/* Editor and Teleprompter */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Editor Side */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Content Editor</h2>
                <TeleprompterControls />
              </div>
              
              <Card>
                <CardContent className="p-4">
                  <Teleprompter />
                </CardContent>
              </Card>
            </div>

            {/* Preview Side */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Practice Mode</h2>
              
              <Card>
                <CardContent className="p-4">
                  <div 
                    className="rounded-lg overflow-hidden"
                    style={{ 
                      backgroundColor: settings.backgroundColor,
                      color: settings.textColor,
                      fontSize: `${settings.fontSize}px`,
                    }}
                  >
                    <div className="p-6 min-h-[300px] whitespace-pre-wrap">
                      {content || 'Start typing your text here...'}
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center justify-between">
                      <span>Content length:</span>
                      <span>{content.length} characters</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Estimated reading time:</span>
                      <span>
                        {Math.max(1, Math.ceil(content.length / 1000))} minute
                        {Math.ceil(content.length / 1000) > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Scroll speed:</span>
                      <span>{settings.scrollSpeed} pixels/second</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Tips */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-3">Studio Tips</h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                <div>
                  <h4 className="font-medium text-foreground mb-2">Creating Sessions</h4>
                  <ul className="space-y-1">
                    <li>• Write or paste your text in the editor</li>
                    <li>• Adjust font size and colors for readability</li>
                    <li>• Test scroll speed before saving</li>
                    <li>• Save as draft to continue editing later</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-foreground mb-2">Sharing Stories</h4>
                  <ul className="space-y-1">
                    <li>• Stories expire after 24 hours</li>
                    <li>• Add a caption to provide context</li>
                    <li>• Choose public or private visibility</li>
                    <li>• Practice your reading before sharing</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* CreateStory Dialog */}
      {currentSessionId && (
        <CreateStory
          readingSessionId={currentSessionId}
          isOpen={isCreateStoryOpen}
          onClose={() => {
            setIsCreateStoryOpen(false);
            // Clear the URL param
            router.push('/studio');
          }}
          onSuccess={(story) => {
            toast.success('Story shared successfully!');
            router.push('/stories');
          }}
        />
      )}
    </div>
  );
}
