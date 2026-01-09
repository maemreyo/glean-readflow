/**
 * FilterPicker component
 * Displays Instagram-like photo filter options with preview thumbnails
 * @module components/design/FilterPicker
 */

'use client';

import React from 'react';
import { Label } from '@/components/ui/label';
import type { FilterName } from '@/lib/stores/design/types';
import { FILTER_PRESETS } from '@/lib/stores/design/filter-presets';
import { useDesignStore } from '@/lib/stores/design/store';

export interface FilterPickerProps {
  /** Optional card ID for per-card filter selection */
  cardId?: string;
}

/**
 * FilterPicker component for selecting photo filters
 * Displays filter options as selectable cards with preview thumbnails
 */
export function FilterPicker({ cardId }: FilterPickerProps) {
  const { globalDesignConfig, setGlobalConfig, setCardConfig, getEffectiveConfig } = useDesignStore();
  
  const currentFilter = cardId 
    ? getEffectiveConfig(cardId).filter
    : globalDesignConfig.filter;

  /**
   * Handle filter selection
   */
  const handleFilterChange = (filter: FilterName) => {
    if (cardId) {
      setCardConfig(cardId, { filter });
    } else {
      setGlobalConfig({ filter });
    }
  };

  /**
   * Sample image for filter preview - gradient pattern
   */
  const SamplePreview = ({ filter }: { filter: string }) => (
    <div className="relative w-full h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded overflow-hidden">
      <div 
        className="absolute inset-0"
        style={{ 
          filter: filter === 'none' ? undefined : filter,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}
      >
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-8 h-8 rounded-full bg-white/30 backdrop-blur-sm" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      <Label>Photo Filter</Label>
      <div className="grid grid-cols-4 gap-2">
        {Object.values(FILTER_PRESETS).map((preset) => (
          <button
            key={preset.name}
            type="button"
            onClick={() => handleFilterChange(preset.name)}
            className={`p-2 rounded-lg border-2 transition-all text-left ${
              currentFilter === preset.name
                ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                : 'border-border hover:border-primary/50 hover:bg-muted/50'
            }`}
          >
            <div className="space-y-2">
              <SamplePreview filter={preset.filter} />
              <div className="text-center">
                <p className="text-xs font-medium leading-tight">
                  {preset.label}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Choose a filter to apply to your image
      </p>
    </div>
  );
}
