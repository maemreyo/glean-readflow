# Implementation Plan: Design System & Asset Manager

**Branch**: `002-design-system-asset-manager` | **Date**: 2026-01-09 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-design-system-asset-manager/spec.md`

**Note**: This template is filled in by the `/zo.plan` command. See `.zo/templates/commands/plan.md` for the execution workflow.

## Summary

This feature implements a comprehensive design system and asset manager for the Card Studio, enabling users to customize card appearance through dynamic theming (colors, fonts, layouts), image positioning with pan/zoom controls, pre-built layout templates, and Instagram-like photo filters. The implementation uses React 18.2+ with Next.js 14+, Zustand 4.4+ for state management, react-colorful for color picking, react-easy-crop for image manipulation, and localStorage for persistence. A unified undo/redo system tracks both design and content changes across 50 steps.

## Technical Context

**Language/Version**: TypeScript 5.3+ (strict mode)
**Primary Dependencies**: React 18.2+, Next.js 14+, Zustand 4.4+, react-colorful, react-easy-crop, Google Fonts API, Framer Motion, Sonner (toasts), Supabase 2.39+
**Storage**: localStorage (primary, ~50KB for undo history), Supabase (optional cloud backup for saved cards)
**Testing**: Jest 29+, React Testing Library 13+, Node.js 18+
**Target Platform**: Web (browser, responsive: mobile, tablet, desktop)
**Project Type**: web (Next.js application with frontend/backend integration)
**Performance Goals**:
- Preview updates: <50ms delay
- Image cropper: <100ms latency
- First-time customization: <2 minutes
**Constraints**:
- Undo history: 50 steps max, ~50KB memory budget
- Browser localStorage limits (typically 5-10MB)
- Google Fonts API rate limits
- Responsive across all viewport sizes
**Scale/Scope**:
- Single-page application (Studio editor)
- 4 layout templates, 7 filter presets
- 8 design controls (colors, fonts, border radius, decorations)
- Hybrid scope model (global defaults + per-card overrides)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: User Experience First - ✅ PASS
- **Requirement**: All design controls must be accessible and usable on both desktop and mobile
- **Implementation**: Responsive design with mobile-first approach, keyboard accessibility for all controls (color pickers, filter selectors, layout templates)
- **Real-time preview**: <50ms delay for design changes
- **Evidence**: Success criteria SC-001 (2 min first use), SC-006 (responsive templates)

### Principle II: Performance & Reliability - ✅ PASS
- **Requirement**: Low-latency interactions and responsive UI
- **Implementation**:
  - Debounced preview updates for heavy operations
  - Lazy loading for filter previews
  - Optimized image cropping calculations
  - <100ms cropper latency, <50ms preview updates
- **Evidence**: Success criteria SC-002 (cropper <100ms), SC-003 (preview <50ms)

### Principle III: Security & Privacy - ✅ PASS
- **Requirement**: Secure user data handling
- **Implementation**:
  - Design config stored in localStorage (client-side only)
  - Supabase Auth for any cloud backup operations
  - No sensitive data logged
  - Google Fonts API calls are public, no auth required
- **Evidence**: Uses existing Supabase 2.39+ auth infrastructure

### Principle IV: Code Quality & Testing - ✅ PASS
- **Requirement**: TypeScript strict mode, comprehensive testing
- **Implementation**:
  - TypeScript 5.3+ with strict mode
  - Jest 29+ + React Testing Library 13+
  - Unit tests for DesignConfig state management
  - Component tests for color picker, cropper, template selector
  - Integration tests for localStorage persistence
  - E2E tests for complete card creation flow
- **Evidence**: Testing strategy documented in spec section 10

### Principle V: Technology Standards - ✅ PASS
- **Requirement**: Use approved stack (Next.js, Supabase, Tailwind, shadcn/ui)
- **Implementation**:
  - Next.js 14+ with App Router ✅
  - Supabase 2.39+ for backend services ✅
  - Tailwind CSS for styling ✅
  - shadcn/ui for UI components ✅
  - TypeScript for type safety ✅
- **Additional**: Zustand 4.4+, Framer Motion, react-colorful, react-easy-crop (all npm-compatible)

### Constitution Gates: ALL PASS ✅

No violations detected. Feature aligns with all constitutional principles.

---

## Post-Design Constitution Review (Phase 1 Complete)

*Re-evaluated after Phase 1 design artifacts generation*

### Principle I: User Experience First - ✅ RECONFIRMED PASS
- **Design Verification**:
  - Templates preserve all settings when switching (spec requirement met)
  - Mobile-first responsive design documented in research.md
  - Keyboard shortcuts (Ctrl+Z/Cmd+Z) implemented in quickstart.md
  - Accessibility considerations (ARIA labels, keyboard nav) included
- **No Design Violations**: All user experience requirements addressed

### Principle II: Performance & Reliability - ✅ RECONFIRMED PASS
- **Design Verification**:
  - Debounced persistence (500ms) documented in data-model.md
  - Lazy loading for filter previews included in research.md
  - Memory budget (50KB) enforced in store design
  - Percentage-based crop coordinates for responsive performance
- **No Design Violations**: Performance targets achievable with chosen architecture

### Principle III: Security & Privacy - ✅ RECONFIRMED PASS
- **Design Verification**:
  - localStorage error handling documented in quickstart.md
  - No sensitive data in design config (colors, fonts, layout only)
  - Supabase Auth integration leverages existing infrastructure
  - Type guards prevent invalid data injection
- **No Design Violations**: Security posture maintained

### Principle IV: Code Quality & Testing - ✅ RECONFIRMED PASS
- **Design Verification**:
  - TypeScript strict mode enforced throughout
  - Comprehensive testing strategy in quickstart.md
  - Type definitions in data-model.md are complete and strict
  - Component structure follows clean architecture
- **No Design Violations**: Code quality standards met

### Principle V: Technology Standards - ✅ RECONFIRMED PASS
- **Design Verification**:
  - All dependencies are npm-compatible
  - Next.js 14+ with App Router used
  - Zustand 4.4+ aligns with existing patterns (see 001-ui-config-system)
  - Tailwind CSS + shadcn/ui for all UI components
  - No external API dependencies except public Google Fonts
- **No Design Violations**: Technology standards fully compliant

### Post-Design Constitution Gates: ALL PASS ✅

**Conclusion**: Phase 1 design artifacts (research.md, data-model.md, quickstart.md) introduce no constitutional violations. The design is approved to proceed to Phase 2 (implementation).

**Design Strengths Identified**:
- Hybrid scope model (global + per-card) provides flexibility without complexity
- Percentage-based crop coordinates ensure responsive behavior
- Undo/redo middleware is memory-efficient (50KB budget)
- Type safety enforced throughout with strict TypeScript

**No Mitigation Required**: All principles satisfied without requiring trade-offs or justifications.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/zo.plan command output)
├── research.md          # Phase 0 output (/zo.plan command)
├── data-model.md        # Phase 1 output (/zo.plan command)
├── quickstart.md        # Phase 1 output (/zo.plan command)
├── contracts/           # Phase 1 output (/zo.plan command)
└── tasks.md             # Phase 2 output (/zo.tasks command - NOT created by /zo.plan)
```

