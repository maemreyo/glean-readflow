/**
 * BorderRadiusPicker component for adjusting corner radius
 * @module components/design/BorderRadiusPicker
 */

'use client';

import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

export interface BorderRadiusPickerProps {
  /** Label for the border radius picker */
  label?: string;
  /** Current border radius value in pixels */
  value: number;
  /** Callback when border radius changes */
  onChange: (value: number) => void;
  /** Minimum border radius */
  min?: number;
  /** Maximum border radius */
  max?: number;
  /** Step increment */
  step?: number;
  /** Unique ID for accessibility */
  id?: string;
}

/**
 * BorderRadiusPicker component for adjusting corner radius
 * Provides a slider control with live value display
 */
export function BorderRadiusPicker({ 
  label = 'Border Radius',
  value, 
  onChange,
  min = 0,
  max = 24,
  step = 1,
  id = 'border-radius'
}: BorderRadiusPickerProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-medium flex items-center justify-between">
        <span>{label}</span>
        <span className="text-xs text-muted-foreground font-normal">
          {value}px
        </span>
      </Label>
      <Slider
        id={id}
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([newValue]) => onChange(newValue)}
        className="w-full"
        aria-label={`${label} in pixels`}
      />
      <div className="flex justify-between text-xs text-muted-foreground px-1">
        <span>{min}px</span>
        <span>{max}px</span>
      </div>
    </div>
  );
}
