# Research & Technical Decisions

**Feature**: Design System & Asset Manager  
**Date**: 2026-01-09  
**Status**: Phase 0 Complete

## Overview

This document captures research findings, technical decisions, and rationale for implementing the Design System & Asset Manager feature. All technologies and patterns have been evaluated against the project constitution and existing codebase standards.

---

## 1. State Management with Zustand

### Research Question
What is the optimal pattern for managing DesignConfig state with hybrid scope (global defaults + per-card overrides) and undo/redo functionality?

### Findings

**Zustand 4.4+** is the approved state management solution for this project (see: 001-ui-config-system, 007-unified-state-architecture).

**Recommended Pattern**:
```typescript
// Hybrid scope with undo/redo support
interface DesignStore {
  // Global defaults
  globalDesignConfig: DesignConfig;
  
  // Per-card overrides (map of cardId -> DesignConfig)
  cardDesignConfigs: Map<string, Partial<DesignConfig>>;
  
  // Undo/redo state
  history: {
    past: DesignState[];
    present: DesignState;
    future: DesignState[];
  };
  
  // Actions
  setGlobalConfig: (config: Partial<DesignConfig>) => void;
  setCardConfig: (cardId: string, config: Partial<DesignConfig>) => void;
  undo: () => void;
  redo: () => void;
}
```

**Rationale**:
- Zustand middleware can capture state mutations for history
- Map structure for per-card overrides is memory-efficient
- Shallow merge strategy ensures global defaults apply when card-specific values are undefined
- localStorage persistence middleware automatically syncs state

**Alternatives Considered**:
- **Context API**: Too many re-renders for frequent design changes
- **Redux**: Overkill for this scope, larger bundle size
- **Jotai**: Atomic state is good, but Zustand is already established in codebase

**Decision**: Use Zustand 4.4+ with custom middleware for undo/redo tracking.

---

## 2. Color Picker Integration

### Research Question
What is the best color picker component for React that supports theming and accessibility?

### Findings

**react-colorful** is already in use (see: 001-ui-config-system) and is the recommended choice.

**Key Benefits**:
- Tiny bundle size (~2.5KB minified)
- Accessible by default (keyboard navigation, ARIA labels)
- Supports HEX, RGB, HSL formats
- No external dependencies
- Easy to theme with Tailwind CSS

**Implementation Pattern**:
```typescript
import { HexColorPicker } from 'react-colorful';

<ColorPicker
  color={themeColor}
  onChange={setThemeColor}
  className="w-full h-40 rounded-lg"
/>
```

**Alternatives Considered**:
- **react-color**: Larger bundle (~50KB), less actively maintained
- **chroma-js**: Good library but overkill for simple color picking
- **Custom implementation**: Reinventing the wheel, accessibility concerns

**Decision**: Use react-colorful (already approved in codebase).

---

## 3. Image Cropping with react-easy-crop

### Research Question
What is the most robust solution for image cropping with pan/zoom in React?

### Findings

**react-easy-crop** is the industry standard for React image cropping.

**Key Features**:
- Touch-friendly (works on mobile)
- Smooth pan/zoom with gestures
- Crop area as percentage (resolution-independent)
- TypeScript support
- Active maintenance (~200k weekly downloads)

**Percentage-Based Coordinates**:
```typescript
interface ImageCropData {
  x: number;        // 0-100 (percentage)
  y: number;        // 0-100 (percentage)
  width: number;    // 0-100 (percentage)
  height: number;   // 0-100 (percentage)
  zoom: number;     // decimal multiplier (1.0 = 100%)
  imageUrl: string;
}
```

**Rationale for Percentages**:
- Responsive by default (crops scale with viewport)
- Matches CSS `object-position` behavior
- Resolution-independent
- Can convert to pixels at export time using Canvas API

**Alternatives Considered**:
- **react-image-crop**: Less intuitive UX, older API
- **react-cropper**: Wrapper around Cropper.js, heavier
- **Custom Canvas implementation**: Complex, more maintenance burden

**Decision**: Use react-easy-crop with percentage-based coordinates.

