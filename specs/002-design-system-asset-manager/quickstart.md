# Implementation Quickstart

**Feature**: Design System & Asset Manager  
**Date**: 2026-01-09  
**Status**: Phase 1 Complete

## Overview

This guide provides step-by-step instructions for implementing the Design System & Asset Manager feature. Follow these steps in order for a smooth implementation.

---

## Prerequisites

### 1. Install Dependencies

```bash
npm install react-colorful react-easy-crop
```

### 2. Verify Existing Dependencies

Ensure these are already installed (per project constitution):
- `react@^18.2.0`
- `next@^14.0.0`
- `zustand@^4.4.0`
- `tailwindcss@^3.0.0`
- `@radix-ui/*` (shadcn/ui components)

---

## Step 1: Create Type Definitions

Create the core types file:

```typescript
// lib/stores/design/types.ts

export type FontFamily = 
  | "Inter"
  | "Playfair Display"
  | "Roboto Slab"
  | "Lato"
  | "Montserrat"
  | "Merriweather"
  | "Open Sans";

export type LayoutTemplate =
  | "magazine"
  | "flashcard"
  | "instagram-story"
  | "minimalist";

export type FilterName =
  | "none"
  | "bw"
  | "vintage"
  | "dramatic"
  | "cinema"
  | "fade"
  | "dreamy";

export interface DesignConfig {
  themeColor: string;
  accentColor: string;
  fontHeading: FontFamily;
  fontBody: FontFamily;
  layout: LayoutTemplate;
  borderRadius: number;
  showDecor: boolean;
}

export interface ImageCropData {
  x: number;
  y: number;
  width: number;
  height: number;
  zoom: number;
  imageUrl: string;
  aspectRatio: number;
}

export const DEFAULT_DESIGN_CONFIG: DesignConfig = {
  themeColor: "#3b82f6",
  accentColor: "#10b981",
  fontHeading: "Playfair Display",
  fontBody: "Lato",
  layout: "magazine",
  borderRadius: 12,
  showDecor: true,
};
```

---

## Step 2: Create Filter Presets

```typescript
// lib/stores/design/filter-presets.ts

import type { FilterName } from "./types";

export interface FilterPreset {
  name: FilterName;
  label: string;
  filter: string;
}

export const FILTER_PRESETS: Record<FilterName, FilterPreset> = {
  none: {
    name: "none",
    label: "No Filter",
    filter: "none",
  },
  bw: {
    name: "bw",
    label: "Black & White",
    filter: "grayscale(100%)",
  },
  vintage: {
    name: "vintage",
    label: "Vintage",
    filter: "sepia(40%) contrast(90%) brightness(110%)",
  },
  dramatic: {
    name: "dramatic",
    label: "Dramatic",
    filter: "contrast(130%) saturate(120%)",
  },
  cinema: {
    name: "cinema",
    label: "Cinema",
    filter: "contrast(110%) brightness(95%) saturate(85%)",
  },
  fade: {
    name: "fade",
    label: "Fade",
    filter: "brightness(110%) saturate(70%) contrast(90%)",
  },
  dreamy: {
    name: "dreamy",
    label: "Dreamy",
    filter: "brightness(105%) contrast(90%) blur(0.5px)",
  },
};
```

---

## Step 3: Create Zustand Store with Undo/Redo

