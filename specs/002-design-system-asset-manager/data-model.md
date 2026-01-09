# Data Model

**Feature**: Design System & Asset Manager  
**Date**: 2026-01-09  
**Status**: Phase 1 Complete

## Overview

This document defines the data structures and entities for the Design System & Asset Manager feature. All entities are implemented as TypeScript interfaces with strict typing.

---

## Core Entities

### 1. DesignConfig

Represents the visual customization settings for a card. Uses a hybrid scope model: global defaults with per-card overrides.

```typescript
interface DesignConfig {
  // Colors (hex format)
  themeColor: string;        // Primary theme color (e.g., "#3b82f6")
  accentColor: string;       // Secondary accent color (e.g., "#10b981")
  
  // Typography (Google Fonts family names)
  fontHeading: FontFamily;   // Heading font (e.g., "Playfair Display")
  fontBody: FontFamily;      // Body font (e.g., "Lato")
  
  // Layout
  layout: LayoutTemplate;     // Selected layout template
  
  // Styling
  borderRadius: number;      // Border radius in pixels (0-24)
  showDecor: boolean;        // Show decorative elements
}

type FontFamily = 
  | "Inter"
  | "Playfair Display"
  | "Roboto Slab"
  | "Lato"
  | "Montserrat"
  | "Merriweather"
  | "Open Sans";

type LayoutTemplate =
  | "magazine"
  | "flashcard"
  | "instagram-story"
  | "minimalist";
```

**Default Values**:
```typescript
const DEFAULT_DESIGN_CONFIG: DesignConfig = {
  themeColor: "#3b82f6",
  accentColor: "#10b981",
  fontHeading: "Playfair Display",
  fontBody: "Lato",
  layout: "magazine",
  borderRadius: 12,
  showDecor: true,
};
```

**Storage Schema**:
- Global defaults: `localStorage['designConfig.global']`
- Per-card overrides: `localStorage['designConfig.card.{cardId}']`

---

### 2. FilterPreset

Represents a visual filter that can be applied to card images.

```typescript
interface FilterPreset {
  name: FilterName;
  label: string;
  filter: string;           // CSS filter string
  category: FilterCategory;
}

type FilterName =
  | "none"
  | "bw"
  | "vintage"
  | "dramatic"
  | "cinema"
  | "fade"
  | "dreamy";

type FilterCategory =
  | "none"
  | "grayscale"
  | "warm"
  | "dramatic"
  | "cool"
  | "soft";
```

**Filter Presets Registry**:
```typescript
const FILTER_PRESETS: Record<FilterName, FilterPreset> = {
  none: {
    name: "none",
    label: "No Filter",
    filter: "none",
    category: "none",
  },
  bw: {
    name: "bw",
    label: "Black & White",
    filter: "grayscale(100%)",
    category: "grayscale",
  },
  vintage: {
    name: "vintage",
    label: "Vintage",
    filter: "sepia(40%) contrast(90%) brightness(110%)",
    category: "warm",
  },
  dramatic: {
    name: "dramatic",
    label: "Dramatic",
    filter: "contrast(130%) saturate(120%)",
    category: "dramatic",
  },
  cinema: {
    name: "cinema",
    label: "Cinema",
    filter: "contrast(110%) brightness(95%) saturate(85%)",
    category: "cool",
  },
  fade: {
    name: "fade",
    label: "Fade",
    filter: "brightness(110%) saturate(70%) contrast(90%)",
    category: "soft",
  },
  dreamy: {
    name: "dreamy",
    label: "Dreamy",
    filter: "brightness(105%) contrast(90%) blur(0.5px)",
    category: "soft",
  },
};
```

---

### 3. LayoutTemplate

Represents a predefined arrangement of visual elements on a card.

```typescript
interface LayoutTemplateConfig {
  id: LayoutTemplate;
  name: string;
  description: string;
  thumbnail: string;        // Thumbnail image path
  
  // Layout structure
  structure: {
    imagePosition: ImagePosition;
    textAlignment: TextAlignment;
    overlayEnabled: boolean;
    spacing: SpacingMode;
  };
  
  // Responsive behavior
  responsive: {
    mobile: LayoutVariant;
    tablet: LayoutVariant;
    desktop: LayoutVariant;
  };
}

type ImagePosition =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "center"
  | "background"
  | "hidden";

type TextAlignment =
  | "left"
  | "center"
  | "right";

type SpacingMode =
  | "compact"
  | "comfortable"
  | "spacious";

type LayoutVariant = {
  imagePosition: ImagePosition;
  columns: number;         // 1 or 2
  textAboveImage: boolean;
};
```

