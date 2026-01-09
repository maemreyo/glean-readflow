'use client';

import { useState } from 'react';
import { FileText, Eye, EyeOff, Save } from 'lucide-react';
import { useTeleprompterStore } from '@/lib/stores/teleprompter-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase/client';

export function TeleprompterEditor() {
  const {
    title,
    content,
    setTitle,
    setContent,
    isEditorMode,
    toggleEditorMode,
    setIsEditorMode,
    resetPosition,
  } = useTeleprompterStore();

  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [localTitle, setLocalTitle] = useState(title);
  const [localContent, setLocalContent] = useState(content);


  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      setLocalTitle(title);
      setLocalContent(content);
    }
  };

  const handleSave = () => {
    setTitle(localTitle);
    setContent(localContent);
    resetPosition();
    setIsEditorMode(false);
    setIsOpen(false);
    toast.success('Content updated successfully');
  };

  const handleSaveToSupabase = async () => {
    setIsSaving(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error('Please log in to save to the cloud');
        setIsSaving(false);
        return;
      }

      const { error } = await supabase.from('reading_sessions').insert({
        title: localTitle,
        content: localContent,
        user_id: user.id,
        scroll_speed: 80,
        font_size: 24,
        text_color: '#ffffff',
        background_color: '#000000',
        is_public: false,
      });

      if (error) throw error;

      // Update local state
      setTitle(localTitle);
      setContent(localContent);
      resetPosition();
      setIsEditorMode(false);
      setIsOpen(false);

      toast.success('Saved to cloud successfully');
    } catch (error) {
      console.error('Error saving to Supabase:', error);
      toast.error('Failed to save to cloud');
    } finally {
      setIsSaving(false);
    }
  };

  const wordCount = localContent.trim().split(/\s+/).filter(Boolean).length;
  const charCount = localContent.length;

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="lg" className="gap-2">
          <FileText className="h-5 w-5" />
          Edit Content
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Edit Reading Content</DialogTitle>
          <DialogDescription>
            Create or edit your reading material. Changes will apply immediately.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col gap-4">
          {/* Title Input */}
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              Title
            </label>
            <Input
              id="title"
              value={localTitle}
              onChange={(e) => setLocalTitle(e.target.value)}
              placeholder="Enter a title for this reading..."
              className="w-full"
            />
          </div>

          {/* Content Textarea */}
          <div className="flex-1 flex flex-col gap-2 min-h-0">
            <div className="flex items-center justify-between">
              <label htmlFor="content" className="text-sm font-medium">
                Content
              </label>
              <div className="text-sm text-muted-foreground">
                {wordCount} words • {charCount} characters
              </div>
            </div>
            <textarea
              id="content"
              value={localContent}
              onChange={(e) => setLocalContent(e.target.value)}
              placeholder="Enter or paste your reading content here..."
              className="flex-1 w-full min-h-[400px] p-4 rounded-md border border-input bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-between pt-4 border-t">
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleSave}
                className="gap-2"
              >
                <Save className="h-4 w-4" />
                Apply Changes
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                variant="default"
                onClick={handleSaveToSupabase}
                disabled={isSaving || !localContent.trim()}
                className="gap-2"
              >
                <Save className="h-4 w-4" />
                {isSaving ? 'Saving...' : 'Save to Cloud'}
              </Button>
            </div>
          </div>

          {/* Tips */}
          <Card className="bg-muted/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Tips</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-1">
              <p>• Paste any English text you want to practice reading</p>
              <p>• The teleprompter will scroll from bottom to top</p>
              <p>• Use &ldquo;Save to Cloud&rdquo; to access your content from any device</p>
              <p>• Long texts are supported - paste as much as you need!</p>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
