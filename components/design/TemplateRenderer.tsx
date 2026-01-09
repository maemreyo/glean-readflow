/**
 * TemplateRenderer component
 * Routes to the correct template based on layout selection
 * @module components/design/TemplateRenderer
 */

'use client';

import React from 'react';
import { TopicData } from '@/types/topic';
import type { DesignConfig, LayoutTemplate, ImageCropData } from '@/lib/stores/design/types';
import { MagazineTemplate } from '@/components/templates/MagazineTemplate';
import { FlashcardTemplate } from '@/components/templates/FlashcardTemplate';
import { InstagramStoryTemplate } from '@/components/templates/InstagramStoryTemplate';
import { MinimalistTemplate } from '@/components/templates/MinimalistTemplate';

export interface TemplateRendererProps {
  /** Topic data to display */
  data: TopicData;
  /** Design configuration */
  designConfig: DesignConfig;
  /** Optional image crop data */
  cropData?: ImageCropData;
}

/**
 * TemplateRenderer switches between layout templates based on designConfig.layout
 * Preserves all design settings (colors, fonts, decorations) across templates
 */
export function TemplateRenderer({
  data,
  designConfig,
  cropData,
}: TemplateRendererProps) {
  const layout = designConfig.layout;

  switch (layout) {
    case 'magazine':
      return (
        <MagazineTemplate
          data={data}
          designConfig={designConfig}
          cropData={cropData}
        />
      );

    case 'flashcard':
      return (
        <FlashcardTemplate
          data={data}
          designConfig={designConfig}
          cropData={cropData}
        />
      );

    case 'instagram-story':
      return (
        <InstagramStoryTemplate
          data={data}
          designConfig={designConfig}
          cropData={cropData}
        />
      );

    case 'minimalist':
      return (
        <MinimalistTemplate
          data={data}
          designConfig={designConfig}
        />
      );

    default:
      // Fallback to magazine template for unknown layouts
      return (
        <MagazineTemplate
          data={data}
          designConfig={designConfig}
          cropData={cropData}
        />
      );
  }
}
