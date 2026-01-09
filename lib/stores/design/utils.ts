/**
 * Utility functions for Design System & Asset Manager
 * @module lib/stores/design/utils
 */

import type { ImageCropData } from './types';

/**
 * Convert cropped area percentages to pixel coordinates
 * Used for applying CSS object-position and transform styles
 *
 * @param cropData - Image crop data with percentage values
 * @param containerWidth - Container width in pixels
 * @param containerHeight - Container height in pixels
 * @returns Pixel coordinates for positioning
 *
 * @example
 * ```ts
 * const pixels = cropPercentagesToPixels(
 *   { x: 25, y: 25, width: 50, height: 50, zoom: 1.5, imageUrl: '...', aspectRatio: 16/9 },
 *   800,
 *   450
 * );
 * // Returns: { x: 200, y: 112.5, width: 400, height: 225 }
 * ```
 */
export function cropPercentagesToPixels(
  cropData: ImageCropData,
  containerWidth: number,
  containerHeight: number
): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  return {
    x: (cropData.x / 100) * containerWidth,
    y: (cropData.y / 100) * containerHeight,
    width: (cropData.width / 100) * containerWidth,
    height: (cropData.height / 100) * containerHeight,
  };
}

/**
 * Convert pixel coordinates to percentage-based crop data
 * Used when saving crop data from react-easy-crop
 *
 * @param croppedAreaPixels - Cropped area in pixels from react-easy-crop
 * @param imageWidth - Original image width in pixels
 * @param imageHeight - Original image height in pixels
 * @param zoom - Current zoom level
 * @param imageUrl - Image URL
 * @param aspectRatio - Target aspect ratio
 * @returns Image crop data with percentage values
 *
 * @example
 * ```ts
 * const cropData = cropPixelsToPercentages(
 *   { x: 100, y: 50, width: 400, height: 300 },
 *   800,
 *   600,
 *   1.5,
 *   'https://example.com/image.jpg',
 *   16 / 9
 * );
 * // Returns: { x: 12.5, y: 8.33, width: 50, height: 50, zoom: 1.5, imageUrl: '...', aspectRatio: 16/9 }
 * ```
 */
export function cropPixelsToPercentages(
  croppedAreaPixels: { x: number; y: number; width: number; height: number },
  imageWidth: number,
  imageHeight: number,
  zoom: number,
  imageUrl: string,
  aspectRatio: number
): ImageCropData {
  return {
    x: (croppedAreaPixels.x / imageWidth) * 100,
    y: (croppedAreaPixels.y / imageHeight) * 100,
    width: (croppedAreaPixels.width / imageWidth) * 100,
    height: (croppedAreaPixels.height / imageHeight) * 100,
    zoom,
    imageUrl,
    aspectRatio,
  };
}

/**
 * Calculate object-position CSS value from crop data
 * Returns percentage-based position for responsive behavior
 *
 * @param cropData - Image crop data
 * @returns CSS object-position value (e.g., "25% 50%")
 *
 * @example
 * ```ts
 * const position = getObjectPosition({ x: 25, y: 50, ... });
 * // Returns: "25% 50%"
 * ```
 */
export function getObjectPosition(cropData: ImageCropData): string {
  return `${cropData.x}% ${cropData.y}%`;
}

/**
 * Calculate CSS transform scale value from crop zoom
 * Adjusts for the fact that zoom is relative to crop area
 *
 * @param cropData - Image crop data
 * @returns CSS scale value
 *
 * @example
 * ```ts
 * const scale = getZoomTransform({ zoom: 1.5, ... });
 * // Returns: "scale(1.5)"
 * ```
 */
export function getZoomTransform(cropData: ImageCropData): string {
  return `scale(${cropData.zoom})`;
}

/**
 * Validate image crop data ranges
 * Ensures all percentage values are within valid bounds (0-100)
 *
 * @param cropData - Image crop data to validate
 * @returns True if valid, false otherwise
 *
 * @example
 * ```ts
 * const isValid = validateCropData({ x: 25, y: 50, width: 100, height: 100, zoom: 1.5, ... });
 * // Returns: true
 *
 * const isInvalid = validateCropData({ x: -10, y: 50, width: 100, height: 100, zoom: 1.5, ... });
 * // Returns: false
 * ```
 */
export function validateCropData(cropData: ImageCropData): boolean {
  const { x, y, width, height, zoom } = cropData;

  // Check percentage ranges
  if (
    x < 0 || x > 100 ||
    y < 0 || y > 100 ||
    width <= 0 || width > 100 ||
    height <= 0 || height > 100
  ) {
    return false;
  }

  // Check zoom range
  if (zoom < 1 || zoom > 3) {
    return false;
  }

  return true;
}

/**
 * Calculate the image dimensions needed to display a cropped area
 * Accounts for zoom level to determine the actual visible portion
 *
 * @param cropData - Image crop data
 * @param containerWidth - Container width in pixels
 * @param containerHeight - Container height in pixels
 * @returns Dimensions for the scaled image
 *
 * @example
 * ```ts
 * const dimensions = getScaledImageDimensions(
 *   { zoom: 1.5, x: 25, y: 25, width: 50, height: 50, ... },
 *   800,
 *   450
 * );
 * // Returns: { width: 1200, height: 675 }
 * ```
 */
export function getScaledImageDimensions(
  cropData: ImageCropData,
  containerWidth: number,
  containerHeight: number
): {
  width: number;
  height: number;
} {
  return {
    width: containerWidth * cropData.zoom,
    height: containerHeight * cropData.zoom,
  };
}
