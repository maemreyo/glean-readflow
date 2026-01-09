/**
 * ColorPicker component using react-colorful
 * @module components/design/ColorPicker
 */

'use client';

import { useState, useCallback } from 'react';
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
 * Validate hex color format
 */
function isValidHex(hex: string): boolean {
  return /^#([0-9A-F]{3}){1,2}$/i.test(hex);
}

/**
 * Normalize hex color to 6-digit format
 */
function normalizeHex(hex: string): string {
  if (!hex.startsWith('#')) {
    hex = '#' + hex;
  }
  if (hex.length === 4) {
    return '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
  }
  return hex;
}

/**
 * ColorPicker component for selecting theme colors
 * Provides a visual color picker and hex input field with validation
 */
export function ColorPicker({ label, color, onChange, id }: ColorPickerProps) {
  const inputId = id || `color-${label.toLowerCase().replace(/\s+/g, '-')}`;
  const [inputValue, setInputValue] = useState(color);
  const [error, setError] = useState<string | null>(null);

  /**
   * Handle hex input change with validation
   */
  const handleInputChange = useCallback((value: string) => {
    setInputValue(value);
    
    if (value === '' || value === '#') {
      setError(null);
      return;
    }

    const normalized = normalizeHex(value);
    
    if (!isValidHex(normalized)) {
      setError('Invalid hex format. Use #RRGGBB or #RGB');
      return;
    }
    
    setError(null);
    onChange(normalized);
  }, [onChange]);

  /**
   * Handle color picker change
   */
  const handleColorChange = useCallback((newColor: string) => {
    setError(null);
    setInputValue(newColor);
    onChange(newColor);
  }, [onChange]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm" id={`${inputId}-title`}>{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Visual color picker */}
          <div role="application" aria-label={`${label} color picker`}>
            <HexColorPicker
              color={color}
              onChange={handleColorChange}
              className="w-full h-32 rounded-lg cursor-pointer"
              style={{ touchAction: 'none' }}
              aria-describedby={`${inputId}-description`}
            />
          </div>
          
          {/* Hex input field with validation */}
          <div className="flex items-center gap-2">
            <Label htmlFor={inputId} className="text-xs text-muted-foreground min-w-[45px]">
              Value:
            </Label>
            <div className="relative flex-1">
              <div
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 rounded border border-border"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
              <input
                id={inputId}
                type="text"
                value={inputValue}
                onChange={(e) => handleInputChange(e.target.value)}
                onBlur={() => setInputValue(color)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleInputChange(inputValue);
                  }
                }}
                className={`w-full pl-10 pr-2 py-1.5 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring ${
                  error ? 'border-destructive' : ''
                }`}
                placeholder="#000000"
                maxLength={7}
                aria-label={`${label} hex value`}
                aria-invalid={error !== null}
                aria-describedby={error ? `${inputId}-error` : `${inputId}-description`}
              />
            </div>
          </div>
          
          {/* Error message */}
          {error && (
            <p id={`${inputId}-error`} className="text-xs text-destructive" role="alert">
              {error}
            </p>
          )}
          
          {/* Helper text */}
          <p id={`${inputId}-description`} className="text-xs text-muted-foreground">
            Enter a hex color value (e.g., #3b82f6) or use the color picker
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
