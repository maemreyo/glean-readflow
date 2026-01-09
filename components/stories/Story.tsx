'use client';

/**
 * Story component for displaying individual stories in full-screen mode.
 * 
 * Features:
 * - Full-screen modal/overlay
 * - Progress bar(s) at top showing story duration
 * - User avatar and name overlay
 * - Caption overlay at bottom
 * - Like button with animation
 * - Embedded teleprompter component playing the reading session
 * - Auto-close after story completes
 * - Touch/hold to pause (like Instagram)
 * - Tap left/right to navigate between stories
 * 
 * @example
 * ```tsx
 * import { Story } from '@/components/stories/Story';
 * 
 * <Story
 *   stories={stories}
 *   initialIndex={0}
 *   isOpen={true}
 *   onClose={() => setOpen(false)}
 * />
 * ```
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, X } from 'lucide-react';
import { Teleprompter } from '@/components/teleprompter/Teleprompter';
import { useTeleprompterStore } from '@/lib/stores/teleprompter-store';
import { trackStoryView, toggleStoryLike } from '@/lib/supabase/stories';
import { useAuth } from '@/lib/contexts/AuthContext';
import { toast } from 'sonner';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import type { StoryWithDetails } from '@/lib/supabase/types';

export interface StoryProps {
  /** Array of stories to display */
  stories: StoryWithDetails[];
  /** Initial story index */
  initialIndex?: number;
  /** Whether the story viewer is open */
  isOpen: boolean;
  /** Callback when story viewer closes */
  onClose: () => void;
  /** Current user's ID */
  currentUserId?: string;
}

const STORY_DURATION = 10000; // 10 seconds per story
const PROGRESS_UPDATE_INTERVAL = 100; // Update progress every 100ms