```typescript
// lib/stores/design/store.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DesignConfig, ImageCropData } from './types';
import { DEFAULT_DESIGN_CONFIG } from './types';

interface DesignState {
  globalDesignConfig: DesignConfig;
  cardDesignConfigs: Record<string, Partial<DesignConfig>>;
  imageCropData: Record<string, ImageCropData>;
}

interface DesignStore extends DesignState {
  // History state
  history: {
    past: DesignState[];
    present: DesignState;
    future: DesignState[];
  };
  
  // Actions
  setGlobalConfig: (config: Partial<DesignConfig>) => void;
  setCardConfig: (cardId: string, config: Partial<DesignConfig>) => void;
  setImageCropData: (cardId: string, cropData: ImageCropData) => void;
  resetGlobalConfig: () => void;
  resetCardConfig: (cardId: string) => void;
  
  // Undo/Redo
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  clearHistory: () => void;
  
  // Computed
  getEffectiveConfig: (cardId: string) => DesignConfig;
}

const MAX_HISTORY = 50;

export const useDesignStore = create<DesignStore>()(
  persist(
    (set, get) => ({
      // Initial state
      globalDesignConfig: DEFAULT_DESIGN_CONFIG,
      cardDesignConfigs: {},
      imageCropData: {},
      
      history: {
        past: [],
        present: {
          globalDesignConfig: DEFAULT_DESIGN_CONFIG,
          cardDesignConfigs: {},
          imageCropData: {},
        },
        future: [],
      },
      
      // Actions
      setGlobalConfig: (config) => {
        const state = get();
        const newConfig = { ...state.globalDesignConfig, ...config };
        
        // Add to history
        const newState = {
          ...state.present,
          globalDesignConfig: newConfig,
        };
        
        set({
          globalDesignConfig: newConfig,
          history: {
            past: [...state.history.past.slice(-MAX_HISTORY + 1), state.present],
            present: newState,
            future: [],
          },
        });
      },
      
      setCardConfig: (cardId, config) => {
        const state = get();
        const cardConfigs = {
          ...state.cardDesignConfigs,
          [cardId]: {
            ...(state.cardDesignConfigs[cardId] || {}),
            ...config,
          },
        };
        
        const newState = {
          ...state.present,
          cardDesignConfigs: cardConfigs,
        };
        
        set({
          cardDesignConfigs: cardConfigs,
          history: {
            past: [...state.history.past.slice(-MAX_HISTORY + 1), state.present],
            present: newState,
            future: [],
          },
        });
      },
      
      setImageCropData: (cardId, cropData) => {
        set((state) => ({
          imageCropData: {
            ...state.imageCropData,
            [cardId]: cropData,
          },
        }));
      },
      
      resetGlobalConfig: () => {
        set({ globalDesignConfig: DEFAULT_DESIGN_CONFIG });
      },
      
      resetCardConfig: (cardId) => {
        set((state) => {
          const newConfigs = { ...state.cardDesignConfigs };
          delete newConfigs[cardId];
          return { cardDesignConfigs: newConfigs };
        });
      },
      
      // Undo/Redo
      undo: () => {
        const state = get();
        if (state.history.past.length === 0) return;
        
        const previous = state.history.past[state.history.past.length - 1];
        const newPast = state.history.past.slice(0, -1);
        
        set({
          globalDesignConfig: previous.globalDesignConfig,
          cardDesignConfigs: previous.cardDesignConfigs,
          imageCropData: previous.imageCropData,
          history: {
            past: newPast,
            present: previous,
            future: [state.present, ...state.history.future],
          },
        });
      },
      
      redo: () => {
        const state = get();
        if (state.history.future.length === 0) return;
        
        const next = state.history.future[0];
        const newFuture = state.history.future.slice(1);
        
        set({
          globalDesignConfig: next.globalDesignConfig,
          cardDesignConfigs: next.cardDesignConfigs,
          imageCropData: next.imageCropData,
          history: {
            past: [...state.history.past, state.present],
            present: next,
            future: newFuture,
          },
        });
      },
      
      canUndo: () => {
        return get().history.past.length > 0;
      },
      
      canRedo: () => {
        return get().history.future.length > 0;
      },
      
      clearHistory: () => {
        const state = get();
        set({
          history: {
            past: [],
            present: state.present,
            future: [],
          },
        });
      },
      
      getEffectiveConfig: (cardId) => {
        const state = get();
        const cardOverrides = state.cardDesignConfigs[cardId] || {};
        return {
          ...state.globalDesignConfig,
          ...cardOverrides,
        };
      },
    }),
    {
      name: 'design-storage',
      partialize: (state) => ({
        globalDesignConfig: state.globalDesignConfig,
        cardDesignConfigs: state.cardDesignConfigs,
        imageCropData: state.imageCropData,
      }),
    }
  )
);
```

---

## Step 4: Create Color Picker Component

