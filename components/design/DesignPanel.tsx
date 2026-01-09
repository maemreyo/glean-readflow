/**
 * DesignPanel component - Main design controls panel
 * Integrates all design customization controls
 * @module components/design/DesignPanel
 */

'use client';

import { useDesignStore } from '@/lib/stores/design/store';
import { ColorPicker } from './ColorPicker';
import { FontPicker } from './FontPicker';
import { BorderRadiusPicker } from './BorderRadiusPicker';
import { DecorationsToggle } from './DecorationsToggle';
import { LAYOUT_TEMPLATES } from '@/lib/stores/design/layout-templates';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';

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
    getEffectiveConfig 
  } = useDesignStore();
  
  // Get effective config (global + card overrides)
  const config = cardId 
    ? getEffectiveConfig(cardId)
    : globalDesignConfig;
  
  /**
   * Update configuration (handles both global and card-specific)
   */
  const updateConfig = (updates: Partial<typeof config>) => {
    if (cardId) {
      setCardConfig(cardId, updates);
    } else {
      setGlobalConfig(updates);
    }
  };
  
  /**
   * Reset to defaults
   */
  const handleReset = () => {
    if (cardId) {
      // Reset card-specific config (removes overrides)
      // This will fall back to global defaults
      const { resetCardConfig } = useDesignStore.getState();
      resetCardConfig(cardId);
    } else {
      // Reset global config
      resetGlobalConfig();
    }
  };

  return (
    <div className="space-y-6 p-4">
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
          onClick={handleReset}
          className="gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </Button>
      </div>
      
      {/* Colors Section */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Colors
        </h3>
        <div className="grid grid-cols-1 gap-4">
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
      </div>
      
      {/* Typography Section */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Typography
        </h3>
        <div className="space-y-4">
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
      </div>
      
      {/* Layout Section */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Layout
        </h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="layout-template" className="text-sm font-medium">
              Template
            </label>
            <Select
              value={config.layout}
              onValueChange={(value) => updateConfig({ layout: value as typeof config.layout })}
            >
              <SelectTrigger id="layout-template">
                <SelectValue placeholder="Select a layout" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(LAYOUT_TEMPLATES).map(([key, template]) => (
                  <SelectItem key={key} value={key}>
                    <div className="flex flex-col">
                      <span className="font-medium">{template.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {template.description}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      
      {/* Styling Section */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Styling
        </h3>
        <div className="space-y-4">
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
      </div>
    </div>
  );
}
