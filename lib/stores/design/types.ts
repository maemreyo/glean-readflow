/**
 * Type definitions for Design System & Asset Manager
 * @module lib/stores/design/types
 */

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

/**
 * Design configuration for card appearance
 * Supports hybrid scope model: global defaults with per-card overrides
 */
export interface DesignConfig {
  /** Primary theme color in hex format (e.g., "#3b82f6") */
  themeColor: string;
  /** Secondary accent color in hex format (e.g., "#10b981") */
  accentColor: string;
  /** Heading font family from Google Fonts */
  fontHeading: FontFamily;
  /** Body text font family from Google Fonts */
  fontBody: FontFamily;
  /** Selected layout template */
  layout: LayoutTemplate;
  /** Border radius in pixels (0-24) */
  borderRadius: number;
  /** Show decorative elements */
  showDecor: boolean;
  /** Selected photo filter */
  filter: FilterName;
}

/**
 * Default design configuration
 * Used as initial state and for reset functionality
 */
export const DEFAULT_DESIGN_CONFIG: DesignConfig = {
  themeColor: "#3b82f6",
  accentColor: "#10b981",
  fontHeading: "Playfair Display",
  fontBody: "Lato",
  layout: "magazine",
  borderRadius: 12,
  showDecor: true,
  filter: "none",
};

/**
 * Image crop data for focal point adjustment
 * Uses percentage-based coordinates for responsive behavior
 */
export interface ImageCropData {
  /** Left position as percentage of image width (0-100) */
  x: number;
  /** Top position as percentage of image height (0-100) */
  y: number;
  /** Crop width as percentage of image width (0-100) */
  width: number;
  /** Crop height as percentage of image height (0-100) */
  height: number;
  /** Zoom multiplier (1.0 = 100%, 1.5 = 150%) */
  zoom: number;
  /** Original image URL */
  imageUrl: string;
  /** Target aspect ratio (width / height) */
  aspectRatio: number;
}

/**
 * Cropper component state
 */
export interface CropperState {
  /** Current crop position in pixels */
  crop: { x: number; y: number };
  /** Current zoom level */
  zoom: number;
  /** Computed crop area in pixels */
  croppedAreaPixels?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  /** Crop area as percentages (for storage) */
  croppedAreaPercentages?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}