```typescript
// components/design/ColorPicker.tsx

'use client';

import { HexColorPicker } from 'react-colorful';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ColorPickerProps {
  label: string;
  color: string;
  onChange: (color: string) => void;
}

export function ColorPicker({ label, color, onChange }: ColorPickerProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <HexColorPicker
            color={color}
            onChange={onChange}
            className="w-full h-32 rounded-lg"
          />
          <div className="flex items-center gap-2">
            <Label htmlFor={`color-${label}`} className="text-xs text-muted-foreground">
              Value:
            </Label>
            <input
              id={`color-${label}`}
              type="text"
              value={color}
              onChange={(e) => onChange(e.target.value)}
              className="flex-1 px-2 py-1 text-sm border rounded"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
```

---

## Step 5: Create Image Cropper Component

```typescript
// components/design/ImageCropper.tsx

'use client';

import { useState } from 'react';
import Cropper from 'react-easy-crop';
import type { ImageCropData } from '@/lib/stores/design/types';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface ImageCropperProps {
  imageUrl: string;
  initialCropData?: ImageCropData;
  onSave: (cropData: ImageCropData) => void;
  onCancel: () => void;
  aspectRatio?: number;
}

export function ImageCropper({
  imageUrl,
  initialCropData,
  onSave,
  onCancel,
  aspectRatio = 16 / 9,
}: ImageCropperProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(initialCropData?.zoom || 1);
  const [croppedArea, setCroppedArea] = useState<any>(null);

  const handleSave = () => {
    if (!croppedArea) return;
    
    const cropData: ImageCropData = {
      x: croppedArea.x,
      y: croppedArea.y,
      width: croppedArea.width,
      height: croppedArea.height,
      zoom,
      imageUrl,
      aspectRatio,
    };
    
    onSave(cropData);
  };

  return (
    <div className="space-y-4">
      <div className="relative w-full h-[400px] bg-muted rounded-lg overflow-hidden">
        <Cropper
          image={imageUrl}
          crop={crop}
          zoom={zoom}
          aspect={aspectRatio}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, croppedAreaPixels) => {
            setCroppedArea(croppedAreaPixels);
          }}
          cropShape="rect"
          showGrid={false}
          style={{
            containerStyle: {
              width: '100%',
              height: '100%',
            },
          }}
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="zoom">Zoom: {Math.round(zoom * 100)}%</Label>
        <input
          id="zoom"
          type="range"
          min={1}
          max={3}
          step={0.1}
          value={zoom}
          onChange={(e) => setZoom(parseFloat(e.target.value))}
          className="w-full"
        />
      </div>
      
      <div className="flex gap-2">
        <Button onClick={handleSave} disabled={!croppedArea}>
          Apply Crop
        </Button>
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
```

---

## Step 6: Create Layout Template Components

```typescript
// components/design/templates/MagazineTemplate.tsx

'use client';

import type { DesignConfig, ImageCropData } from '@/lib/stores/design/types';
import { FILTER_PRESETS } from '@/lib/stores/design/filter-presets';

interface MagazineTemplateProps {
  title: string;
  content: string;
  imageUrl?: string;
  imageCropData?: ImageCropData;
  filterPreset?: string;
  designConfig: DesignConfig;
}

export function MagazineTemplate({
  title,
  content,
  imageUrl,
  imageCropData,
  filterPreset = 'none',
  designConfig,
}: MagazineTemplateProps) {
  const filter = FILTER_PRESETS[filterPreset as keyof typeof FILTER_PRESETS]?.filter || 'none';
  
  return (
    <div
      className="magazine-template"
      style={{
        fontFamily: designConfig.fontBody,
        borderRadius: `${designConfig.borderRadius}px`,
      }}
    >
      {imageUrl && (
        <div
          className="w-full aspect-video overflow-hidden"
          style={{
            borderRadius: `${designConfig.borderRadius}px`,
          }}
        >
          <img
            src={imageUrl}
            alt=""
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: imageCropData
                ? `${imageCropData.x}% ${imageCropData.y}%`
                : 'center',
              transform: imageCropData ? `scale(${imageCropData.zoom})` : undefined,
              filter,
            }}
          />
        </div>
      )}
      
      <div className="p-6 space-y-4">
        <h1
          className="text-3xl font-bold"
          style={{
            fontFamily: designConfig.fontHeading,
            color: designConfig.themeColor,
          }}
        >
          {title}
        </h1>
        <p
          className="text-lg leading-relaxed"
          style={{
            color: designConfig.accentColor,
          }}
        >
          {content}
        </p>
      </div>
      
      {designConfig.showDecor && (
        <div className="absolute top-4 right-4 w-8 h-8 rounded-full opacity-50"
             style={{ backgroundColor: designConfig.accentColor }}
        />
      )}
    </div>
  );
}
```

