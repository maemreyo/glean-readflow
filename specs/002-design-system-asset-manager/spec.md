# Feature Specification: Design System & Asset Manager

**Feature Branch**: `002-design-system-asset-manager`  
**Created**: 2026-01-09  
**Status**: Draft  
**Input**: User description: "Design System & Asset Manager for Card Studio - Add dynamic theming engine with configurable colors, fonts, layouts, image positioning with pan/zoom, layout templates, and Instagram-like photo filters"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Custom Card Appearance (Priority: P1)

A content creator wants to personalize their learning cards by customizing colors and fonts to match their brand or learning context. They want to create visually consistent cards that reflect their personal style or organizational identity.

**Why this priority**: This is the foundational feature that enables all other customization. Without dynamic theming, the Studio remains a hardcoded MVP. This delivers immediate value by allowing users to create branded, professional-looking cards.

**Independent Test**: Can be fully tested by creating a card, changing theme colors and fonts, and verifying the changes persist and render correctly in the preview.

**Acceptance Scenarios**:

1. **Given** a user is in the Studio editor, **When** they select a theme color from the color picker, **Then** the card preview updates in real-time with the new color
2. **Given** a user has selected a heading font, **When** they view the card preview, **Then** the heading text displays in the chosen font family
3. **Given** a user has customized their card appearance, **When** they save the card, **Then** the theme settings persist and are restored when reopening the card
4. **Given** a user changes the border radius setting, **When** they view the preview, **Then** the card corners display with the specified rounded corners

---

### User Story 2 - Image Focal Point Adjustment (Priority: P1)

