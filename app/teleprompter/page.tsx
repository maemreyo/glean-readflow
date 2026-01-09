'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Teleprompter } from '@/components/teleprompter/Teleprompter';
import { TeleprompterControls } from '@/components/teleprompter/TeleprompterControls';
import { TeleprompterEditor } from '@/components/teleprompter/TeleprompterEditor';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/contexts/AuthContext';
import { useTeleprompterStore } from '@/lib/stores/teleprompter-store';
import { createReadingSession } from '@/lib/supabase/reading-sessions';
import { BookOpen, Save, Share2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function TeleprompterPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { title, content, settings } = useTeleprompterStore();
  const [isSaving, setIsSaving] = useState(false);

  // Save reading session and navigate to studio
  const handleSaveToCloud = useCallback(async () => {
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
        is_public: false,
      };

      const { data, error } = await createReadingSession(user.id, sessionData);
      
      if (error) throw error;
      
      toast.success('Reading session saved!');
      router.push('/studio');
    } catch (error) {
      console.error('Error saving session:', error);
      toast.error('Failed to save reading session');
    } finally {
      setIsSaving(false);
    }
  }, [user, title, content, settings, router]);

  // Share as story - navigate to studio
  const handleShareAsStory = useCallback(() => {
    if (!user) {
      toast.error('You must be signed in to share stories');
      return;
    }

    // Navigate to studio with current content
    router.push('/studio');
  }, [user, router]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">English Teleprompter</h1>
                <p className="text-sm text-muted-foreground">
                  Practice reading with smooth scrolling text
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSaveToCloud}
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
                    Save to Cloud
                  </>
                )}
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={handleShareAsStory}
                disabled={!user}
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share as Story
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Control Buttons */}
          <div className="flex flex-wrap gap-3 justify-center">
            <TeleprompterEditor />
            <TeleprompterControls />
          </div>

          {/* Teleprompter Display */}
          <div className="max-w-5xl mx-auto">
            <Teleprompter />
          </div>

          {/* Instructions */}
          <div className="max-w-3xl mx-auto mt-12 space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold mb-2">How to Use</h2>
              <p className="text-muted-foreground">
                Practice reading English with this teleprompter. The text scrolls
                automatically, helping you follow along at your own pace.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-card rounded-lg p-6 border">
                <h3 className="font-semibold mb-3">Keyboard Shortcuts</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>
                    <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">
                      Space
                    </kbd>{' '}
                    - Play or pause the scrolling
                  </li>
                  <li>
                    <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">
                      F
                    </kbd>{' '}
                    - Enter or exit fullscreen mode
                  </li>
                  <li>
                    <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">
                      R
                    </kbd>{' '}
                    - Reset to the beginning
                  </li>
                </ul>
              </div>

              <div className="bg-card rounded-lg p-6 border">
                <h3 className="font-semibold mb-3">Features</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Adjustable scroll speed (10-200 pixels/second)</li>
                  <li>• Customizable font size (14-48 pixels)</li>
                  <li>• Text and background color picker</li>
                  <li>• Auto-pause on hover</li>
                  <li>• Progress indicator</li>
                  <li>• Save content to cloud (requires login)</li>
                </ul>
              </div>
            </div>

            <div className="bg-card rounded-lg p-6 border">
              <h3 className="font-semibold mb-3">Tips for Effective Reading Practice</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Start with a slower speed and gradually increase as you improve</li>
                <li>• Use a larger font size if you find yourself squinting</li>
                <li>• Try high contrast colors (white text on black background)</li>
                <li>• Pause frequently to review pronunciation and meaning</li>
                <li>• Practice with different types of content (articles, stories, etc.)</li>
                <li>• Use the hover pause feature to take notes on unfamiliar words</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>Teleprompter for English Learning Practice</p>
        </div>
      </footer>
    </div>
  );
}
