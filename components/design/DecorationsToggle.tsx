/**
 * DecorationsToggle component for showing/hiding decorative elements
 * @module components/design/DecorationsToggle
 */

'use client';

import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

export interface DecorationsToggleProps {
  /** Label for the toggle */
  label?: string;
  /** Current checked state */
  checked: boolean;
  /** Callback when toggle changes */
  onChange: (checked: boolean) => void;
  /** Unique ID for accessibility */
  id?: string;
  /** Optional description */
  description?: string;
}

/**
 * DecorationsToggle component for showing/hiding decorative elements
 * Provides a switch control with optional description
 */
export function DecorationsToggle({ 
  label = 'Show Decorations',
  checked, 
  onChange,
  id = 'show-decor',
  description
}: DecorationsToggleProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id} className="text-sm font-medium cursor-pointer">
          {label}
        </Label>
        <Switch
          id={id}
          checked={checked}
          onCheckedChange={onChange}
          aria-label={label}
        />
      </div>
      {description && (
        <p className="text-xs text-muted-foreground pl-1">
          {description}
        </p>
      )}
    </div>
  );
}
