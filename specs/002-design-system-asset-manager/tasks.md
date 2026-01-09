# Tasks: Design System & Asset Manager

**Input**: Design documents from `/specs/002-design-system-asset-manager/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Tests**: Tests are OPTIONAL - spec.md does not explicitly request TDD. Test tasks are NOT included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- Next.js 14+ App Router structure: `app/`, `components/`, `lib/`
- Design system store: `lib/stores/design/`
- Design components: `components/design/`
- Layout templates: `components/templates/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and dependency installation

- [x] T001 Install react-colorful and react-easy-crop dependencies via npm
- [x] T002 [P] Create directory structure: lib/stores/design/, components/design/, components/templates/

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 Create type definitions for DesignConfig, FontFamily, LayoutTemplate, FilterName, ImageCropData in lib/stores/design/types.ts
- [x] T004 Create DEFAULT_DESIGN_CONFIG constant in lib/stores/design/types.ts
- [x] T005 [P] Create FILTER_PRESETS registry with 7 filter definitions in lib/stores/design/filter-presets.ts
- [x] T006 [P] Create LAYOUT_TEMPLATES registry with 4 template configurations in lib/stores/design/layout-templates.ts
- [x] T007 Create Zustand store with DesignStore interface, undo/redo middleware, and localStorage persistence in lib/stores/design/store.ts
- [x] T008 Implement setGlobalConfig, setCardConfig, setImageCropData actions in lib/stores/design/store.ts
- [x] T009 Implement undo, redo, canUndo, canRedo, clearHistory actions in lib/stores/design/store.ts
- [x] T010 Implement getEffectiveConfig helper for merging global and card configs in lib/stores/design/store.ts
- [x] T011 Add Google Fonts configuration (Inter, Playfair Display, Roboto Slab, Lato, Montserrat, Merriweather, Open Sans) in app/layout.tsx using next/font

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Custom Card Appearance (Priority: P1) 🎯 MVP

**Goal**: Enable users to customize card colors, fonts, border radius, and decorations with real-time preview

**Independent Test**: Create a card, change theme/accent colors, select fonts, adjust border radius, toggle decorations - verify all changes persist and render correctly in preview

### Implementation for User Story 1

- [x] T012 [P] Create ColorPicker component with HexColorPicker integration in components/design/ColorPicker.tsx
- [x] T013 [P] Create font selector dropdown component with Label in components/design/FontPicker.tsx
- [x] T014 [P] Create border radius slider component with Label in components/design/BorderRadiusPicker.tsx
- [x] T015 [P] Create decorations toggle switch component in components/design/DecorationsToggle.tsx
- [x] T016 Create DesignPanel component integrating all design controls (ColorPicker, FontPicker, BorderRadiusPicker, DecorationsToggle) in components/design/DesignPanel.tsx
- [x] T017 Update PreviewCard component to apply DesignConfig styles (themeColor, accentColor, fonts, borderRadius, showDecor) in components/cards/PreviewCard.tsx
- [x] T018 Update Studio page to use design store and connect DesignPanel to preview in app/studio/page.tsx
- [x] T019 Implement real-time preview updates (<50ms delay) for design changes in components/cards/PreviewCard.tsx

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Image Focal Point Adjustment (Priority: P1)

**Goal**: Enable users to adjust image focal point with pan/zoom controls using react-easy-crop

**Independent Test**: Upload an image, use pan/zoom controls to adjust visible area, save card - verify cropped image displays correctly

### Implementation for User Story 2