---

## 4. Google Fonts Integration

### Research Question
What is the optimal pattern for loading and applying Google Fonts in Next.js 14?

### Findings

**next/font** (built into Next.js 14+) is the recommended approach.

**Implementation Pattern**:
```typescript
// app/layout.tsx
import { Inter, Playfair_Display, Roboto_Slab, Lato } from 'next/font/google';

const fonts = {
  heading: Playfair_Display({
    subsets: ['latin'],
    variable: '--font-heading',
    display: 'swap',
  }),
  body: Lato({
    subsets: ['latin'],
    variable: '--font-body',
    display: 'swap',
  }),
});
```

**Benefits**:
- Automatic self-hosting (no Google API calls)
- Font subsets for optimal loading
- Zero layout shift (automatic font-size adjustment)
- Preconnects to Google Fonts for fastest load

**Fallback Strategy**:
- Use CSS variable swapping for dynamic font changes
- Preload selected fonts on mount
- Graceful degradation to system fonts if load fails

**Alternatives Considered**:
- **react-google-font-loader**: Additional dependency, not needed in Next.js 14
- **Manual @font-face**: More work, no performance benefit
- **Google Fonts API directly**: Slower, privacy concerns

**Decision**: Use next/font with CSS variable swapping.

---

## 5. CSS Filter Implementation

### Research Question
What is the most performant way to apply Instagram-like filters to images?

### Findings

**CSS filter property** is hardware-accelerated and performant.

**Implementation Pattern**:
```typescript
const FILTER_PRESETS: Record<FilterName, string> = {
  none: 'none',
  bw: 'grayscale(100%)',
  vintage: 'sepia(40%) contrast(90%) brightness(110%)',
  dramatic: 'contrast(130%) saturate(120%)',
  cinema: 'contrast(110%) brightness(95%) saturate(85%)',
  fade: 'brightness(110%) saturate(70%) contrast(90%)',
  dreamy: 'brightness(105%) contrast(90%) blur(0.5px)',
};

// Usage
<img
  src={imageUrl}
  style={{ filter: FILTER_PRESETS[selectedFilter] }}
/>
```

**Performance Characteristics**:
- GPU-accelerated in modern browsers
- No JavaScript overhead
- Smooth transitions with CSS transitions
- Works with responsive images

**Alternatives Considered**:
- **Canvas-based filters**: Higher quality but slower, complex implementation
- **SVG filters**: Powerful but overkill, poor browser support
- **WebGL filters**: Overkill for simple effects

**Decision**: Use CSS filter property with predefined filter strings.

---

## 6. Undo/Redo System Design

### Research Question
What is the optimal pattern for implementing undo/redo with 50-step history tracking both design and content changes?

### Findings

**Zustand middleware with time-travel pattern** is the recommended approach.

**Implementation Pattern**:
```typescript
const undoMiddleware = (config) => (set, get, api) => {
  const history: DesignState[] = [];
  let future: DesignState[] = [];
  
  return config({
    ...,
    set: (partial, replace) => {
      const prevState = get();
      
      // Add to history before change
      history.push(cloneDeep(prevState));
      if (history.length > 50) history.shift();
      
      // Clear future on new action
      future = [];
      
      set(partial, replace);
    },
    
    undo: () => {
      const present = get();
      const previous = history.pop();
      
      if (previous) {
        future.push(present);
        set(previous);
      }
    },
    
    redo: () => {
      const present = get();
      const next = future.pop();
      
      if (next) {
        history.push(present);
        set(next);
      }
    },
  });
};
```

**Memory Optimization**:
- Store partial diffs instead of full state
- Limit to 50 steps (~50KB estimated)
- Clear history on card save
- Use structuredClone for efficient copying

**Keyboard Shortcuts**:
- Ctrl+Z / Cmd+Z: Undo
- Ctrl+Shift+Z / Cmd+Shift+Z: Redo

**Alternatives Considered**:
- **Undo.js**: Additional dependency, overkill
- **Custom history array**: Less structured, harder to maintain
- **Redux Undo pattern**: Overkill for Zustand

