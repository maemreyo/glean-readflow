'use client';

/**
 * StoryRing component for displaying story avatar indicators.
 * 
 * Features:
 * - Circular avatar with gradient ring
 * - Unviewed stories shown with colored ring
 * - Viewed stories shown with gray ring
 * - Multiple rings for multiple stories from same user
 * - "Your Story" indicator for current user
 * 
 * @example
 * ```tsx
 * import { StoryRing } from '@/components/stories/StoryRing';
 * 
 * <StoryRing
 *   avatarUrl="/user-avatar.jpg"
 *   displayName="John Doe"
 *   storyCount={3}
 *   viewedCount={1}
 *   isCurrentUser={false}
 *   onClick={() => openStory()}
 * />
 * ```
 */

import { motion } from 'framer-motion';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Plus } from 'lucide-react';

export interface StoryRingProps {
  /** Avatar image URL */
  avatarUrl?: string | null;
  /** User's display name */
  displayName?: string | null;
  /** Number of stories from this user */
  storyCount: number;
  /** Number of stories already viewed */
  viewedCount?: number;
  /** Whether this is the current user (shows "Your Story") */
  isCurrentUser?: boolean;
  /** Whether the user has any unviewed stories */
  hasUnviewed?: boolean;
  /** Click handler */
  onClick?: () => void;
  /** Optional additional CSS classes */
  className?: string;
}

const GRADIENT_COLORS = [
  'from-yellow-400 via-pink-500 to-purple-600',
  'from-cyan-400 via-blue-500 to-purple-600',
  'from-green-400 via-blue-500 to-purple-600',
  'from-orange-400 via-red-500 to-pink-600',
];

function getGradientColor(userId: string): string {
  // Use a simple hash of the userId to pick a consistent gradient
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return GRADIENT_COLORS[Math.abs(hash) % GRADIENT_COLORS.length];
}

export function StoryRing({
  avatarUrl,
  displayName,
  storyCount,
  viewedCount = 0,
  isCurrentUser = false,
  hasUnviewed = true,
  onClick,
  className = '',
}: StoryRingProps) {
  const unviewedCount = storyCount - viewedCount;
  const showGradient = !isCurrentUser && unviewedCount > 0;

  return (
    <div
      className={`flex flex-col items-center gap-1 cursor-pointer ${className}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      aria-label={`${isCurrentUser ? 'Your story' : `${displayName}'s stories`} - ${storyCount} ${storyCount === 1 ? 'story' : 'stories'}`}
    >
      {/* Avatar with ring */}
      <div className="relative">
        {/* Gradient ring(s) for unviewed stories */}
        {showGradient && (
          <>
            {/* Outer ring */}
            <div
              className={`absolute inset-0 rounded-full bg-gradient-to-tr ${getGradientColor(
                displayName || ''
              )} p-0.5`}
            >
              <div className="w-full h-full rounded-full bg-white" />
            </div>

            {/* Inner ring(s) for additional stories */}
            {unviewedCount > 1 && (
              <div
                className={`absolute -inset-1 rounded-full bg-gradient-to-tr ${getGradientColor(
                  displayName || ''
                )} opacity-50`}
              />
            )}
            {unviewedCount > 2 && (
              <div
                className={`absolute -inset-2 rounded-full bg-gradient-to-tr ${getGradientColor(
                  displayName || ''
                )} opacity-30`}
              />
            )}
          </>
        )}

        {/* Gray ring for viewed stories */}
        {!showGradient && storyCount > 0 && (
          <div className="absolute inset-0 rounded-full bg-gray-300 p-0.5">
            <div className="w-full h-full rounded-full bg-white" />
          </div>
        )}

        {/* Avatar */}
        <motion.div
          className="relative"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.2 }}
        >
          <Avatar className="w-16 h-16 border-2 border-white">
            <AvatarImage
              src={avatarUrl || undefined}
              alt={displayName || 'User'}
            />
            <AvatarFallback>
              {displayName?.[0]?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>

          {/* "Your Story" indicator for current user */}
          {isCurrentUser && (
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center border-2 border-white">
              <Plus className="w-4 h-4 text-white" />
            </div>
          )}
        </motion.div>
      </div>

      {/* Display name or "Your Story" */}
      <span className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate max-w-[80px] text-center">
        {isCurrentUser ? 'Your story' : displayName || 'Anonymous'}
      </span>

      {/* Story count badge */}
      {unviewedCount > 0 && !isCurrentUser && (
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold border-2 border-white">
          {unviewedCount}
        </div>
      )}
    </div>
  );
}