**Layout Templates Registry**:
```typescript
const LAYOUT_TEMPLATES: Record<LayoutTemplate, LayoutTemplateConfig> = {
  magazine: {
    id: "magazine",
    name: "Magazine",
    description: "Full-width image at top with text below",
    thumbnail: "/layouts/magazine-thumb.png",
    structure: {
      imagePosition: "top",
      textAlignment: "left",
      overlayEnabled: false,
      spacing: "comfortable",
    },
    responsive: {
      mobile: { imagePosition: "top", columns: 1, textAboveImage: false },
      tablet: { imagePosition: "top", columns: 1, textAboveImage: false },
      desktop: { imagePosition: "top", columns: 1, textAboveImage: false },
    },
  },
  flashcard: {
    id: "flashcard",
    name: "Flashcard",
    description: "Centered text with optional small image",
    thumbnail: "/layouts/flashcard-thumb.png",
    structure: {
      imagePosition: "center",
      textAlignment: "center",
      overlayEnabled: false,
      spacing: "spacious",
    },
    responsive: {
      mobile: { imagePosition: "hidden", columns: 1, textAboveImage: false },
      tablet: { imagePosition: "center", columns: 1, textAboveImage: false },
      desktop: { imagePosition: "center", columns: 1, textAboveImage: false },
    },
  },
  "instagram-story": {
    id: "instagram-story",
    name: "Instagram Story",
    description: "Full-bleed background image with overlay text",
    thumbnail: "/layouts/instagram-story-thumb.png",
    structure: {
      imagePosition: "background",
      textAlignment: "center",
      overlayEnabled: true,
      spacing: "spacious",
    },
    responsive: {
      mobile: { imagePosition: "background", columns: 1, textAboveImage: false },
      tablet: { imagePosition: "background", columns: 1, textAboveImage: false },
      desktop: { imagePosition: "background", columns: 1, textAboveImage: false },
    },
  },
  minimalist: {
    id: "minimalist",
    name: "Minimalist",
    description: "Clean design with generous whitespace",
    thumbnail: "/layouts/minimalist-thumb.png",
    structure: {
      imagePosition: "hidden",
      textAlignment: "center",
      overlayEnabled: false,
      spacing: "spacious",
    },
    responsive: {
      mobile: { imagePosition: "hidden", columns: 1, textAboveImage: false },
      tablet: { imagePosition: "hidden", columns: 1, textAboveImage: false },
      desktop: { imagePosition: "hidden", columns: 1, textAboveImage: false },
    },
  },
};
```

---

### 4. ImageCropData

Represents the cropped region of an uploaded image. Uses percentage-based coordinates for responsive behavior.

```typescript
interface ImageCropData {
  // Crop area as percentages (0-100)
  x: number;               // Left position as percentage of image width
  y: number;               // Top position as percentage of image height
  width: number;           // Crop width as percentage of image width
  height: number;          // Crop height as percentage of image height
  
  // Zoom level
  zoom: number;            // Zoom multiplier (1.0 = 100%, 1.5 = 150%)
  
  // Image reference
  imageUrl: string;        // Original image URL
  
  // Aspect ratio
  aspectRatio: number;     // Target aspect ratio (width / height)
}

interface CropperState {
  crop: { x: number; y: number };  // Current crop position (pixels)
  zoom: number;                     // Current zoom level
  croppedAreaPixels?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };  // Computed crop area in pixels
  croppedAreaPercentages?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };  // Crop area as percentages (for storage)
}
```

**Storage Schema**:
```typescript
// Stored with card data
interface CardWithCrop {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  imageCropData?: ImageCropData;  // Optional crop data
  designConfig?: Partial<DesignConfig>;  // Per-card design overrides
}
```

---

## State Management Structure

### Zustand Store

```typescript
interface DesignStore {
  // Global design configuration
  globalDesignConfig: DesignConfig;
  
  // Per-card design overrides (map: cardId -> Partial<DesignConfig>)
  cardDesignConfigs: Record<string, Partial<DesignConfig>>;
  
  // Undo/redo history
  history: {
    past: DesignState[];
    present: DesignState;
    future: DesignState[];
  };
  
  // Actions
  setGlobalConfig: (config: Partial<DesignConfig>) => void;
  setCardConfig: (cardId: string, config: Partial<DesignConfig>) => void;
  resetGlobalConfig: () => void;
  resetCardConfig: (cardId: string) => void;
  
  // Undo/redo actions
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  clearHistory: () => void;
  
  // Computed
  getEffectiveConfig: (cardId: string) => DesignConfig;
}

interface DesignState {
  globalDesignConfig: DesignConfig;
  cardDesignConfigs: Record<string, Partial<DesignConfig>>;
}
```