### Source Code (repository root)

```text
# Existing Structure (Next.js 14+ App Router)
app/
├── studio/
│   └── page.tsx          # Studio editor page (to be extended)
├── view/
│   └── [id]/
│       └── page.tsx      # Published card viewer
└── api/
    └── generate/         # AI generation endpoint

components/
├── cards/
│   ├── EditorPanel.tsx   # Existing editor sidebar
│   └── PreviewCard.tsx   # Existing card preview
└── ui/                   # shadcn/ui components

lib/
├── stores/
│   └── teleprompter-store.ts  # Existing Zustand store
├── supabase/
│   ├── topics.ts         # Existing for publish feature
│   └── types.ts          # Supabase types
└── utils.ts

types/
└── topic.ts              # TopicData types

# New Structure for Design System Feature
lib/stores/design/        # NEW: Design system store
├── types.ts              # DesignConfig, FilterPreset, etc.
├── filter-presets.ts     # Filter definitions
└── store.ts              # Zustand store with undo/redo

components/design/        # NEW: Design system components
├── ColorPicker.tsx
├── ImageCropper.tsx
├── FilterPicker.tsx
├── LayoutPicker.tsx
└── DesignPanel.tsx       # Main Design tab panel

components/templates/     # NEW: Layout templates
├── MagazineTemplate.tsx
├── FlashcardTemplate.tsx
├── InstagramTemplate.tsx
└── MinimalistTemplate.tsx
```

**Structure Decision**: This is a Next.js 14+ application using App Router (not a traditional frontend/backend split). The feature extends the existing Studio page (`app/studio/page.tsx`) with new design capabilities. Design state is managed via Zustand in `lib/stores/design/` following the existing pattern from `teleprompter-store.ts`. New design components are organized under `components/design/` for clarity, and layout templates are grouped in `components/templates/`. This structure aligns with the project's established conventions and maintains separation of concerns.