- [x] T020 [P] Create ImageCropper component using react-easy-crop with pan and zoom in components/design/ImageCropper.tsx
- [x] T021 [P] Create cropper state management (crop, zoom, croppedArea) in components/design/ImageCropper.tsx
- [x] T022 [P] Create zoom slider component (1-3x range) in components/design/ImageCropper.tsx
- [x] T023 [P] Create Apply Crop and Cancel button handlers in components/design/ImageCropper.tsx
- [x] T024 Implement percentage-based crop coordinate calculation for responsive behavior in components/design/ImageCropper.tsx
- [x] T025 Create cropped area percentage to pixel conversion helper in lib/stores/design/utils.ts
- [x] T026 Update PreviewCard to apply object-position CSS with crop data in components/cards/PreviewCard.tsx
- [x] T027 Update PreviewCard to apply zoom transform with crop data in components/cards/PreviewCard.tsx
- [x] T028 Integrate ImageCropper into EditorPanel with dialog/modal in components/cards/EditorPanel.tsx
- [x] T029 Save ImageCropData to store on crop apply in components/cards/EditorPanel.tsx

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Layout Template Selection (Priority: P2)

**Goal**: Enable users to select from 4 pre-built layout templates while preserving all custom design settings

**Independent Test**: Select different layout templates (Magazine, Flashcard, Instagram Story, Minimalist) - verify layout changes while colors, fonts, filters, and image crop are preserved

### Implementation for User Story 3

- [x] T030 [P] Create MagazineTemplate component (top image, text below) in components/templates/MagazineTemplate.tsx
- [x] T031 [P] Create FlashcardTemplate component (centered text, optional image) in components/templates/FlashcardTemplate.tsx
- [x] T032 [P] Create InstagramStoryTemplate component (full-bleed background, overlay text) in components/templates/InstagramStoryTemplate.tsx
- [x] T033 [P] Create MinimalistTemplate component (clean design, whitespace, no image) in components/templates/MinimalistTemplate.tsx
- [x] T034 Apply DesignConfig styles (colors, fonts, borderRadius, decorations) in each template component
- [x] T035 Create TemplateRenderer switch component routing to correct template based on layout in components/design/TemplateRenderer.tsx
- [x] T036 Create LayoutPicker component with template thumbnails in components/design/LayoutPicker.tsx
- [x] T037 Integrate LayoutPicker into DesignPanel in components/design/DesignPanel.tsx
- [x] T038 Update PreviewCard to use TemplateRenderer for layout switching in components/cards/PreviewCard.tsx
- [x] T039 Verify template switching preserves all custom settings (colors, fonts, filters, crop) in components/design/TemplateRenderer.tsx

**Checkpoint**: All user stories 1-3 should now be independently functional

---

## Phase 6: User Story 4 - Photo Filter Application (Priority: P2)

**Goal**: Enable users to apply 7 Instagram-like photo filters (None, B&W, Vintage, Dramatic, Cinema, Fade, Dreamy)

**Independent Test**: Select different filter presets - verify CSS filters apply correctly to image in preview

### Implementation for User Story 4

- [x] T040 [P] Verify FILTER_PRESETS registry has all 7 filter definitions with correct CSS strings in lib/stores/design/filter-presets.ts
- [x] T041 Create FilterPicker component with filter option buttons in components/design/FilterPicker.tsx
- [x] T042 Create filter preview thumbnails for each preset in components/design/FilterPicker.tsx
- [x] T043 Integrate FilterPicker into DesignPanel in components/design/DesignPanel.tsx
- [x] T044 Update MagazineTemplate to apply filter CSS to image in components/templates/MagazineTemplate.tsx
- [x] T045 [P] Update FlashcardTemplate to apply filter CSS to image in components/templates/FlashcardTemplate.tsx
- [x] T046 [P] Update InstagramStoryTemplate to apply filter CSS to background image in components/templates/InstagramStoryTemplate.tsx
- [x] T047 Store selected filter preset with card data in lib/stores/design/store.ts

**Checkpoint**: All user stories should now be independently functional

---

## Phase 7: Undo/Redo System (Cross-Cutting)

**Purpose**: Implement unified undo/redo tracking both design and content changes with 50-step history

