/**
 * Zustand store for Design System & Asset Manager
 * Features: undo/redo, localStorage persistence, hybrid scope model
 * @module lib/stores/design/store
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DesignConfig, ImageCropData } from './types';
import { DEFAULT_DESIGN_CONFIG } from './types';
import { storageConfig } from './storage';

/**
 * Design state snapshot for history tracking
 */
interface DesignState {
  /** Global design configuration (defaults for all cards) */
  globalDesignConfig: DesignConfig;
  /** Per-card design overrides (cardId -> Partial<DesignConfig>) */
  cardDesignConfigs: Record<string, Partial<DesignConfig>>;
  /** Image crop data per card (cardId -> ImageCropData) */
  imageCropData: Record<string, ImageCropData>;
}

/**
 * History state for undo/redo functionality
 */
interface HistoryState {
  /** Past states */
  past: DesignState[];
  /** Current state */
  present: DesignState;
  /** Future states (for redo) */
  future: DesignState[];
}

/**
 * Design store interface with all actions
 */
interface DesignStore extends DesignState {
  /** History state */
  history: HistoryState;
  
  /** Update global design configuration */
  setGlobalConfig: (config: Partial<DesignConfig>) => void;
  
  /** Update design configuration for a specific card */
  setCardConfig: (cardId: string, config: Partial<DesignConfig>) => void;
  
  /** Update image crop data for a specific card */
  setImageCropData: (cardId: string, cropData: ImageCropData) => void;
  
  /** Reset global configuration to defaults */
  resetGlobalConfig: () => void;
  
  /** Reset card-specific configuration (removes overrides) */
  resetCardConfig: (cardId: string) => void;
  
  /** Undo last action */
  undo: () => void;
  
  /** Redo last undone action */
  redo: () => void;
  
  /** Check if undo is available */
  canUndo: () => boolean;
  
  /** Check if redo is available */
  canRedo: () => boolean;
  
  /** Clear history (e.g., after saving) */
  clearHistory: () => void;
  
  /** Get effective config for a card (merges global + card overrides) */
  getEffectiveConfig: (cardId: string) => DesignConfig;
}

/**
 * Maximum history depth for undo/redo
 */
const MAX_HISTORY = 50;

/**
 * Create initial design state
 */
function createInitialState(): DesignState {
  return {
    globalDesignConfig: DEFAULT_DESIGN_CONFIG,
    cardDesignConfigs: {},
    imageCropData: {},
  };
}

/**
 * Zustand store with undo/redo middleware and localStorage persistence
 */
export const useDesignStore = create<DesignStore>()(
  persist(
    (set, get) => ({
      // Initial state
      globalDesignConfig: DEFAULT_DESIGN_CONFIG,
      cardDesignConfigs: {},
      imageCropData: {},
      
      history: {
        past: [],
        present: createInitialState(),
        future: [],
      },
      
      /**
       * Update global design configuration
       * Adds current state to history before updating
       */
      setGlobalConfig: (config) => {
        const state = get();
        const newConfig = { ...state.globalDesignConfig, ...config };
        
        // Add to history
        const newState: DesignState = {
          ...state.history.present,
          globalDesignConfig: newConfig,
        };
        
        set({
          globalDesignConfig: newConfig,
          history: {
            past: [...state.history.past.slice(-MAX_HISTORY + 1), state.history.present],
            present: newState,
            future: [],
          },
        });
      },
      
      /**
       * Update card-specific design configuration
       * Adds current state to history before updating
       */
      setCardConfig: (cardId, config) => {
        const state = get();
        const cardConfigs = {
          ...state.cardDesignConfigs,
          [cardId]: {
            ...(state.cardDesignConfigs[cardId] || {}),
            ...config,
          },
        };
        
        const newState: DesignState = {
          ...state.history.present,
          cardDesignConfigs: cardConfigs,
        };
        
        set({
          cardDesignConfigs: cardConfigs,
          history: {
            past: [...state.history.past.slice(-MAX_HISTORY + 1), state.history.present],
            present: newState,
            future: [],
          },
        });
      },
      
      /**
       * Update image crop data for a card
       * Does NOT add to history (crop changes are numerous)
       */
      setImageCropData: (cardId, cropData) => {
        set((state) => ({
          imageCropData: {
            ...state.imageCropData,
            [cardId]: cropData,
          },
        }));
      },
      
      /**
       * Reset global configuration to defaults
       */
      resetGlobalConfig: () => {
        const state = get();
        const newState: DesignState = {
          ...state.history.present,
          globalDesignConfig: DEFAULT_DESIGN_CONFIG,
        };
        
        set({
          globalDesignConfig: DEFAULT_DESIGN_CONFIG,
          history: {
            past: [...state.history.past.slice(-MAX_HISTORY + 1), state.history.present],
            present: newState,
            future: [],
          },
        });
      },
      
      /**
       * Reset card-specific configuration (removes overrides)
       */
      resetCardConfig: (cardId) => {
        const state = get();
        const newConfigs = { ...state.cardDesignConfigs };
        delete newConfigs[cardId];
        
        const newState: DesignState = {
          ...state.history.present,
          cardDesignConfigs: newConfigs,
        };
        
        set({
          cardDesignConfigs: newConfigs,
          history: {
            past: [...state.history.past.slice(-MAX_HISTORY + 1), state.history.present],
            present: newState,
            future: [],
          },
        });
      },
      
      /**
       * Undo last action
       * Moves current state to future, restores previous state from past
       */
      undo: () => {
        const state = get();
        if (state.history.past.length === 0) return;
        
        const previous = state.history.past[state.history.past.length - 1];
        const newPast = state.history.past.slice(0, -1);
        
        set({
          globalDesignConfig: previous.globalDesignConfig,
          cardDesignConfigs: previous.cardDesignConfigs,
          imageCropData: previous.imageCropData,
          history: {
            past: newPast,
            present: previous,
            future: [state.history.present, ...state.history.future],
          },
        });
      },
      
      /**
       * Redo last undone action
       * Moves current state to past, restores next state from future
       */
      redo: () => {
        const state = get();
        if (state.history.future.length === 0) return;
        
        const next = state.history.future[0];
        const newFuture = state.history.future.slice(1);
        
        set({
          globalDesignConfig: next.globalDesignConfig,
          cardDesignConfigs: next.cardDesignConfigs,
          imageCropData: next.imageCropData,
          history: {
            past: [...state.history.past, state.history.present],
            present: next,
            future: newFuture,
          },
        });
      },
      
      /**
       * Check if undo is available
       */
      canUndo: () => {
        return get().history.past.length > 0;
      },
      
      /**
       * Check if redo is available
       */
      canRedo: () => {
        return get().history.future.length > 0;
      },
      
      /**
       * Clear history
       * Called after saving to prevent stale state
       */
      clearHistory: () => {
        const state = get();
        set({
          history: {
            past: [],
            present: state.history.present,
            future: [],
          },
        });
      },
      
      /**
       * Get effective configuration for a card
       * Merges global defaults with card-specific overrides
       */
      getEffectiveConfig: (cardId) => {
        const state = get();
        const cardOverrides = state.cardDesignConfigs[cardId] || {};
        return {
          ...state.globalDesignConfig,
          ...cardOverrides,
        };
      },
    }),
    {
      name: 'design-storage',
      storage: storageConfig,
      partialize: (state) => ({
        globalDesignConfig: state.globalDesignConfig,
        cardDesignConfigs: state.cardDesignConfigs,
        imageCropData: state.imageCropData,
      }),
    }
  )
);