A content creator uploads an image but the most important part of the image (e.g., a person's face, a key object) is not centered. They want to adjust the image's focal point by panning and zooming to ensure the most relevant portion is visible in the card frame.

**Why this priority**: Images are central to learning cards. Without the ability to adjust focal points, users are forced to crop images externally or accept poorly framed content. This is a core image editing capability that users expect.

**Independent Test**: Can be fully tested by uploading an image, using pan/zoom controls to adjust the visible area, and verifying the cropped result is saved correctly.

**Acceptance Scenarios**:

1. **Given** a user has uploaded an image, **When** they click and drag on the image cropper, **Then** the image pans to show a different area
2. **Given** a user is in the image cropper, **When** they use the zoom slider, **Then** the image scales in or out while maintaining the crop frame
3. **Given** a user has adjusted the image focal point, **When** they save the card, **Then** the cropped image is persisted and displayed correctly in the preview
4. **Given** a user uploads a new image, **When** the image loads, **Then** the cropper resets to show the full image with default zoom

---

### User Story 3 - Layout Template Selection (Priority: P2)

A content creator wants to quickly apply a pre-designed layout to their card instead of manually adjusting positioning. They want to choose from templates like Magazine, Flashcard, Instagram Story, or Minimalist to achieve professional-looking designs with minimal effort.

**Why this priority**: Layout templates accelerate card creation and ensure design consistency. Users who lack design skills can still produce professional results by selecting appropriate templates.

**Independent Test**: Can be fully tested by selecting different layout templates and verifying the card structure rearranges according to the template's design.

**Acceptance Scenarios**:

1. **Given** a user is creating a card, **When** they select the "Magazine" template, **Then** the card layout changes to show an image at the top with text below
2. **Given** a user selects the "Instagram Story" template, **When** the layout applies, **Then** the card adopts a vertical, full-bleed image layout with overlay text
3. **Given** a user has selected a template and customized colors, fonts, filters, and positioning, **When** they switch to a different template, **Then** all custom settings are preserved and the layout transitions smoothly to the new template structure
4. **Given** a user selects the "Minimalist" template, **When** viewing the card, **Then** the design uses generous whitespace and centered text while maintaining all previous customizations

---

### User Story 4 - Photo Filter Application (Priority: P2)

A content creator wants to apply visual effects to their card images to create mood, enhance readability, or achieve a specific aesthetic. They want to choose from Instagram-like filters such as Black & White, Vintage, Dramatic, Cinema, Fade, or Dreamy.

**Why this priority**: Filters allow users to enhance images and create visual consistency across cards without requiring external photo editing tools. This improves the visual quality of user-generated content.

**Independent Test**: Can be fully tested by selecting different filter presets and verifying the CSS filters are applied correctly to the image in the preview.

**Acceptance Scenarios**:

1. **Given** a user has added an image to their card, **When** they select the "Vintage" filter, **Then** the image displays with a sepia-toned, faded effect
2. **Given** a user applies the "Black & White" filter, **When** viewing the card, **Then** the image displays in grayscale
3. **Given** a user has applied a filter, **When** they select "No Filter", **Then** the image returns to its original appearance
4. **Given** a user switches between filters, **When** the new filter applies, **Then** the transition is smooth and the preview updates immediately

---

### Edge Cases

- What happens when a user uploads an extremely small or large image for the cropper?
- How does the system handle fonts that fail to load from Google Fonts API?
- What happens when a user applies a filter to an image that is already filtered?
- How does the cropper behave when the image aspect ratio doesn't match the card frame?
- What happens when localStorage is full or disabled?
- How does the system handle invalid color values from the color picker?
- What happens when a user rapidly switches between templates or filters?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a DesignConfig state containing themeColor, accentColor, fontHeading, fontBody, layout, borderRadius, and showDecor properties
- **FR-002**: System MUST provide a sidebar with two tabs: "Content" for media/text and "Design" for theming controls
- **FR-003**: System MUST include a color picker component (using react-colorful) for selecting theme and accent colors
- **FR-004**: System MUST provide font selection dropdowns for heading and body text with Google Fonts integration
- **FR-005**: System MUST include a border radius slider with range 0-24px
- **FR-006**: System MUST include an image cropper component (using react-easy-crop) with pan and zoom capabilities
- **FR-007**: System MUST provide filter preset picker with options: None, B&W, Vintage, Dramatic, Cinema, Fade, Dreamy
- **FR-008**: System MUST provide layout template picker with options: Magazine, Flashcard, Instagram Story, Minimalist
- **FR-009**: System MUST persist design configuration to localStorage
- **FR-010**: System MUST apply CSS filters to images based on selected filter preset
- **FR-011**: System MUST update card preview in real-time as design options change
- **FR-012**: System MUST save cropped image coordinates and zoom level when saving the card
- **FR-013**: System MUST support resetting design options to default values
- **FR-014**: System MUST provide undo/redo functionality tracking both design changes (colors, fonts, filters, layout, crop) AND content changes (text, images) with a history depth of 50 steps

### Key Entities

- **DesignConfig**: Represents the visual customization settings for a card, including colors (themeColor, accentColor), typography (fontHeading, fontBody), layout (layout template), and styling (borderRadius, showDecor). This is the core state object that drives all visual customization. Uses a **hybrid scope model**: global default design settings that can be overridden on a per-card basis. Global defaults provide consistent branding across cards, while per-card overrides allow for specialized styling when needed.

- **FilterPreset**: Represents a visual filter that can be applied to card images. Each preset has a name (e.g., "Vintage", "Dramatic") and corresponding CSS filter values. Filters are applied as CSS filter strings to image elements.

  **Defined Filter Presets**:
  | Filter Name | CSS Filter String |
  |-------------|-------------------|
  | None | `none` |
  | B&W | `grayscale(100%)` |
  | Vintage | `sepia(40%) contrast(90%) brightness(110%)` |
  | Dramatic | `contrast(130%) saturate(120%)` |
  | Cinema | `contrast(110%) brightness(95%) saturate(85%)` |
  | Fade | `brightness(110%) saturate(70%) contrast(90%)` |
  | Dreamy | `brightness(105%) contrast(90%) blur(0.5px)` |

- **LayoutTemplate**: Represents a predefined arrangement of visual elements on a card. Each template defines the positioning of image, text, and decorative elements. Templates include Magazine (top image, text below), Flashcard (centered text, optional image), Instagram Story (full-bleed image, overlay text), and Minimalist (clean, centered design).

- **ImageCropData**: Represents the cropped region of an uploaded image. Contains the crop area coordinates (x, y, width, height) as **percentages (0-100 range)** for responsive behavior, zoom level (decimal multiplier, e.g., 1.5 = 150%), and the original image URL. Percentage-based coordinates ensure crops scale correctly across different screen sizes and resolutions. This data is used to display the correctly cropped image in the card preview and saved card.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can customize card appearance (colors, fonts, layout) in under 2 minutes from first use
- **SC-002**: Image cropper responds to pan/zoom interactions with less than 100ms latency
- **SC-003**: Preview updates in real-time with less than 50ms delay when design options change
- **SC-004**: 90% of users successfully create a card with custom theming on their first attempt without errors
- **SC-005**: Design configuration persists correctly across page reloads and browser sessions
- **SC-006**: All layout templates render correctly on mobile, tablet, and desktop viewports
- **SC-007**: Filter presets apply correctly to images of varying sizes and aspect ratios
- **SC-008**: Cropped images maintain visual quality at the intended display resolution

## Technical Notes

### Technology Stack

- **TypeScript 5.3+ (strict mode)** - Type-safe configuration and state management
- **React 18.2+ & Next.js 14+** - UI framework and app structure
- **Zustand 4.4+** - State management for DesignConfig
- **react-colorful** - Color picker component
- **react-easy-crop** - Image cropper with pan/zoom
- **Google Fonts API** - Font loading and integration
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - UI component library
- **Framer Motion** - Smooth transitions and animations
- **Sonner (toasts)** - User notifications
- **localStorage** - Primary persistence for design configuration
- **Supabase 2.39+** - Optional cloud backup for saved cards

### Implementation Considerations

1. **State Management**: DesignConfig should be managed in a Zustand store with localStorage persistence middleware. This ensures all design options are reactive and persist across sessions. **Hybrid Scope Model**: Maintain a global `defaultDesignConfig` in localStorage (key: `designConfig.global`). Each card stores overrides separately (key: `designConfig.card.{cardId}`). When rendering, merge card overrides with global defaults using a shallow merge strategy.

2. **Image Cropping**: The cropper should capture crop area coordinates as **percentages (0-100 range)** for responsive behavior, along with zoom level as a decimal multiplier (e.g., 1.5 = 150%). Use percentage-based `object-position` for responsive rendering. For final output, consider Canvas-based cropping that converts percentages to actual pixels at export time. This ensures crops scale correctly across all viewport sizes.

3. **Filter Implementation**: Filters should be implemented as CSS filter strings applied to the image element. Example: `grayscale(100%)` for B&W, `sepia(50%) contrast(90%)` for Vintage.

4. **Layout Templates**: Each template should be a React component that receives card data (title, content, image) and renders according to the template's design system. **Template Switching**: When users switch between templates, ALL custom design settings (colors, fonts, filters, image crop/position) must be preserved. Only the structural layout arrangement changes, enabling users to experiment freely without losing their customization work.

5. **Font Loading**: Use Google Fonts API with next/font or react-google-fonts for optimal loading and performance.

6. **Responsive Design**: All layouts must be responsive. The cropper should handle different viewport sizes, and templates should adapt to mobile, tablet, and desktop.

7. **Accessibility**: All design controls must be keyboard accessible. Color pickers should have proper labels. Filter and layout options should be selectable via keyboard.

8. **Performance**: Debounce preview updates if needed. Lazy load filter previews. Optimize image cropping calculations.

9. **Undo/Redo System**: Implement a unified history stack tracking both design and content changes. Use Zustand middleware to capture state mutations. Maintain last 50 steps with approximate memory budget of 50KB. Store checkpoints as partial state diffs. Support keyboard shortcuts (Ctrl+Z / Ctrl+Shift+Z / Cmd+Z / Cmd+Shift+Z). Clear history on card save to prevent stale state.

10. **Testing Strategy**:
   - Unit tests for DesignConfig state management
   - Component tests for color picker, cropper, template selector
   - Integration tests for localStorage persistence
   - E2E tests for complete card creation flow with customization

## Clarifications

### Session 2026-01-09

This section captures clarifications made during the specification review process to resolve ambiguities and ensure implementation alignment.

#### Clarification 1: DesignConfig Scope
**Question**: What is the scope of DesignConfig - should it apply globally to all cards or be stored per-card?

**Answer**: Hybrid (global defaults with per-card overrides)

**Rationale**: Maintains a global `defaultDesignConfig` in localStorage (key: `designConfig.global`) for consistent branding across cards. Each card stores overrides separately (key: `designConfig.card.{cardId}`). When rendering, the system merges card overrides with global defaults using a shallow merge strategy. This provides both consistency and flexibility.

**Impact**: Updated Key Entities description and Implementation Considerations section 1 to document the hybrid scope model with specific localStorage key structure.

---

#### Clarification 2: Template Switching Behavior
**Question**: What should happen to custom design settings when a user switches between layout templates?

**Answer**: Preserve all custom settings (colors, fonts, filters, positioning)

**Rationale**: Users expect their theme choices to persist across template changes. This prevents frustration from losing work when experimenting with different layouts. Only the structural arrangement changes, not the visual customizations.

**Impact**: Updated User Story 3 Acceptance Scenarios (scenarios 3 and 4) and Implementation Considerations section 4 to explicitly state that ALL custom design settings must be preserved during template switches.

---

#### Clarification 3: Filter CSS Values
**Question**: What CSS filter values should each of the 7 filter presets use?

**Answer**: Defined specific Instagram-like filter values

**Rationale**: Implementers need exact values for accurate rendering and visual consistency. This prevents subjective interpretation during development.

**Impact**: Added complete Filter Presets table to the Key Entities section with exact CSS filter strings:
- None: `none`
- B&W: `grayscale(100%)`
- Vintage: `sepia(40%) contrast(90%) brightness(110%)`
- Dramatic: `contrast(130%) saturate(120%)`
- Cinema: `contrast(110%) brightness(95%) saturate(85%)`
- Fade: `brightness(110%) saturate(70%) contrast(90%)`
- Dreamy: `brightness(105%) contrast(90%) blur(0.5px)`

---

#### Clarification 4: Undo/Redo Scope and Depth
**Question**: What is the scope and depth of the undo/redo functionality?

**Answer**: Design + Content (50 steps)

**Rationale**: Tracking both design and content changes provides comprehensive UX. A 50-step history balances functionality with memory footprint (~50KB). Unified history stack via Zustand middleware.

**Impact**: Updated FR-014 to specify comprehensive scope and 50-step depth. Added Implementation Consideration section 9 with technical details: unified history stack, Zustand middleware, 50KB memory budget, keyboard shortcuts (Ctrl+Z/Cmd+Z), and history clearing on save.

---

#### Clarification 5: ImageCropData Coordinate Format
**Question**: What format should ImageCropData coordinates use - pixels or percentages?

**Answer**: Percentages (0-100% of image dimensions)

**Rationale**: Percentage-based coordinates are resolution-independent and responsive by default. This ensures crops scale correctly across different screen sizes and device resolutions, following industry best practices for responsive image cropping.

**Impact**: Updated ImageCropData entity description to specify percentage format (0-100 range) and zoom as decimal multiplier. Updated Implementation Consideration section 2 to recommend percentage-based `object-position` for responsive rendering with Canvas-based pixel conversion at export time.
