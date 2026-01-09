import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const STORAGE_KEY = 'teleprompter-state';

export interface TeleprompterSettings {
  scrollSpeed: number; // pixels per second
  fontSize: number; // pixels
  textColor: string; // hex color
  backgroundColor: string; // hex color
}

interface TeleprompterState {
  // Content
  title: string;
  content: string;

  // Settings
  settings: TeleprompterSettings;

  // Playback state
  isPlaying: boolean;
  currentPosition: number; // pixels from top
  isFullscreen: boolean;
  isEditorMode: boolean;

  // Actions
  setTitle: (title: string) => void;
  setContent: (content: string) => void;
  setSettings: (settings: Partial<TeleprompterSettings>) => void;
  setScrollSpeed: (speed: number) => void;
  setFontSize: (size: number) => void;
  setTextColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  togglePlay: () => void;
  setIsPlaying: (playing: boolean) => void;
  setCurrentPosition: (position: number) => void;
  resetPosition: () => void;
  toggleFullscreen: () => void;
  setIsFullscreen: (fullscreen: boolean) => void;
  toggleEditorMode: () => void;
  setIsEditorMode: (editorMode: boolean) => void;
  resetSettings: () => void;
  resetAll: () => void;
}

const DEFAULT_SETTINGS: TeleprompterSettings = {
  scrollSpeed: 80, // pixels per second
  fontSize: 24, // pixels
  textColor: '#ffffff',
  backgroundColor: '#000000',
};

const SAMPLE_TEXT = `Welcome to the Teleprompter!

This is a tool to help you practice reading English. The text will scroll smoothly from bottom to top, allowing you to read at your own pace.

You can control the scrolling speed using the speed slider. Try different speeds to find what's comfortable for you.

Press SPACE to play or pause the scrolling.
Press F to enter or exit fullscreen mode.
Press R to reset the scrolling position.

Use the controls panel to adjust:
- Scroll speed (10-200 pixels per second)
- Font size (14-48 pixels)
- Text color
- Background color

The teleprompter will pause when you hover over the text, making it easy to stop and read at any time.

Happy reading!`;

const INITIAL_STATE = {
  title: 'Sample Reading Text',
  content: SAMPLE_TEXT,
  settings: DEFAULT_SETTINGS,
  isPlaying: false,
  currentPosition: 0,
  isFullscreen: false,
  isEditorMode: false,
};

export const useTeleprompterStore = create<TeleprompterState>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      setTitle: (title) => set({ title }),

      setContent: (content) => set({ content }),

      setSettings: (settings) =>
        set((state) => ({
          settings: { ...state.settings, ...settings },
        })),

      setScrollSpeed: (scrollSpeed) =>
        set((state) => ({
          settings: { ...state.settings, scrollSpeed },
        })),

      setFontSize: (fontSize) =>
        set((state) => ({
          settings: { ...state.settings, fontSize },
        })),

      setTextColor: (textColor) =>
        set((state) => ({
          settings: { ...state.settings, textColor },
        })),

      setBackgroundColor: (backgroundColor) =>
        set((state) => ({
          settings: { ...state.settings, backgroundColor },
        })),

      togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

      setIsPlaying: (isPlaying) => set({ isPlaying }),

      setCurrentPosition: (currentPosition) => set({ currentPosition }),

      resetPosition: () => set({ currentPosition: 0, isPlaying: false }),

      toggleFullscreen: () => set((state) => ({ isFullscreen: !state.isFullscreen })),

      setIsFullscreen: (isFullscreen) => set({ isFullscreen }),

      toggleEditorMode: () => set((state) => ({ isEditorMode: !state.isEditorMode })),

      setIsEditorMode: (isEditorMode) => set({ isEditorMode }),

      resetSettings: () =>
        set({
          settings: DEFAULT_SETTINGS,
          currentPosition: 0,
          isPlaying: false,
        }),

      resetAll: () => set(INITIAL_STATE),
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        title: state.title,
        content: state.content,
        settings: state.settings,
      }),
    }
  )
);
