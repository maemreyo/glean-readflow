/**
 * PreviewCard component for educational content cards.
 *
 * This component displays the card layout exactly as it will be exported as an image.
 * It supports scaling for preview purposes and uses the exact colors specified.
 *
 * @module components/cards/PreviewCard
 */

'use client';

import React from 'react';
import { TopicData } from '@/types/topic';
import { useDesignStore } from '@/lib/stores/design/store';
import { TemplateRenderer } from '@/components/design/TemplateRenderer';
import type { DesignConfig } from '@/lib/stores/design/types';

/**
 * Props for the PreviewCard component
 */
export interface PreviewCardProps {
  /** Topic data to display */
  data: TopicData;
  /** Scale factor for preview (1 = full size, 0.5 = half size, etc.) */
  scale?: number;
  /** Optional card ID for per-card configuration */
  cardId?: string;
  /** Optional design config override (for testing) */
  designConfig?: DesignConfig;
}

/**
 * PreviewCard component displays educational content in an export-ready format.
 *
 * The card has a fixed width of 800px for consistent export dimensions.
 * It includes a header, hero section with image and quote, main content grid,
 * and vocabulary list.
 *
 * @param props - Component props
 * @returns React component
 *
 * @example
 * ```tsx
 * <PreviewCard
 *   data={topicData}
 *   scale={0.75}
 * />
 * ```
 */
export function PreviewCard({
  data,
  scale = 1,
  cardId,
  designConfig: designConfigOverride
}: PreviewCardProps) {
  // Get design config from store or use override
  const { getEffectiveConfig, imageCropData } = useDesignStore();
  const designConfig = designConfigOverride || (cardId ? getEffectiveConfig(cardId) : useDesignStore.getState().globalDesignConfig);
  
  // Get crop data for this card if available
  const cropData = cardId ? imageCropData[cardId] : undefined;

  const containerStyle = {
    transform: `scale(${scale})`,
    transformOrigin: 'top center' as const,
  };

  return (
    <div className="flex justify-center overflow-auto">
      <div
        id="export-container"
        className="w-[800px]"
        style={scale !== 1 ? containerStyle : undefined}
      >
        <TemplateRenderer
          data={data}
          designConfig={designConfig}
          cropData={cropData}
        />
      </div>
    </div>
  );
}

export default PreviewCard;
