/**
 * LayoutPicker component
 * Displays template selection buttons with thumbnails
 * @module components/design/LayoutPicker
 */

'use client';

import React from 'react';
import { Label } from '@/components/ui/label';
import type { LayoutTemplate } from '@/lib/stores/design/types';
import { useDesignStore } from '@/lib/stores/design/store';

interface LayoutOption {
  id: LayoutTemplate;
  name: string;
  description: string;
  icon: string;
}

const layoutOptions: LayoutOption[] = [
  {
    id: 'magazine',
    name: 'Magazine',
    description: 'Top image with text below',
    icon: '📰',
  },
  {
    id: 'flashcard',
    name: 'Flashcard',
    description: 'Centered text, optional background',
    icon: '📇',
  },
  {
    id: 'instagram-story',
    name: 'Instagram Story',
    description: 'Full-bleed background with overlay',
    icon: '📱',
  },
  {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Clean design, no image',
    icon: '✨',
  },
];

export interface LayoutPickerProps {
  /** Optional card ID for per-card layout */
  cardId?: string;
}

/**
 * LayoutPicker component for selecting layout templates
 * Displays template options as selectable cards
 */
export function LayoutPicker({ cardId }: LayoutPickerProps) {
  const { globalDesignConfig, setGlobalConfig, setCardConfig, getEffectiveConfig } = useDesignStore();
  
  const currentLayout = cardId ? getEffectiveConfig(cardId).layout : globalDesignConfig.layout;

  /**
   * Handle layout selection
   */
  const handleLayoutChange = (layout: LayoutTemplate) => {
    if (cardId) {
      setCardConfig(cardId, { layout });
    } else {
      setGlobalConfig({ layout });
    }
  };

  return (
    <div className="space-y-3">
      <Label htmlFor="layout-grid" className="text-sm font-medium">
        Layout Template
      </Label>
      <div
        id="layout-grid"
        className="grid grid-cols-2 gap-3"
        role="listbox"
        aria-label="Layout templates"
      >
        {layoutOptions.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => handleLayoutChange(option.id)}
            role="option"
            aria-selected={currentLayout === option.id}
            aria-label={`Select ${option.name} layout: ${option.description}`}
            className={`
              p-4 rounded-lg border-2 transition-all text-left focus:outline-none focus:ring-2 focus:ring-ring
              ${
                currentLayout === option.id
                  ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                  : 'border-border hover:border-primary/50 hover:bg-muted/50'
              }
            `}
          >
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl" aria-hidden="true">{option.icon}</span>
              <span className="font-semibold">{option.name}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {option.description}
            </p>
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground" id="layout-description">
        Choose a layout template. Your colors, fonts, and filters will be preserved.
      </p>
    </div>
  );
}