**Decision**: Custom Zustand middleware with time-travel pattern.

---

## 7. Layout Template Architecture

### Research Question
What is the most flexible pattern for implementing switchable layout templates while preserving all custom design settings?

### Findings

**Component composition with prop-based rendering** is the recommended approach.

**Implementation Pattern**:
```typescript
interface TemplateProps {
  title: string;
  content: string;
  imageUrl?: string;
  designConfig: DesignConfig;
  filterPreset: string;
  cropData?: ImageCropData;
}

const MagazineTemplate: React.FC<TemplateProps> = ({
  title, content, imageUrl, designConfig, filterPreset, cropData
}) => (
  <div style={applyDesignConfig(designConfig)}>
    {imageUrl && <CroppedImage src={imageUrl} crop={cropData} filter={filterPreset} />}
    <h1>{title}</h1>
    <p>{content}</p>
  </div>
);

const FlashcardTemplate: React.FC<TemplateProps> = ({ /* same props */ }) => (
  <div className="flashcard-layout">
    {/* Different arrangement */}
  </div>
);

// Template switcher
const TemplateRenderer: React.FC<TemplateProps> = (props) => {
  switch (props.designConfig.layout) {
    case 'magazine': return <MagazineTemplate {...props} />;
    case 'flashcard': return <FlashcardTemplate {...props} />;
    // ...
  }
};
```

**Key Principles**:
- All templates receive identical props
- Design settings (colors, fonts, filters, crop) are always preserved
- Only structural arrangement changes
- Templates are pure functions of props

**Alternatives Considered**:
- **Conditional rendering in single component**: Harder to maintain, less flexible
- **Template engine**: Overkill, adds complexity
- **CSS grid only**: Less flexibility for custom layouts

**Decision**: Component composition with shared props interface.

---

## 8. localStorage Persistence Strategy

### Research Question
What is the most reliable pattern for persisting design configuration to localStorage with hybrid scope?

### Findings

**Zustand persistence middleware with key namespacing** is the recommended approach.

**Implementation Pattern**:
```typescript
import { persist } from 'zustand/middleware';

const useDesignStore = create(
  persist(
    (set, get) => ({
      globalDesignConfig: DEFAULT_DESIGN_CONFIG,
      cardDesignConfigs: {},
      // ...
    }),
    {
      name: 'design-storage',
      partialize: (state) => ({
        globalDesignConfig: state.globalDesignConfig,
        // Note: card configs stored separately
      }),
    }
  )
);

// Per-card storage helper
const saveCardDesign = (cardId: string, config: DesignConfig) => {
  localStorage.setItem(`designConfig.card.${cardId}`, JSON.stringify(config));
};

const loadCardDesign = (cardId: string): DesignConfig | null => {
  const stored = localStorage.getItem(`designConfig.card.${cardId}`);
  return stored ? JSON.parse(stored) : null;
};
```

**Key Structure**:
- `designConfig.global`: Global default settings
- `designConfig.card.{cardId}`: Per-card overrides
- Shallow merge: Card overrides take precedence, fall back to global

**Error Handling**:
- Wrap localStorage calls in try/catch (may be disabled/private mode)
- Validate JSON structure on parse
- Provide sensible defaults if storage fails
- Monitor quota limits (typically 5-10MB)

**Alternatives Considered**:
- **IndexedDB**: Overkill for this use case, more complex
- **SessionStorage**: Lost on tab close, not suitable
- **Supabase-only**: Requires network, slower for real-time preview

**Decision**: localStorage with Zustand persist middleware + custom per-card storage.

---

## 9. Responsive Design Strategy

### Research Question
What is the optimal approach for responsive design across mobile, tablet, and desktop viewports?

### Findings

**Tailwind CSS mobile-first approach** is already established in the codebase.

**Implementation Pattern**:
```typescript
// Mobile-first breakpoints
<div className="
  // Mobile (default)
  p-4
  // Tablet (md: 768px+)
  md:p-6
  // Desktop (lg: 1024px+)
  lg:p-8
">
```

