/**
 * Custom localStorage storage wrapper with error handling
 * Handles quota exceeded errors, unavailable localStorage, and provides toast notifications
 * @module lib/stores/design/storage
 */

import { toast } from 'sonner';
import type { PersistStorage } from 'zustand/middleware';

/**
 * Create a debounced function that delays invoking func until after wait milliseconds
 * have elapsed since the last time the debounced function was invoked
 */
function debounce<T extends (...args: never[]) => void>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func(...args);
      timeoutId = null;
    }, delay);
  };
}

/**
 * Safe localStorage operations with error handling
 */
const safeStorage = {
  /**
   * Get item from localStorage with error handling and JSON parsing
   */
  getItem: (name: string): string | null => {
    try {
      if (typeof window === 'undefined') {
        return null;
      }
      const str = window.localStorage.getItem(name);
      return str;
    } catch (error) {
      // Silently fail on read errors - user can still use the app
      console.warn(`Failed to read from localStorage: ${error instanceof Error ? error.message : error}`);
      return null;
    }
  },

  /**
   * Set item in localStorage with error handling
   */
  setItem: (name: string, value: string): void => {
    try {
      if (typeof window === 'undefined') {
        return;
      }
      window.localStorage.setItem(name, value);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      
      // Check for quota exceeded error
      if (message.includes('QuotaExceededError') || message.includes('quota')) {
        toast.error(
          'Storage quota exceeded. Your design settings won\'t be saved. Please clear some browser data.',
          {
            duration: 5000,
            id: 'storage-quota-error',
          }
        );
      } else {
        // Generic storage error
        toast.error(
          'Failed to save design settings. Your changes may not persist.',
          {
            duration: 3000,
            id: 'storage-error',
          }
        );
      }
      
      console.warn(`Failed to write to localStorage: ${message}`);
    }
  },

  /**
   * Remove item from localStorage with error handling
   */
  removeItem: (name: string): void => {
    try {
      if (typeof window === 'undefined') {
        return;
      }
      window.localStorage.removeItem(name);
    } catch (error) {
      console.warn(`Failed to remove from localStorage: ${error instanceof Error ? error.message : error}`);
    }
  },
};

/**
 * Create debounced version of setItem (500ms delay)
 * Prevents excessive writes during rapid state changes
 */
const debouncedSetItem = debounce(
  (name: string, value: string) => safeStorage.setItem(name, value),
  500
);

/**
 * Zustand storage configuration with safe localStorage operations and debounced writes
 * Compatible with Zustand's persist middleware
 */
export const storageConfig: PersistStorage<unknown> = {
  getItem: (name: string) => {
    const str = safeStorage.getItem(name);
    if (!str) return null;
    try {
      return JSON.parse(str);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: unknown) => {
    debouncedSetItem(name, JSON.stringify(value));
  },
  removeItem: (name: string) => {
    safeStorage.removeItem(name);
  },
};
