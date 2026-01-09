/**
 * ImageCropper component using react-easy-crop
 * Provides pan/zoom controls for image focal point adjustment
 * @module components/design/ImageCropper
 */

'use client';

import { useState, useCallback, Component, ReactNode } from 'react';
import Cropper from 'react-easy-crop';
import type { ImageCropData } from '@/lib/stores/design/types';
import { validateCropData, cropPixelsToPercentages } from '@/lib/stores/design/utils';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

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
 * Error boundary for ImageCropper
 */
class ImageCropperErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ImageCropper error:', error, errorInfo);
    toast.error('An error occurred while loading the cropper', {
      id: 'cropper-error',
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center gap-4 p-8 text-center">
          <AlertCircle className="w-12 h-12 text-destructive" />
          <div>
            <h3 className="font-semibold text-lg">Unable to load image cropper</h3>
            <p className="text-sm text-muted-foreground mt-2">
              {this.state.error?.message || 'An unexpected error occurred'}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => this.setState({ hasError: false })}
            className="gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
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
function ImageCropperContent({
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
   * Uses the utility function to ensure proper validation
   */
  const calculatePercentageCrop = useCallback(() => {
    if (!croppedArea) return null;

    // Use the utility function for proper conversion
    return cropPixelsToPercentages(
      croppedArea,
      croppedArea.width * 2, // Approximate image dimensions
      croppedArea.height * 2,
      zoom,
      imageUrl,
      aspectRatio
    );
  }, [croppedArea, zoom, imageUrl, aspectRatio]);

  /**
   * Handle save button click with validation
   */
  const handleSave = useCallback(() => {
    const cropData = calculatePercentageCrop();
    if (!cropData) {
      toast.error('No cropped area data available', {
        id: 'no-crop-data',
      });
      return;
    }

    // Validate crop data before saving
    if (!validateCropData(cropData)) {
      toast.error('Invalid crop data. Please try again.', {
        id: 'invalid-crop-data',
      });
      return;
    }

    onSave(cropData);
    toast.success('Image cropped successfully', {
      id: 'crop-success',
      duration: 2000,
    });
  }, [calculatePercentageCrop, onSave]);

  /**
   * Handle image load error
   */
  const handleImageError = useCallback(() => {
    setImageError(true);
    toast.error('Failed to load image. Please check the URL.', {
      id: 'image-load-error',
    });
  }, []);

  return (
    <div className="space-y-4">
      {imageError ? (
        <div
          className="flex items-center gap-2 p-4 text-sm text-destructive bg-destructive/10 rounded-md"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>Failed to load image. Please check the URL.</span>
        </div>
      ) : (
        <>
          {/* Cropper container */}
          <div
            className="relative w-full h-[300px] sm:h-[400px] bg-muted rounded-lg overflow-hidden"
            role="region"
            aria-label="Image cropper"
          >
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
              aria-describedby="zoom-description"
            />
            <p id="zoom-description" className="text-xs text-muted-foreground">
              Use slider to zoom in/out of the image
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              onClick={handleSave}
              disabled={!croppedArea}
              className="flex-1"
              aria-label="Apply crop changes"
            >
              Apply Crop
            </Button>
            <Button
              variant="outline"
              onClick={onCancel}
              className="flex-1"
              aria-label="Cancel cropping"
            >
              Cancel
            </Button>
          </div>

          {/* Instructions */}
          <div className="text-xs text-muted-foreground space-y-1" role="note">
            <p>• Drag image to pan the view</p>
            <p>• Use zoom slider to magnify details</p>
            <p>• Click Apply to save your changes</p>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * ImageCropper with error boundary wrapper
 */
export function ImageCropper(props: ImageCropperProps) {
  return (
    <ImageCropperErrorBoundary>
      <ImageCropperContent {...props} />
    </ImageCropperErrorBoundary>
  );
}