Create similar components for `FlashcardTemplate`, `InstagramStoryTemplate`, and `MinimalistTemplate`.

---

## Step 7: Create Template Renderer

```typescript
// components/design/TemplateRenderer.tsx

'use client';

import type { DesignConfig, ImageCropData } from '@/lib/stores/design/types';
import { MagazineTemplate } from './templates/MagazineTemplate';
import { FlashcardTemplate } from './templates/FlashcardTemplate';
import { InstagramStoryTemplate } from './templates/InstagramStoryTemplate';
import { MinimalistTemplate } from './templates/MinimalistTemplate';

interface TemplateRendererProps {
  title: string;
  content: string;
  imageUrl?: string;
  imageCropData?: ImageCropData;
  filterPreset?: string;
  designConfig: DesignConfig;
}

export function TemplateRenderer(props: TemplateRendererProps) {
  switch (props.designConfig.layout) {
    case 'magazine':
      return <MagazineTemplate {...props} />;
    case 'flashcard':
      return <FlashcardTemplate {...props} />;
    case 'instagram-story':
      return <InstagramStoryTemplate {...props} />;
    case 'minimalist':
      return <MinimalistTemplate {...props} />;
    default:
      return <MagazineTemplate {...props} />;
  }
}
```

---

## Step 8: Create Design Panel Component

```typescript
// components/design/DesignPanel.tsx

'use client';

import { useDesignStore } from '@/lib/stores/design/store';
import { ColorPicker } from './ColorPicker';
import { LAYOUT_TEMPLATES } from '@/lib/stores/design/layout-templates';
import { FILTER_PRESETS } from '@/lib/stores/design/filter-presets';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

interface DesignPanelProps {
  cardId?: string;
}

export function DesignPanel({ cardId }: DesignPanelProps) {
  const { globalDesignConfig, setGlobalConfig, setCardConfig } = useDesignStore();
  
  const config = cardId
    ? useDesignStore.getState().getEffectiveConfig(cardId)
    : globalDesignConfig;
  
  const updateConfig = (updates: Partial<typeof config>) => {
    if (cardId) {
      setCardConfig(cardId, updates);
    } else {
      setGlobalConfig(updates);
    }
  };

  return (
    <div className="space-y-6 p-4">
      <h2 className="text-lg font-semibold">Design</h2>
      
      {/* Colors */}
      <div className="space-y-4">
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
      
      {/* Fonts */}
      <div className="space-y-2">
        <Label htmlFor="font-heading">Heading Font</Label>
        <Select
          value={config.fontHeading}
          onValueChange={(value) => updateConfig({ fontHeading: value as any })}
        >
          <SelectTrigger id="font-heading">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Playfair Display">Playfair Display</SelectItem>
            <SelectItem value="Inter">Inter</SelectItem>
            <SelectItem value="Roboto Slab">Roboto Slab</SelectItem>
            <SelectItem value="Lato">Lato</SelectItem>
            <SelectItem value="Montserrat">Montserrat</SelectItem>
            <SelectItem value="Merriweather">Merriweather</SelectItem>
            <SelectItem value="Open Sans">Open Sans</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {/* Border Radius */}
      <div className="space-y-2">
        <Label htmlFor="border-radius">Border Radius: {config.borderRadius}px</Label>
        <Slider
          id="border-radius"
          min={0}
          max={24}
          step={1}
          value={[config.borderRadius]}
          onValueChange={([value]) => updateConfig({ borderRadius: value })}
        />
      </div>
      
      {/* Layout */}
      <div className="space-y-2">
        <Label htmlFor="layout">Layout</Label>
        <Select
          value={config.layout}
          onValueChange={(value) => updateConfig({ layout: value as any })}
        >
          <SelectTrigger id="layout">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(LAYOUT_TEMPLATES).map(([key, template]) => (
              <SelectItem key={key} value={key}>
                {template.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      {/* Decorations */}
      <div className="flex items-center justify-between">
        <Label htmlFor="show-decor">Show Decorations</Label>
        <Switch
          id="show-decor"
          checked={config.showDecor}
          onCheckedChange={(checked) => updateConfig({ showDecor: checked })}
        />
      </div>
    </div>
  );
}
```

