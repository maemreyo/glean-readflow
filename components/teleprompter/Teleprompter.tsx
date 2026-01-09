'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useAnimation, useMotionValue } from 'framer-motion';
import { Play, Pause, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { useTeleprompterStore } from '@/lib/stores/teleprompter-store';
import { Button } from '@/components/ui/button';

interface TeleprompterProps {
  className?: string;
}

export function Teleprompter({ className = '' }: TeleprompterProps) {
  const {
    content,
    settings,
    isPlaying,
    currentPosition,
    isFullscreen,
    setIsPlaying,
    setCurrentPosition,
    togglePlay,
    toggleFullscreen,
    resetPosition,
    setScrollSpeed,
  } = useTeleprompterStore();

  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const controls = useAnimation();
  const y = useMotionValue(0);

  const [isHovering, setIsHovering] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);

  // Calculate total scrollable distance
  const scrollDistance = Math.max(0, contentHeight - containerHeight);

  // Calculate progress as derived value
  const progress = scrollDistance > 0
    ? Math.min(100, (currentPosition / scrollDistance) * 100)
    : 0;

  // Update measurements when content or settings change
  useEffect(() => {
    if (containerRef.current && textRef.current) {
      const newContainerHeight = containerRef.current.clientHeight;
      const newContentHeight = textRef.current.clientHeight;
      setContainerHeight(newContainerHeight);
      setContentHeight(newContentHeight);
    }
  }, [content, settings.fontSize]);

  // Handle scrolling animation
  useEffect(() => {
    if (!isPlaying || isHovering) {
      controls.stop();
      return;
    }

    const animateScroll = async () => {
      if (scrollDistance <= 0 || currentPosition >= scrollDistance) {
        setIsPlaying(false);
        return;
      }

      const remainingDistance = scrollDistance - currentPosition;
      const duration = (remainingDistance / settings.scrollSpeed) * 1000;

      await controls.start({
        y: -scrollDistance,
        transition: {
          duration: duration / 1000,
          ease: 'linear',
        },
      });

      setIsPlaying(false);
    };

    animateScroll();
  }, [
    isPlaying,
    isHovering,
    settings.scrollSpeed,
    currentPosition,
    scrollDistance,
    controls,
    setIsPlaying,
  ]);

  // Sync motion value with state
  useEffect(() => {
    const unsubscribe = y.on('change', (latest) => {
      setCurrentPosition(Math.abs(latest));
    });
    return unsubscribe;
  }, [y, setCurrentPosition]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ignore if typing in an input/textarea
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case ' ':
          e.preventDefault();
          togglePlay();
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'r':
          e.preventDefault();
          resetPosition();
          controls.set({ y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [togglePlay, toggleFullscreen, resetPosition, controls]);

  // Fullscreen change handler
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!document.fullscreenElement;
      if (isFullscreen !== isCurrentlyFullscreen) {
        // Sync state if user exited fullscreen via ESC key
        if (!isCurrentlyFullscreen) {
          toggleFullscreen();
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [isFullscreen, toggleFullscreen]);

  const toggleFullscreenHandler = useCallback(async () => {
    toggleFullscreen();
    if (!document.fullscreenElement) {
      await containerRef.current?.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  }, [toggleFullscreen]);

  const resetHandler = useCallback(() => {
    resetPosition();
    controls.set({ y: 0 });
  }, [resetPosition, controls]);

  return (
    <div
      ref={containerRef}
      className={`
        relative overflow-hidden rounded-lg
        ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : 'h-[600px]'}
        ${className}
      `}
      style={{
        backgroundColor: settings.backgroundColor,
        transition: 'background-color 0.3s ease',
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* Scrolling text content */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          ref={textRef}
          animate={controls}
          initial={{ y: 0 }}
          className="absolute left-0 right-0"
          style={{
            y,
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: `${settings.fontSize}px`,
            color: settings.textColor,
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
            padding: '2rem',
          }}
        >
          {content || (
            <div className="flex items-center justify-center h-full text-center opacity-50">
              <p>No content to display. Add some text in the editor.</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Overlay controls (visible on hover) */}
      <div
        className={`
          absolute inset-x-0 bottom-0 p-4
          flex items-center justify-between gap-4
          transition-opacity duration-300
          ${isHovering || !isPlaying ? 'opacity-100' : 'opacity-0'}
        `}
      >
        {/* Playback controls */}
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="icon"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5" />
            )}
          </Button>

          <Button
            variant="secondary"
            size="icon"
            onClick={resetHandler}
            aria-label="Reset position"
          >
            <RotateCcw className="h-5 w-5" />
          </Button>
        </div>

        {/* Progress indicator */}
        <div className="flex-1 max-w-md mx-4">
          <div className="text-center text-sm font-medium" style={{ color: settings.textColor }}>
            {progress.toFixed(0)}%
          </div>
          <div
            className="h-1 bg-white/20 rounded-full overflow-hidden"
            style={{ backgroundColor: `${settings.textColor}20` }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: settings.textColor }}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>

        {/* Fullscreen toggle */}
        <Button
          variant="secondary"
          size="icon"
          onClick={toggleFullscreenHandler}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? (
            <Minimize2 className="h-5 w-5" />
          ) : (
            <Maximize2 className="h-5 w-5" />
          )}
        </Button>
      </div>

      {/* Keyboard shortcuts hint */}
      <div
        className={`
          absolute top-4 right-4 text-xs
          transition-opacity duration-300
          ${isHovering ? 'opacity-100' : 'opacity-0'}
        `}
        style={{ color: settings.textColor }}
      >
        <div className="text-right space-y-1 opacity-70">
          <div>Space: Play/Pause</div>
          <div>F: Fullscreen</div>
          <div>R: Reset</div>
        </div>
      </div>

      {/* Hover indicator */}
      {isPlaying && isHovering && (
        <div
          className="absolute top-4 left-4 px-3 py-1 rounded-full text-sm font-medium"
          style={{
            backgroundColor: `${settings.textColor}20`,
            color: settings.textColor,
          }}
        >
          Paused (hover)
        </div>
      )}
    </div>
  );
}
