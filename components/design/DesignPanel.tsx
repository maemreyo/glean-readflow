/**
 * DesignPanel component - Main design controls panel
 * Integrates all design customization controls
 * @module components/design/DesignPanel
 */

'use client';

import { useCallback, useState } from 'react';
import { useDesignStore } from '@/lib/stores/design/store';
import { ColorPicker } from './ColorPicker';
import { FontPicker } from './FontPicker';
import { BorderRadiusPicker } from './BorderRadiusPicker';
import { DecorationsToggle } from './DecorationsToggle';
import { LayoutPicker } from './LayoutPicker';
import { FilterPicker } from './FilterPicker';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export interface DesignPanelProps {
  /** Optional card ID for per-card configuration */
  cardId?: string;
}

/**
 * DesignPanel component for customizing card appearance
 * Provides comprehensive design controls including:
 * - Colors (theme & accent)
 * - Typography (heading & body fonts)
 * - Border radius
 * - Layout templates
 * - Decorations toggle
 * - Reset to defaults
 */
export function DesignPanel({ cardId }: DesignPanelProps) {
  const {
    globalDesignConfig,
    setGlobalConfig,
    setCardConfig,
    resetGlobalConfig,
    getEffectiveConfig,
    resetCardConfig,
  } = useDesignStore();
  
  // Get effective config (global + card overrides)
  const config = cardId
    ? getEffectiveConfig(cardId)
    : globalDesignConfig;
  
  /**
   * Update configuration (handles both global and card-specific)
   * Shows toast notification for significant changes
   */
  const updateConfig = useCallback((updates: Partial<typeof config>) => {
    if (cardId) {
      setCardConfig(cardId, updates);
    } else {
      setGlobalConfig(updates);
    }
    
    // Show toast for layout changes (significant change)
    if (updates.layout) {
      toast.success('Layout changed successfully', {
        id: 'layout-changed',
        duration: 2000,
      });
    }
  }, [cardId, setCardConfig, setGlobalConfig]);
  
  const [showResetDialog, setShowResetDialog] = useState(false);

  /**
   * Reset to defaults with confirmation
   */
  const handleReset = useCallback(() => {
    if (cardId) {
      // Reset card-specific config (removes overrides)
      resetCardConfig(cardId);
    } else {
      // Reset global config
      resetGlobalConfig();
    }
    
    setShowResetDialog(false);
    
    toast.success('Reset to default settings', {
      id: 'reset-success',
      duration: 2000,
    });
  }, [cardId, resetCardConfig, resetGlobalConfig]);

  return (
    <div className="space-y-6 p-4" role="region" aria-label="Design settings panel">
      {/* Header */}
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-lg font-semibold">Design</h2>
          <p className="text-xs text-muted-foreground">
            Customize your card appearance
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowResetDialog(true)}
          className="gap-2"
          aria-label="Reset to default settings"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset
        </Button>
      </div>

      {/* Reset Confirmation Dialog */}
      <Dialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset to defaults?</DialogTitle>
            <DialogDescription>
              {cardId
                ? 'This will reset this card\'s design settings to use the global defaults. Any custom settings for this card will be lost.'
                : 'This will reset all global design settings to their default values. This will affect all cards that don\'t have custom overrides.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowResetDialog(false)}>
              Cancel
            </Button>
            <Button variant="default" onClick={handleReset}>
              Reset to Defaults
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Colors Section */}
      <section aria-labelledby="colors-heading">
        <h3 id="colors-heading" className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Colors
        </h3>
        <div className="grid grid-cols-1 gap-4 mt-4">
          <ColorPicker
            label="Theme Color"
            color={config.themeColor}
            onChange={(color) => updateConfig({ themeColor: color })}
          />
          <ColorPicker
            label="Accent Color"
            color={config.accentColor}
            onChange={(color) => updateConfig({ accentColor: color })}
          />
        </div>
      </section>
      
      {/* Typography Section */}
      <section aria-labelledby="typography-heading">
        <h3 id="typography-heading" className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Typography
        </h3>
        <div className="space-y-4 mt-4">
          <FontPicker
            label="Heading Font"
            value={config.fontHeading}
            onChange={(font) => updateConfig({ fontHeading: font })}
          />
          <FontPicker
            label="Body Font"
            value={config.fontBody}
            onChange={(font) => updateConfig({ fontBody: font })}
          />
        </div>
      </section>
      
      {/* Layout Section */}
      <section aria-labelledby="layout-heading">
        <h3 id="layout-heading" className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Layout
        </h3>
        <div className="mt-4">
          <LayoutPicker cardId={cardId} />
        </div>
      </section>
      
      {/* Styling Section */}
      <section aria-labelledby="styling-heading">
        <h3 id="styling-heading" className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Styling
        </h3>
        <div className="space-y-4 mt-4">
          <BorderRadiusPicker
            value={config.borderRadius}
            onChange={(value) => updateConfig({ borderRadius: value })}
          />
          <DecorationsToggle
            checked={config.showDecor}
            onChange={(checked) => updateConfig({ showDecor: checked })}
            description="Show decorative elements on the card"
          />
        </div>
      </section>
      
      {/* Filters Section */}
      <section aria-labelledby="filters-heading">
        <h3 id="filters-heading" className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Photo Filters
        </h3>
        <div className="mt-4">
          <FilterPicker cardId={cardId} />
        </div>
      </section>
    </div>
  );
}
