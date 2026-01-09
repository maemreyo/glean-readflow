/**
 * ColorPicker component using react-colorful
 * @module components/design/ColorPicker
 */

'use client';

import { HexColorPicker } from 'react-colorful';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export interface ColorPickerProps {
  /** Label for the color picker */
  label: string;
  /** Current color value in hex format */
  color: string;
  /** Callback when color changes */
  onChange: (color: string) => void;
  /** Unique ID for accessibility */
  id?: string;
}

/**
 * ColorPicker component for selecting theme colors
 * Provides a visual color picker and hex input field
 */
export function ColorPicker({ label, color, onChange, id }: ColorPickerProps) {
  const inputId = id || `color-${label.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Visual color picker */}
          <HexColorPicker
            color={color}
            onChange={onChange}
            className="w-full h-32 rounded-lg cursor-pointer"
            style={{ touchAction: 'none' }}
          />
          
          {/* Hex input field */}
          <div className="flex items-center gap-2">
            <Label htmlFor={inputId} className="text-xs text-muted-foreground min-w-[45px]">
              Value:
            </Label>
            <div className="relative flex-1">
              <div 
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 rounded border border-border"
                style={{ backgroundColor: color }}
              />
              <input
                id={inputId}
                type="text"
                value={color}
                onChange={(e) => onChange(e.target.value)}
                className="w-full pl-10 pr-2 py-1.5 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="#000000"
                maxLength={7}
                aria-label={`${label} hex value`}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
