/**
 * Tests for Teleprompter Store
 * 
 * Tests Zustand store state management and actions for the teleprompter component.
 */

import { act } from 'react-dom/test-utils';
import { useTeleprompterStore } from '../teleprompter-store';

// Mock localStorage for Zustand persist middleware
const localStorageMock = {
  getItem: jest.fn().mockReturnValue(null),
  setItem: jest.fn(),
  clear: jest.fn(),
  removeItem: jest.fn(),
};

Object.defineProperty(global, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

describe('TeleprompterStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    act(() => {
      useTeleprompterStore.setState({
        title: 'Sample Reading Text',
        content: 'Welcome to the Teleprompter!',
        settings: {
          scrollSpeed: 80,
          fontSize: 24,
          textColor: '#ffffff',
          backgroundColor: '#000000',
        },
        isPlaying: false,
        currentPosition: 0,
        isFullscreen: false,
        isEditorMode: false,
      });
    });
    jest.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should have correct initial state values', () => {
      const state = useTeleprompterStore.getState();
      
      expect(state.title).toBe('Sample Reading Text');
      expect(state.isPlaying).toBe(false);
      expect(state.currentPosition).toBe(0);
      expect(state.isFullscreen).toBe(false);
      expect(state.isEditorMode).toBe(false);
    });

    it('should have default settings', () => {
      const state = useTeleprompterStore.getState();
      
      expect(state.settings.scrollSpeed).toBe(80);
      expect(state.settings.fontSize).toBe(24);
      expect(state.settings.textColor).toBe('#ffffff');
      expect(state.settings.backgroundColor).toBe('#000000');
    });
  });

  describe('Content Actions', () => {
    it('should update title', () => {
      act(() => {
        useTeleprompterStore.getState().setTitle('New Title');
      });
      
      expect(useTeleprompterStore.getState().title).toBe('New Title');
    });

    it('should update content', () => {
      const newContent = 'New teleprompter content';
      act(() => {
        useTeleprompterStore.getState().setContent(newContent);
      });
      
      expect(useTeleprompterStore.getState().content).toBe(newContent);
    });
  });

  describe('Settings Actions', () => {
    it('should update settings with partial object', () => {
      act(() => {
        useTeleprompterStore.getState().setSettings({ scrollSpeed: 100 });
      });
      
      const state = useTeleprompterStore.getState();
      expect(state.settings.scrollSpeed).toBe(100);
      // Other settings should remain unchanged
      expect(state.settings.fontSize).toBe(24);
      expect(state.settings.textColor).toBe('#ffffff');
    });

    it('should update scroll speed', () => {
      act(() => {
        useTeleprompterStore.getState().setScrollSpeed(150);
      });
      
      expect(useTeleprompterStore.getState().settings.scrollSpeed).toBe(150);
    });

    it('should update font size', () => {
      act(() => {
        useTeleprompterStore.getState().setFontSize(32);
      });
      
      expect(useTeleprompterStore.getState().settings.fontSize).toBe(32);
    });

    it('should update text color', () => {
      act(() => {
        useTeleprompterStore.getState().setTextColor('#ff0000');
      });
      
      expect(useTeleprompterStore.getState().settings.textColor).toBe('#ff0000');
    });

    it('should update background color', () => {
      act(() => {
        useTeleprompterStore.getState().setBackgroundColor('#ffffff');
      });
      
      expect(useTeleprompterStore.getState().settings.backgroundColor).toBe('#ffffff');
    });
  });

  describe('Playback Actions', () => {
    it('should toggle play state', () => {
      const initialIsPlaying = useTeleprompterStore.getState().isPlaying;
      
      act(() => {
        useTeleprompterStore.getState().togglePlay();
      });
      
      expect(useTeleprompterStore.getState().isPlaying).toBe(!initialIsPlaying);
      
      // Toggle again
      act(() => {
        useTeleprompterStore.getState().togglePlay();
      });
      
      expect(useTeleprompterStore.getState().isPlaying).toBe(initialIsPlaying);
    });

    it('should set isPlaying directly', () => {
      act(() => {
        useTeleprompterStore.getState().setIsPlaying(true);
      });
      
      expect(useTeleprompterStore.getState().isPlaying).toBe(true);
      
      act(() => {
        useTeleprompterStore.getState().setIsPlaying(false);
      });
      
      expect(useTeleprompterStore.getState().isPlaying).toBe(false);
    });

    it('should update current position', () => {
      act(() => {
        useTeleprompterStore.getState().setCurrentPosition(500);
      });
      
      expect(useTeleprompterStore.getState().currentPosition).toBe(500);
    });

    it('should reset position', () => {
      // Set some position first
      act(() => {
        useTeleprompterStore.getState().setCurrentPosition(500);
      });
      
      // Reset
      act(() => {
        useTeleprompterStore.getState().resetPosition();
      });
      
      const state = useTeleprompterStore.getState();
      expect(state.currentPosition).toBe(0);
      expect(state.isPlaying).toBe(false);
    });
  });

  describe('Fullscreen Actions', () => {
    it('should toggle fullscreen', () => {
      const initialFullscreen = useTeleprompterStore.getState().isFullscreen;
      
      act(() => {
        useTeleprompterStore.getState().toggleFullscreen();
      });
      
      expect(useTeleprompterStore.getState().isFullscreen).toBe(!initialFullscreen);
    });

    it('should set isFullscreen directly', () => {
      act(() => {
        useTeleprompterStore.getState().setIsFullscreen(true);
      });
      
      expect(useTeleprompterStore.getState().isFullscreen).toBe(true);
    });
  });

  describe('Editor Mode Actions', () => {
    it('should toggle editor mode', () => {
      const initialMode = useTeleprompterStore.getState().isEditorMode;
      
      act(() => {
        useTeleprompterStore.getState().toggleEditorMode();
      });
      
      expect(useTeleprompterStore.getState().isEditorMode).toBe(!initialMode);
    });

    it('should set isEditorMode directly', () => {
      act(() => {
        useTeleprompterStore.getState().setIsEditorMode(true);
      });
      
      expect(useTeleprompterStore.getState().isEditorMode).toBe(true);
    });
  });

  describe('Reset Actions', () => {
    it('should reset settings to default', () => {
      // Change some settings first
      act(() => {
        useTeleprompterStore.setState({
          settings: {
            scrollSpeed: 200,
            fontSize: 48,
            textColor: '#ff0000',
            backgroundColor: '#ff0000',
          },
          currentPosition: 100,
          isPlaying: true,
        });
      });
      
      // Reset settings
      act(() => {
        useTeleprompterStore.getState().resetSettings();
      });
      
      const state = useTeleprompterStore.getState();
      expect(state.settings.scrollSpeed).toBe(80);
      expect(state.settings.fontSize).toBe(24);
      expect(state.settings.textColor).toBe('#ffffff');
      expect(state.settings.backgroundColor).toBe('#000000');
      expect(state.currentPosition).toBe(0);
      expect(state.isPlaying).toBe(false);
    });

    it('should reset all state to initial values', () => {
      // Change everything
      act(() => {
        useTeleprompterStore.setState({
          title: 'Changed Title',
          content: 'Changed Content',
          isPlaying: true,
          currentPosition: 500,
          isFullscreen: true,
          isEditorMode: true,
          settings: {
            scrollSpeed: 200,
            fontSize: 48,
            textColor: '#ff0000',
            backgroundColor: '#ff0000',
          },
        });
      });
      
      // Reset all
      act(() => {
        useTeleprompterStore.getState().resetAll();
      });
      
      const state = useTeleprompterStore.getState();
      expect(state.title).toBe('Sample Reading Text');
      expect(state.isPlaying).toBe(false);
      expect(state.currentPosition).toBe(0);
      expect(state.isFullscreen).toBe(false);
      expect(state.isEditorMode).toBe(false);
      expect(state.settings.scrollSpeed).toBe(80);
      expect(state.settings.fontSize).toBe(24);
    });
  });

  describe('Store Selectors', () => {
    it('should return correct state when selecting content', () => {
      act(() => {
        useTeleprompterStore.getState().setContent('Test Content');
      });
      
      const content = useTeleprompterStore((state) => state.content);
      expect(content).toBe('Test Content');
    });

    it('should return correct settings when selecting', () => {
      const settings = useTeleprompterStore((state) => state.settings);
      expect(settings).toBeDefined();
      expect(settings.scrollSpeed).toBe(80);
    });

    it('should return correct play state when selecting', () => {
      const isPlaying = useTeleprompterStore((state) => state.isPlaying);
      expect(isPlaying).toBe(false);
    });
  });
});