export function Story({
  stories,
  initialIndex = 0,
  isOpen,
  onClose,
  currentUserId,
}: StoryProps) {
  const { user } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeAnimation, setLikeAnimation] = useState(false);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastTapRef = useRef(0);

  const currentStory = stories[currentIndex];
  const hasNextStory = currentIndex < stories.length - 1;
  const hasPrevStory = currentIndex > 0;

  // Initialize teleprompter store with reading session data
  const { setContent, setSettings, resetPosition } = useTeleprompterStore();

  // Handler functions - must be declared before useEffects that use them
  const handleClose = useCallback(() => {
    onClose();
    setProgress(0);
    setCurrentIndex(initialIndex);
  }, [onClose, initialIndex]);

  const handleNextStory = useCallback(() => {
    if (hasNextStory) {
      setCurrentIndex((prev) => prev + 1);
      setProgress(0);
    } else {
      handleClose();
    }
  }, [hasNextStory, handleClose]);

  const handlePrevStory = useCallback(() => {
    if (hasPrevStory) {
      setCurrentIndex((prev) => prev - 1);
      setProgress(0);
    }
  }, [hasPrevStory]);

  const handleLike = useCallback(async () => {
    if (!user || !currentStory) return;

    setLiked((prev) => !prev);
    setLikeAnimation(true);
    setTimeout(() => setLikeAnimation(false), 1000);

    try {
      await toggleStoryLike(currentStory.id, user.id, liked);
    } catch (error) {
      console.error('Failed to toggle like:', error);
      toast.error('Failed to update like');
      setLiked((prev) => !prev); // Revert
    }
  }, [user, currentStory, liked]);

  const handlePause = useCallback(() => {
    setIsPaused(true);
  }, []);

  const handleResume = useCallback(() => {
    setIsPaused(false);
  }, []);

  // Load story content into teleprompter when story changes
  useEffect(() => {
    if (currentStory?.reading_session) {
      setContent(currentStory.reading_session.content || '');
      setSettings({
        scrollSpeed: currentStory.reading_session.scroll_speed,
        fontSize: currentStory.reading_session.font_size,
        textColor: currentStory.reading_session.text_color,
        backgroundColor: currentStory.reading_session.background_color,
      });
      resetPosition();
    }
  }, [currentStory, setContent, setSettings, resetPosition]);

  // Track view when story changes
  useEffect(() => {
    if (currentStory && user && isOpen) {
      trackStoryView(currentStory.id, user.id).catch((error) => {
        console.error('Failed to track view:', error);
      });
    }
  }, [currentIndex, currentStory, user, isOpen]);

  // Check if story is liked
  useEffect(() => {
    // This would be fetched from parent component or passed as prop
    // For now, we'll manage it locally
    setLiked(false);
  }, [currentIndex]);

  // Progress timer
  useEffect(() => {
    if (!isOpen || isPaused) {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      return;
    }

    progressIntervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          // Auto-advance to next story
          if (hasNextStory) {
            handleNextStory();
          } else {
            handleClose();
          }
          return 0;
        }
        return prev + (PROGRESS_UPDATE_INTERVAL / STORY_DURATION) * 100;
      });
    }, PROGRESS_UPDATE_INTERVAL);

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, [isOpen, isPaused, hasNextStory, handleNextStory, handleClose]);

  // Reset progress when story changes
  useEffect(() => {
    setProgress(0);
  }, [currentIndex]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, []);

  const handleTap = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const width = rect.width;

      // Tap left side for previous, right side for next
      if (x < width * 0.3) {
        handlePrevStory();
      } else if (x > width * 0.7) {
        handleNextStory();
      }
    },
    [handlePrevStory, handleNextStory]
  );

  const handleDoubleTap = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!user || !currentStory) return;

      // Show heart animation at tap position
      const x = e.clientX;
      const y = e.clientY;

      // Create temporary heart element using Lucide icon SVG
      const heart = document.createElement('div');
      heart.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;
      heart.style.cssText = `
        position: fixed;
        left: ${x}px;
        top: ${y}px;
        transform: translate(-50%, -50%) scale(0);
        font-size: 80px;
        pointer-events: none;
        z-index: 9999;
        animation: heart-pop 0.8s ease-out forwards;
      `;
      document.body.appendChild(heart);

      // Remove after animation
      setTimeout(() => heart.remove(), 800);

      // Auto-like
      handleLike();
    },
    [user, currentStory, handleLike]
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      const now = Date.now();
      const timeSinceLastTap = now - lastTapRef.current;

      if (timeSinceLastTap < 300) {
        // Double tap
        const touch = e.touches[0];
        handleDoubleTap({
          clientX: touch.clientX,
          clientY: touch.clientY,
        } as React.MouseEvent<HTMLDivElement>);
      }

      lastTapRef.current = now;
    },
    [handleDoubleTap]
  );

  if (!currentStory) return null;

  return (
    <>
      <style>{`
        @keyframes heart-pop {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 1; }
          50% { transform: translate(-50%, -50%) scale(1.2); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
        }
        @keyframes like-bounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
        .like-bounce {
          animation: like-bounce 0.3s ease-out;
        }
      `}</style>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black"
          >
            {/* Story Content Container */}
            <div
              ref={containerRef}
              className="relative w-full h-full"
              onMouseDown={handleTap}
              onTouchStart={handleTouchStart}
              onMouseEnter={handlePause}
              onMouseLeave={handleResume}
            >
              {/* Progress Bars */}
              <div className="absolute top-0 left-0 right-0 z-20 flex gap-1 p-2">
                {stories.map((story, index) => (
                  <div
                    key={story.id}
                    className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden"
                  >
                    <motion.div
                      className="h-full bg-white"
                      initial={{ width: 0 }}
                      animate={{
                        width:
                          index < currentIndex
                            ? '100%'
                            : index === currentIndex
                            ? `${progress}%`
                            : '0%',
                      }}
                      transition={{ duration: 0.1 }}
                    />
                  </div>
                ))}
              </div>

              {/* Header */}
              <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10 border-2 border-white">
                    <AvatarImage
                      src={currentStory.profile?.avatar_url || undefined}
                      alt={currentStory.profile?.display_name || 'User'}
                    />
                    <AvatarFallback>
                      {currentStory.profile?.display_name?.[0] || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-white font-semibold text-sm">
                      {currentStory.profile?.display_name || 'Anonymous'}
                    </p>
                    <p className="text-white/60 text-xs">
                      {new Date(currentStory.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleClose}
                  className="text-white hover:bg-white/10 rounded-full p-2 transition-colors"
                  aria-label="Close story"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Teleprompter Content */}
              <div className="absolute inset-0 flex items-center justify-center">
                <Teleprompter className="w-full h-full rounded-none" />
              </div>

              {/* Caption */}
              {currentStory.caption && (
                <div className="absolute bottom-24 left-4 right-4 z-20">
                  <p className="text-white text-sm drop-shadow-lg">
                    {currentStory.caption}
                  </p>
                </div>
              )}

              {/* Footer Actions */}
              <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-4">
                {/* Like Button */}
                <button
                  onClick={handleLike}
                  className="flex flex-col items-center gap-1 group"
                  aria-label={liked ? 'Unlike' : 'Like'}
                >
                  <motion.div
                    className={`p-2 rounded-full transition-all ${
                      liked ? 'bg-red-500' : 'bg-white/10'
                    }`}
                    animate={likeAnimation ? { scale: [1, 1.2, 1] } : {}}
                  >
                    <Heart
                      className={`w-7 h-7 ${
                        liked ? 'fill-white text-white' : 'text-white'
                      }`}
                    />
                  </motion.div>
                  <span className="text-white text-xs font-medium">
                    {currentStory.likes_count || 0}
                  </span>
                </button>

                {/* Views */}
                <div className="flex flex-col items-center gap-1">
                  <div className="p-2 rounded-full bg-white/10">
                    <svg
                      className="w-7 h-7 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  </div>
                  <span className="text-white text-xs font-medium">
                    {currentStory.views_count || 0}
                  </span>
                </div>
              </div>

              {/* Pause Indicator */}
              {isPaused && (
                <div className="absolute inset-0 flex items-center justify-center z-10">
                  <div className="bg-black/50 rounded-full p-4">
                    <svg
                      className="w-12 h-12 text-white"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                    </svg>
                  </div>
                </div>
              )}

              {/* Navigation Hints */}
              <div className="absolute bottom-4 left-4 z-20">
                <p className="text-white/40 text-xs">
                  Tap left/right to navigate • Hold to pause
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
