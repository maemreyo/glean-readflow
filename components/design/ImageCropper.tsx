/**
 * ImageCropper component using react-easy-crop
 * Provides pan/zoom controls for image focal point adjustment
 * @module components/design/ImageCropper
 */

'use client';

import { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import type { ImageCropData } from '@/lib/stores/design/types';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertCircle } from 'lucide-react';

export interface ImageCropperProps {
  /** Image URL to crop */
  imageUrl: string;
  /** Initial crop data to restore */
  initialCropData?: ImageCropData;
  /** Callback when crop is applied */
  onSave: (cropData: ImageCropData) => void;
  /** Callback when cropper is cancelled */
  onCancel: () => void;
  /** Target aspect ratio (default: 16/9) */
  aspectRatio?: number;
}

/**
 * CropperState interface matching react-easy-crop types
 */
interface CropperState {
  crop: { x: number; y: number };
  zoom: number;
  croppedAreaPixels?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

/**
 * ImageCropper component for adjusting image focal point
 * Provides pan/zoom controls with percentage-based coordinate storage
 */
export function ImageCropper({
  imageUrl,
  initialCropData,
  onSave,
  onCancel,
  aspectRatio = 16 / 9,
}: ImageCropperProps) {
  // Initialize state from initial crop data or defaults
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(initialCropData?.zoom || 1);
  const [croppedArea, setCroppedArea] = useState<CropperState["croppedAreaPixels"]>();
  const [imageError, setImageError] = useState(false);

  /**
   * Calculate percentage-based crop data from pixel coordinates
   */
  const calculatePercentageCrop = useCallback(() => {
    if (!croppedArea) return null;

    // Convert pixel coordinates to percentages
    return {
      x: (croppedArea.x / croppedArea.width) * 100,
      y: (croppedArea.y / croppedArea.height) * 100,
      width: (croppedArea.width / croppedArea.width) * 100,
      height: (croppedArea.height / croppedArea.height) * 100,
      zoom,
      imageUrl,
      aspectRatio,
    } as ImageCropData;
  }, [croppedArea, zoom, imageUrl, aspectRatio]);

  /**
   * Handle save button click
   */
  const handleSave = useCallback(() => {
    const cropData = calculatePercentageCrop();
    if (!cropData) {
      console.error('No cropped area data available');
      return;
    }
    onSave(cropData);
  }, [calculatePercentageCrop, onSave]);

  /**
   * Handle image load error
   */
  const handleImageError = useCallback(() => {
    setImageError(true);
  }, []);

  return (
    <div className="space-y-4">
      {imageError ? (
        <div className="flex items-center gap-2 p-4 text-sm text-destructive bg-destructive/10 rounded-md">
          <AlertCircle className="w-4 h-4" />
          <span>Failed to load image. Please check the URL.</span>
        </div>
      ) : (
        <>
          {/* Cropper container */}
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
              onError={handleImageError}
              style={{
                containerStyle: {
                  width: '100%',
                  height: '100%',
                },
              }}
            />
          </div>

          {/* Zoom slider */}
          <div className="space-y-2">
            <Label htmlFor="zoom-slider" className="text-sm">
              Zoom: {Math.round(zoom * 100)}%
            </Label>
            <input
              id="zoom-slider"
              type="range"
              min={1}
              max={3}
              step={0.1}
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Use slider to zoom in/out of the image
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              disabled={!croppedArea}
              className="flex-1"
            >
              Apply Crop
            </Button>
            <Button
              variant="outline"
              onClick={onCancel}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>

          {/* Instructions */}
          <div className="text-xs text-muted-foreground">
            <p>• Drag image to pan the view</p>
            <p>• Use zoom slider to magnify details</p>
            <p>• Click Apply to save your changes</p>
          </div>
        </>
      )}
    </div>
  );
}