- [x] T048 Implement time-travel history middleware in Zustand store in lib/stores/design/store.ts
- [x] T049 Add keyboard shortcuts (Ctrl+Z/Cmd+Z for undo, Ctrl+Shift+Z/Cmd+Shift+Z for redo) in app/studio/page.tsx
- [x] T050 Implement history state capture on design changes in lib/stores/design/store.ts
- [x] T051 Implement history state capture on content changes in lib/stores/design/store.ts
- [x] T052 Implement 50-step history limit with memory budget enforcement (~50KB) in lib/stores/design/store.ts
- [x] T053 Clear history on card save to prevent stale state in lib/stores/design/store.ts
- [x] T054 Add undo/redo button controls in Studio page UI in app/studio/page.tsx

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T055 [P] Add error handling for localStorage failures (private browsing, quota exceeded) in lib/stores/design/store.ts
- [x] T056 [P] Add debounced persistence (500ms) for design config changes in lib/stores/design/store.ts
- [x] T057 Add accessibility attributes (ARIA labels, keyboard navigation) to all design controls in components/design/*.tsx
- [x] T058 Add responsive design for mobile, tablet, desktop viewports in components/design/*.tsx
- [x] T059 Add loading states for font loading in components/design/DesignPanel.tsx
- [x] T060 Add error boundaries for cropper component failures in components/design/ImageCropper.tsx
- [x] T061 Add validation for hex color format in components/design/ColorPicker.tsx
- [x] T062 Add validation for image crop data ranges (0-100) in lib/stores/design/utils.ts
- [x] T063 Add toast notifications for design actions using Sonner in app/studio/page.tsx
- [x] T064 Add "Reset to Default" button for design settings in components/design/DesignPanel.tsx
- [x] T065 Add lazy loading for filter preview thumbnails in components/design/FilterPicker.tsx

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2)
- **Undo/Redo (Phase 7)**: Depends on all user stories being complete
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 3 (P2)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 4 (P2)**: Can start after Foundational (Phase 2) - No dependencies on other stories

### Within Each User Story

- Models/types before store actions
- Store actions before components
- Individual components before integration components
- Integration components before page updates
- Story complete before moving to next priority

### Parallel Opportunities

**Setup (Phase 1)**:
- T002 can run in parallel with T001

**Foundational (Phase 2)**:
- T005, T006 can run in parallel after T003, T004 complete

**User Story 1 (Phase 3)**:
- T012, T013, T014, T015 can all run in parallel after Foundational phase

**User Story 2 (Phase 4)**:
- T020, T021, T022, T023 can run in parallel after Foundational phase

**User Story 3 (Phase 5)**:
- T030, T031, T032, T033 can all run in parallel after Foundational phase

**User Story 4 (Phase 6)**:
- T045, T046 can run in parallel after T044

**Polish (Phase 8)**:
- T055, T056, T065 can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all control components together after Foundational phase:
Task T012: "Create ColorPicker component in components/design/ColorPicker.tsx"
Task T013: "Create FontPicker component in components/design/FontPicker.tsx"
Task T014: "Create BorderRadiusPicker component in components/design/BorderRadiusPicker.tsx"
Task T015: "Create DecorationsToggle component in components/design/DecorationsToggle.tsx"

# Then integrate:
Task T016: "Create DesignPanel component integrating all controls"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T002)
2. Complete Phase 2: Foundational (T003-T011) - CRITICAL
3. Complete Phase 3: User Story 1 (T012-T019)
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Add User Story 4 → Test independently → Deploy/Demo
6. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (T012-T019)
   - Developer B: User Story 2 (T020-T029)
   - Developer C: User Story 3 (T030-T039)
3. Stories complete and integrate independently
4. Team completes Undo/Redo and Polish together

---

## MVP Scope Recommendation

**Minimum Viable Product = User Story 1 only (Tasks T001-T019)**

This delivers:
- ✅ Custom color theming (theme, accent)
- ✅ Font selection (heading, body)
- ✅ Border radius adjustment
- ✅ Decorations toggle
- ✅ Real-time preview
- ✅ Design persistence

**Estimated MVP effort**: ~6-8 hours

---

## Notes

- [P] tasks = different files, no dependencies
- [US1], [US2], [US3], [US4] labels map task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
- Tests are not included as spec.md does not explicitly request TDD
- All design decisions are documented in research.md, data-model.md, and quickstart.md