---

## localStorage Schema

### Keys

```
designConfig.global          -> JSON.stringify(DesignConfig)
designConfig.card.{cardId}   -> JSON.stringify(Partial<DesignConfig>)
design.history               -> JSON.stringify(HistoryState)
```

### Data Structure

```typescript
// Global defaults
localStorage['designConfig.global'] = {
  "themeColor": "#3b82f6",
  "accentColor": "#10b981",
  "fontHeading": "Playfair Display",
  "fontBody": "Lato",
  "layout": "magazine",
  "borderRadius": 12,
  "showDecor": true
}

// Per-card overrides (only stores changed values)
localStorage['designConfig.card.abc123'] = {
  "themeColor": "#ff0000",
  "layout": "instagram-story"
}

// Undo/redo history
localStorage['design.history'] = {
  "past": [...],  // Array of past states (max 50)
  "present": {...},
  "future": []    // Array of future states
}
```

---

## Merge Strategy

When rendering a card, the effective design configuration is computed by merging card overrides with global defaults:

```typescript
function getEffectiveConfig(
  globalConfig: DesignConfig,
  cardOverrides: Partial<DesignConfig>
): DesignConfig {
  return {
    ...globalConfig,
    ...cardOverrides,
  };
}

// Example:
// globalConfig: { themeColor: "#3b82f6", layout: "magazine", borderRadius: 12 }
// cardOverrides: { themeColor: "#ff0000" }
// result: { themeColor: "#ff0000", layout: "magazine", borderRadius: 12 }
```

---

## Type Guards & Validators

```typescript
// Validate hex color
function isValidHexColor(value: string): boolean {
  return /^#[0-9A-F]{6}$/i.test(value);
}

// Validate font family
function isValidFontFamily(value: string): value is FontFamily {
  return [
    "Inter",
    "Playfair Display",
    "Roboto Slab",
    "Lato",
    "Montserrat",
    "Merriweather",
    "Open Sans",
  ].includes(value);
}

// Validate layout template
function isValidLayoutTemplate(value: string): value is LayoutTemplate {
  return ["magazine", "flashcard", "instagram-story", "minimalist"].includes(value);
}

// Validate border radius
function isValidBorderRadius(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= 24;
}

// Validate image crop data
function isValidImageCropData(data: any): data is ImageCropData {
  return (
    typeof data === "object" &&
    typeof data.x === "number" && data.x >= 0 && data.x <= 100 &&
    typeof data.y === "number" && data.y >= 0 && data.y <= 100 &&
    typeof data.width === "number" && data.width > 0 && data.width <= 100 &&
    typeof data.height === "number" && data.height > 0 && data.height <= 100 &&
    typeof data.zoom === "number" && data.zoom > 0 &&
    typeof data.imageUrl === "string"
  );
}
```

---

## Migration & Versioning

### Schema Version

```typescript
const DESIGN_CONFIG_SCHEMA_VERSION = "1.0.0";

interface VersionedDesignConfig {
  version: string;
  config: DesignConfig;
}
```

### Migration Strategy

```typescript
function migrateDesignConfig(stored: any): DesignConfig {
  // Add future migrations here
  const version = stored.version || "0.0.0";
  
  if (version === "1.0.0") {
    return stored.config;
  }
  
  // Default fallback
  return DEFAULT_DESIGN_CONFIG;
}
```

---

## Performance Considerations

### Memory Budget

- **Undo history**: ~50KB max (50 steps × ~1KB per state)
- **Design config**: ~1KB per card (only stores overrides)
- **Global config**: ~500B (single instance)

### Optimization Strategies

1. **Partial storage**: Only store changed values in per-card configs
2. **Debounced persistence**: Wait 500ms after changes before writing to localStorage
3. **Compression**: Consider using JSON compression for history if needed
4. **Lazy loading**: Load card-specific configs on demand

---

## Related Files

- **Spec**: [`spec.md`](./spec.md) - Feature requirements
- **Research**: [`research.md`](./research.md) - Technical decisions
- **Quickstart**: [`quickstart.md`](./quickstart.md) - Implementation guide
- **Plan**: [`plan.md`](./plan.md) - Implementation plan

---

**Document Status**: ✅ Complete  
**Last Updated**: 2026-01-09  
**Schema Version**: 1.0.0