**Cropper Responsiveness**:
```typescript
<Cropper
  image={imageUrl}
  crop={crop}
  zoom={zoom}
  aspect={16/9}
  onCropChange={setCrop}
  onZoomChange={setZoom}
  cropShape="rect"
  showGrid={false}
  style={{
    containerStyle: {
      width: '100%',
      height: '100%',
      maxWidth: '800px',  // Constrain on large screens
      margin: '0 auto',
    },
  }}
/>
```

**Template Breakpoints**:
- Mobile: < 768px (stacked layout)
- Tablet: 768px - 1024px (2-column where appropriate)
- Desktop: > 1024px (full layout)

**Alternatives Considered**:
- **CSS-in-JS**: Heavier, less consistent with Tailwind
- **Custom CSS breakpoints**: Harder to maintain
- **Container queries**: Poor browser support

**Decision**: Continue with Tailwind CSS mobile-first approach.

---

## 10. Testing Strategy

### Research Question
What is the comprehensive testing approach for this feature?

### Findings

**Multi-layer testing with Jest + React Testing Library** matches existing project standards.

**Test Coverage**:

**Unit Tests**:
```typescript
// DesignConfig state management
describe('DesignStore', () => {
  it('should merge card config with global defaults', () => {
    // Test shallow merge behavior
  });
  
  it('should undo design changes', () => {
    // Test undo/redo functionality
  });
});
```

**Component Tests**:
```typescript
// Color picker
describe('ColorPicker', () => {
  it('should update theme color on change', () => {
    render(<ColorPicker />);
    const input = screen.getByLabelText('Theme color');
    fireEvent.change(input, { target: { value: '#ff0000' } });
    expect(store.getState().globalDesignConfig.themeColor).toBe('#ff0000');
  });
});
```

**Integration Tests**:
```typescript
// localStorage persistence
describe('Design Persistence', () => {
  it('should persist global config to localStorage', () => {
    const store = useDesignStore.getState();
    store.setGlobalConfig({ themeColor: '#ff0000' });
    expect(localStorage.getItem('design-storage')).toContain('#ff0000');
  });
});
```

**E2E Tests** (Playwright):
```typescript
test('complete card creation flow', async ({ page }) => {
  await page.goto('/studio');
  await page.selectOption('layout', 'magazine');
  await page.fill('[data-testid="theme-color"]', '#ff0000');
  await page.click('[data-testid="save-card"]');
  await expect(page.locator('[data-testid="success-toast"]')).toBeVisible();
});
```

**Alternatives Considered**:
- **Cypress**: Heavier, Playwright is faster
- **Visual regression**: Overkill for initial implementation
- **No tests**: Violates constitution Principle IV

**Decision**: Jest + React Testing Library for unit/integration, Playwright for E2E.

---

## Summary of Decisions

| Area | Technology | Rationale |
|------|-----------|-----------|
| State Management | Zustand 4.4+ | Already in codebase, excellent middleware support |
| Color Picker | react-colorful | Tiny, accessible, already approved |
| Image Cropper | react-easy-crop | Industry standard, percentage-based coordinates |
| Fonts | next/font (Google Fonts) | Built into Next.js 14, self-hosting, optimal performance |
| Filters | CSS filter property | GPU-accelerated, no JS overhead |
| Undo/Redo | Zustand middleware | Custom implementation for 50-step history |
| Templates | Component composition | Flexible, preserves settings across switches |
| Persistence | localStorage | Primary storage, with Supabase backup |
| Responsiveness | Tailwind CSS | Mobile-first, matches existing patterns |
| Testing | Jest + RTL + Playwright | Matches project standards |

---

## Open Questions

**None** - All technical decisions have been resolved through research and analysis.

---

## Next Steps

1. ✅ Research complete - proceed to Phase 1 (Design & Contracts)
2. Generate data-model.md with entity definitions
3. Generate quickstart.md with implementation guide
4. Update agent context with new feature information
5. Re-validate constitution check after design phase

---

**Document Status**: ✅ Complete  
**Last Updated**: 2026-01-09  
**Reviewed By**: zo.plan workflow