---

## Step 9: Add Keyboard Shortcuts for Undo/Redo

```typescript
// app/studio/page.tsx

'use client';

import { useEffect } from 'react';
import { useDesignStore } from '@/lib/stores/design/store';

export default function StudioPage() {
  const { undo, redo, canUndo, canRedo } = useDesignStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Undo: Ctrl+Z or Cmd+Z
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo()) {
          undo();
        }
      }
      
      // Redo: Ctrl+Shift+Z or Cmd+Shift+Z
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
        e.preventDefault();
        if (canRedo()) {
          redo();
        }
      }
      
      // Redo: Ctrl+Y or Cmd+Y
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        if (canRedo()) {
          redo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, canUndo, canRedo]);

  // Rest of your component...
}
```

---

## Step 10: Add Google Fonts

```typescript
// app/layout.tsx

import { Inter, Playfair_Display, Roboto_Slab, Lato, Montserrat, Merriweather, Open_Sans } from 'next/font/google';

const fonts = {
  inter: Inter({ subsets: ['latin'], variable: '--font-inter' }),
  playfair: Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' }),
  robotoSlab: Roboto_Slab({ subsets: ['latin'], variable: '--font-roboto-slab' }),
  lato: Lato({ subsets: ['latin'], variable: '--font-lato', weight: ['400', '700'] }),
  montserrat: Montserrat({ subsets: ['latin'], variable: '--font-montserrat' }),
  merriweather: Merriweather({ subsets: ['latin'], variable: '--font-merriweather' }),
  openSans: Open_Sans({ subsets: ['latin'], variable: '--font-open-sans' }),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={`${fonts.inter.variable} ${fonts.playfair.variable} ${fonts.robotoSlab.variable} ${fonts.lato.variable} ${fonts.montserrat.variable} ${fonts.merriweather.variable} ${fonts.openSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

---

## Testing Checklist

### Unit Tests
- [ ] DesignConfig state management
- [ ] Undo/redo functionality
- [ ] localStorage persistence
- [ ] Filter preset applications
- [ ] Template switching preserves settings

### Component Tests
- [ ] ColorPicker updates state
- [ ] ImageCropper pan/zoom works
- [ ] TemplateSelector switches layouts
- [ ] FilterPicker applies filters
- [ ] DesignPanel controls work

### Integration Tests
- [ ] Complete card creation flow
- [ ] Settings persist across reloads
- [ ] Undo/redo with keyboard shortcuts
- [ ] Per-card config merges with global

### E2E Tests
- [ ] User creates card with custom theme
- [ ] User crops image and saves
- [ ] User switches templates (settings preserved)
- [ ] User applies filters
- [ ] User uses undo/redo

---

## Common Pitfalls

1. **Forgetting to merge configs**: Always use `getEffectiveConfig()` to merge global and card-specific configs
2. **Not clearing history**: Clear undo history when saving a card to prevent stale state
3. **Direct state mutation**: Always use Zustand actions, never mutate state directly
4. **Missing localStorage error handling**: Wrap localStorage calls in try/catch for private browsing
5. **Filter not applying**: Ensure filter string is applied to the `style.filter` property
6. **Font not loading**: Verify Google Fonts are loaded in layout.tsx using next/font
7. **Crop coordinates wrong**: Use percentage-based coordinates for responsive behavior

---

## Next Steps

After completing this quickstart:

1. ✅ All core components implemented
2. ✅ State management with undo/redo
3. ✅ localStorage persistence
4. ⏭️ Add comprehensive tests
5. ⏭️ Implement remaining template components
6. ⏭️ Add error handling and edge cases
7. ⏭️ Optimize performance (debouncing, lazy loading)
8. ⏭️ Add accessibility features (ARIA labels, keyboard nav)

---

**Document Status**: ✅ Complete  
**Last Updated**: 2026-01-09  
**Implementation Time Estimate**: 8-12 hours
