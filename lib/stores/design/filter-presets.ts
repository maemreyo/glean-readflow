/**
 * Filter presets for Instagram-like photo effects
 * @module lib/stores/design/filter-presets
 */

import type { FilterName } from "./types";

/**
 * Filter preset definition
 */
export interface FilterPreset {
  /** Unique filter identifier */
  name: FilterName;
  /** Human-readable label */
  label: string;
  /** CSS filter string to apply */
  filter: string;
}

/**
 * Registry of all available filter presets
 * Maps filter names to their configurations
 */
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

/**
 * Get filter preset by name
 * @param name - Filter name
 * @returns Filter preset or undefined if not found
 */
export function getFilterPreset(name: FilterName): FilterPreset {
  return FILTER_PRESETS[name];
}

/**
 * Get all filter presets as an array
 * @returns Array of all filter presets
 */
export function getAllFilterPresets(): FilterPreset[] {
  return Object.values(FILTER_PRESETS);
}
