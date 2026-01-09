/**
 * Layout template configurations for card layouts
 * @module lib/stores/design/layout-templates
 */

import type { LayoutTemplate } from "./types";

/**
 * Image position within a layout
 */
export type ImagePosition =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "center"
  | "background"
  | "hidden";

/**
 * Text alignment within a layout
 */
export type TextAlignment = "left" | "center" | "right";

/**
 * Spacing mode for layout
 */
export type SpacingMode = "compact" | "comfortable" | "spacious";

/**
 * Layout variant for responsive design
 */
export interface LayoutVariant {
  /** Image position for this breakpoint */
  imagePosition: ImagePosition;
  /** Number of columns (1 or 2) */
  columns: number;
  /** Whether text appears above image */
  textAboveImage: boolean;
}

/**
 * Layout template structure configuration
 */
export interface TemplateStructure {
  /** Where the image is positioned */
  imagePosition: ImagePosition;
  /** How text is aligned */
  textAlignment: TextAlignment;
  /** Whether overlay is enabled */
  overlayEnabled: boolean;
  /** Spacing mode */
  spacing: SpacingMode;
}

/**
 * Responsive configuration for a template
 */
export interface ResponsiveConfig {
  /** Mobile layout variant */
  mobile: LayoutVariant;
  /** Tablet layout variant */
  tablet: LayoutVariant;
  /** Desktop layout variant */
  desktop: LayoutVariant;
}

/**
 * Layout template configuration
 */
export interface LayoutTemplateConfig {
  /** Unique template identifier */
  id: LayoutTemplate;
  /** Human-readable name */
  name: string;
  /** Description of the layout */
  description: string;
  /** Thumbnail image path */
  thumbnail: string;
  /** Layout structure */
  structure: TemplateStructure;
  /** Responsive behavior */
  responsive: ResponsiveConfig;
}

/**
 * Registry of all available layout templates
 */
export const LAYOUT_TEMPLATES: Record<LayoutTemplate, LayoutTemplateConfig> = {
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

/**
 * Get layout template by ID
 * @param id - Layout template ID
 * @returns Layout template configuration or undefined if not found
 */
export function getLayoutTemplate(id: LayoutTemplate): LayoutTemplateConfig {
  return LAYOUT_TEMPLATES[id];
}

/**
 * Get all layout templates as an array
 * @returns Array of all layout template configurations
 */
export function getAllLayoutTemplates(): LayoutTemplateConfig[] {
  return Object.values(LAYOUT_TEMPLATES);
}
