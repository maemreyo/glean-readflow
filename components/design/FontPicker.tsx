/**
 * FontPicker component for selecting Google Fonts
 * @module components/design/FontPicker
 */

'use client';

import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { FontFamily } from '@/lib/stores/design/types';

export interface FontPickerProps {
  /** Label for the font picker */
  label: string;
  /** Current selected font */
  value: FontFamily;
  /** Callback when font changes */
  onChange: (font: FontFamily) => void;
  /** Unique ID for accessibility */
  id?: string;
}

/**
 * List of available fonts with their display names
 */
const FONTS: { value: FontFamily; label: string; className: string }[] = [
  { value: 'Playfair Display', label: 'Playfair Display', className: 'font-serif' },
  { value: 'Inter', label: 'Inter', className: 'font-sans' },
  { value: 'Roboto Slab', label: 'Roboto Slab', className: 'font-serif' },
  { value: 'Lato', label: 'Lato', className: 'font-sans' },
  { value: 'Montserrat', label: 'Montserrat', className: 'font-sans' },
  { value: 'Merriweather', label: 'Merriweather', className: 'font-serif' },
  { value: 'Open Sans', label: 'Open Sans', className: 'font-sans' },
];

/**
 * FontPicker component for selecting typography
 * Provides dropdown selection with font preview
 */
export function FontPicker({ label, value, onChange, id }: FontPickerProps) {
  const inputId = id || `font-${label.toLowerCase().replace(/\s+/g, '-')}`;

  const selectedFont = FONTS.find(f => f.value === value);

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId} className="text-sm font-medium">
        {label}
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={inputId} className="w-full">
          <SelectValue placeholder="Select a font">
            {selectedFont && (
              <span className={selectedFont.className}>
                {selectedFont.label}
              </span>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {FONTS.map((font) => (
            <SelectItem key={font.value} value={font.value} className={font.className}>
              {font.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
